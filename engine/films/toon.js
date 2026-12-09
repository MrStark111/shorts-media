// Kit « cel-shading » : matériaux toon avec lumière de contour, contours encrés (coque inversée), conversion automatique.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// rampe de lumière : 4 paliers nets
const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 140, 140, 140, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const RIM = { color: new THREE.Color(0x7fb6ff), k: 0.55 };

export function toonMat(color, o = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, transparent: !!o.opacity && o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide });
  if (o.emissive !== undefined) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  const rim = o.rim ?? 1;
  m.onBeforeCompile = sh => {
    sh.uniforms.uRimC = { value: RIM.color }; sh.uniforms.uRimK = { value: RIM.k * rim };
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uRimC; uniform float uRimK;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\n outgoingLight += uRimC * rimF * uRimK * smoothstep(0.0, 0.6, length(outgoingLight));\n#include <opaque_fragment>');
  };
  return m;
}

// contour encré : même géométrie, soudée (normales lisses), coque inversée poussée le long des normales, épaisseur constante à l'écran
const outlineU = { uFogC: { value: new THREE.Color(0) }, uFogD: { value: 0.01 }, uOutC: { value: new THREE.Color(0x05070d) } };
export const outlineUniforms = outlineU;
const outlineCache = new Map();
function outlineMat(th) {
  if (!outlineCache.has(th)) outlineCache.set(th, new THREE.ShaderMaterial({ uniforms: { ...outlineU, uTh: { value: th } }, side: THREE.BackSide,
    vertexShader: `uniform float uTh; varying float vD; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); float d=-mv.z; mv.xyz+=n*uTh*max(d,0.4); vD=d; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uFogC,uOutC; uniform float uFogD; varying float vD; void main(){ float f=1.-exp(-uFogD*uFogD*vD*vD*1.4); gl_FragColor=vec4(mix(uOutC,uFogC,clamp(f,0.,1.)),1.); }` }));
  return outlineCache.get(th);
}
export function addOutline(mesh, th = 0.011) {
  let g = mesh.geometry.clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); g.computeVertexNormals();
  const o = new THREE.Mesh(g, outlineMat(th)); o.name = 'outline'; o.frustumCulled = false; mesh.add(o); return o;
}

// remplace les matériaux « standard » d'un sous-arbre par des matériaux toon (+ contours)
export function toonify(root, { outline = 0.011, skip = () => false } = {}) {
  const list = []; root.traverse(o => { if (o.isMesh && o.name !== 'outline') list.push(o); });
  for (const m of list) {
    if (skip(m)) continue;
    const mt = m.material; if (!mt || mt.isShaderMaterial || mt.isMeshBasicMaterial || mt.isMeshToonMaterial) continue;
    const trans = mt.transparent && mt.opacity < 0.6;
    m.material = toonMat(mt.color, { opacity: mt.opacity, side: mt.side, emissive: mt.emissive && mt.emissive.getHex() ? mt.emissive : undefined, ei: mt.emissiveIntensity, rim: mt.userData.rim });
    if (!trans && !(m.geometry.type === 'PlaneGeometry') && outline > 0) addOutline(m, outline);
  }
}
