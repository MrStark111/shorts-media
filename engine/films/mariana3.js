// « Would You Survive? » — Mariana Trench V3 : identité « images récupérées », réaliste et inquiétante.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const W = 1080, H = 1920;
const TM = await (await fetch('mariana_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WORDS = TM.words;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise2 = (x, z) => Math.sin(x * 0.21 + Math.cos(z * 0.13) * 2) * 1.4 + Math.sin(z * 0.17 + x * 0.05) * 1.1 + Math.sin(x * 0.9 + z * 1.1) * 0.25;
const wob = (t, f, s = 0) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.31 + s * 1.7) * 0.3 + Math.sin(t * f * 5.13 + s * 0.3) * 0.1;

// ---------- rendu ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0, 0.06); scene.background = new THREE.Color(0);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 400);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.,0.,0.,1.); gl_FragColor=clamp(c,0.,40.); }` }));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.5, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());
// étalonnage « caméra de plongée » : désaturation, aberration chromatique, objectif, grain, scintillement, parasites
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uCA: { value: 0.004 }, uBarrel: { value: 0.12 }, uFlick: { value: 0.15 },
    uBlur: { value: 0 }, uGlitch: { value: 0 }, uSat: { value: 0.55 }, uTint: { value: new THREE.Vector3(0.9, 1.0, 1.0) }, uDark: { value: 0 }, uLift: { value: 0.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uCA,uBarrel,uFlick,uBlur,uGlitch,uSat,uDark,uLift; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    vec3 tap(vec2 uv, vec2 d){ return vec3(texture2D(tDiffuse,uv+d).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-d).b); }
    void main(){
      vec2 c=vUv-.5; float r2=dot(c*vec2(.5625,1.),c*vec2(.5625,1.))*3.;
      vec2 uv=.5+c*(1.-uBarrel*0.25+uBarrel*r2*0.5);
      float band=step(1.-0.08*uGlitch,h(vec2(floor(uv.y*32.),floor(uT*18.))));
      uv.x+=band*(h(vec2(uT,floor(uv.y*32.)))-.5)*0.09*uGlitch;
      vec2 d=c*uCA*(0.4+r2*2.5);
      vec3 col=tap(uv,d);
      if(uBlur>0.01){ float s=uBlur*0.006; col=(col+tap(uv+vec2(s,0.),d)+tap(uv-vec2(s,0.),d)+tap(uv+vec2(0.,s*.56),d)+tap(uv-vec2(0.,s*.56),d)+tap(uv+vec2(s,s*.56)*.7,d)+tap(uv-vec2(s,s*.56)*.7,d))/7.; }
      float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,uSat)*uTint;
      col=max(col-0.012,0.)*1.03+uLift;
      col*=1.-uFlick*h(vec2(floor(uT*24.),3.))*0.45;
      float vig=smoothstep(1.05,0.25,length(c*vec2(1.15,0.82))*1.35); col*=mix(.08,1.,vig)*(1.-uDark);
      col+=(h(uv*vec2(1080.,1920.)+fract(uT*7.3)*91.)-.5)*0.085;
      col*=0.965+0.035*sin(vUv.y*1920.*1.7);
      col+=band*uGlitch*0.08;
      if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) col=vec3(0.);
      gl_FragColor=vec4(col,1.); }` });
composer.addPass(grade);

const SEABED = -110;
const hemi = new THREE.HemisphereLight(0x2b7d90, 0x020405, 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight(0x8fd3e0, 1.0); sun.position.set(3, 10, 2); scene.add(sun);

// ---------- textures procédurales ----------
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t; }
const hullTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#a9aca6'; g.fillRect(0, 0, w, h); seed = 77;
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '40,38,34' : '230,230,225'},${rnd() * 0.05})`; const r = 2 + rnd() * 30; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h * 0.6, l = 40 + rnd() * 260; const gr = g.createLinearGradient(x, y, x, y + l); gr.addColorStop(0, `rgba(120,62,24,${0.15 + rnd() * 0.3})`); gr.addColorStop(1, 'rgba(120,62,24,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 6, l); }
  g.strokeStyle = 'rgba(20,20,20,.45)'; g.lineWidth = 3; for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 64; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = 'rgba(25,25,25,.7)'; for (let x = 0; x < w; x += 32) for (let y = 64; y < h; y += 128) { g.beginPath(); g.arc(x, y - 8, 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(240,240,235,.25)'; g.lineWidth = 1; for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 90, y + (rnd() - .5) * 30); g.stroke(); }
});
const sailTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#8c4a22'; g.fillRect(0, 0, w, h); seed = 78; for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '30,15,8' : '200,140,90'},${rnd() * 0.08})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 14, 0, 7); g.fill(); } g.font = 'bold 70px monospace'; g.fillStyle = 'rgba(235,230,220,.75)'; g.fillText('DSV-7', 150, 150); });
const siltTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4c4a43'; g.fillRect(0, 0, w, h); seed = 79; for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '20,20,18' : '150,145,130'},${rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 6, 0, 7); g.fill(); } }, [14, 14]);
const rockTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#26292a'; g.fillRect(0, 0, w, h); seed = 80; for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${rnd() > .6 ? '90,95,92' : '5,6,6'},${rnd() * 0.18})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 10, 0, 7); g.fill(); } }, [6, 10]);

// ---------- sous-marin réaliste ----------
const sub = new THREE.Group(); scene.add(sub);
const hullM = new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.62, metalness: 0.35 });
const sailM = new THREE.MeshStandardMaterial({ map: sailTex, roughness: 0.7, metalness: 0.2 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x1b1e20, roughness: 0.55, metalness: 0.7 });
const steelM = new THREE.MeshStandardMaterial({ color: 0x5a5f62, roughness: 0.4, metalness: 0.85 });
const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), hullM); body.scale.set(1.4, 0.95, 0.95); sub.add(body);
const sail = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.1, 6, 18), sailM); sail.rotation.z = Math.PI / 2; sail.position.set(-0.3, 0.93, 0); sail.scale.set(1, 1, 1.5); sub.add(sail);
const glass = new THREE.MeshStandardMaterial({ color: 0x050b0d, emissive: 0x2a0503, roughness: 0.04, metalness: 0.95, transparent: true, opacity: 0.9 });
const dome = new THREE.Mesh(new THREE.SphereGeometry(0.6, 40, 24), glass); dome.position.set(1.16, -0.08, 0); sub.add(dome);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.075, 12, 48), steelM); ring.rotation.y = Math.PI / 2; ring.position.set(1.0, -0.08, 0); sub.add(ring);
for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), steelM); b.position.set(1.04, -0.08 + Math.sin(a) * 0.6, Math.cos(a) * 0.6); sub.add(b); }
for (const z of [-0.6, 0.6]) {
  const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.7, 10), darkM); skid.rotation.z = Math.PI / 2; skid.position.set(0, -1.18, z); sub.add(skid);
  for (const x of [-0.8, 0, 0.8]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), darkM); leg.position.set(x, -0.97, z); sub.add(leg); }
}
// bras manipulateur replié + panier
const arm = new THREE.Group(); arm.position.set(1.05, -0.75, -0.45); sub.add(arm);
{ const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), steelM); a1.rotation.z = 1.2; a1.position.set(0.2, 0, 0); arm.add(a1);
  const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 8), steelM); a2.rotation.z = -0.4; a2.position.set(0.45, 0.2, 0); arm.add(a2);
  const cl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.1), darkM); cl.position.set(0.55, 0.43, 0); arm.add(cl); }
const basket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x2a2c2d, roughness: 0.8, metalness: 0.5, wireframe: true })); basket.position.set(1.0, -0.88, 0.25); sub.add(basket);
for (const z of [-0.25, 0.25]) { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), steelM); ant.position.set(-0.9 + z, 1.45, z * 0.3); sub.add(ant); }
const props = [];
for (const z of [-1.05, 1.05]) {
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.42, 24, 1, true), darkM); duct.material.side = THREE.DoubleSide; duct.rotation.z = Math.PI / 2; duct.position.set(-1.2, -0.1, z); sub.add(duct);
  const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.5), darkM); strut.position.set(-1.05, -0.1, z * 0.78); sub.add(strut);
  const prop = new THREE.Group(); prop.position.set(-1.2, -0.1, z);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.48, 0.1), steelM); b.rotation.x = k * Math.PI / 2 + 0.3; prop.add(b); }
  sub.add(prop); props.push(prop);
}
const hopper = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.72), darkM); hopper.position.set(0, -0.9, 0); sub.add(hopper);
const magMat = new THREE.MeshStandardMaterial({ color: 0x0a1c22, emissive: 0x3fc8e6, emissiveIntensity: 1.2 });
for (const x of [-0.35, 0, 0.35]) { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20), magMat); coil.rotation.x = Math.PI / 2; coil.position.set(x, -1.08, 0); sub.add(coil); }
const beaconMat = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 1.5 });
const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), beaconMat); beacon.position.set(-0.3, 1.33, 0); sub.add(beacon);
const beaconLight = new THREE.PointLight(0xff2a1a, 1, 9, 1.6); beaconLight.position.set(-0.3, 1.55, 0); sub.add(beaconLight);
const heads = [];
for (const z of [-0.42, 0.42]) {
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe6f9ff, emissiveIntensity: 2 }));
  lamp.position.set(1.32, -0.55, z); sub.add(lamp);
  const sl = new THREE.SpotLight(0xdff6ff, 220, 30, 0.36, 0.65, 1.6); sl.position.copy(lamp.position);
  const tg = new THREE.Object3D(); tg.position.set(8, -3.4, z * 2.0); sub.add(tg); sl.target = tg; sub.add(sl);
  heads.push({ lamp, sl, tg });
}
let headK = 1;
const setHeadlights = k => { headK = k; for (const h of heads) { h.sl.intensity = 220 * k; h.lamp.material.emissiveIntensity = 2 * k; } };

// ---------- environnement ----------
const surfGeo = new THREE.PlaneGeometry(500, 500, 70, 70); surfGeo.rotateX(Math.PI / 2);
const surface = new THREE.Mesh(surfGeo, new THREE.MeshBasicMaterial({ color: 0x2c8796, side: THREE.DoubleSide, fog: false })); scene.add(surface);
const ship = new THREE.Group(); scene.add(ship);
{ const m = new THREE.MeshBasicMaterial({ color: 0x010304, fog: false });
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(2.2, 14, 8, 16), m); hull.rotation.z = Math.PI / 2; hull.scale.set(0.55, 1, 1); hull.position.y = -1; ship.add(hull);
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 12), m); prop.rotation.z = Math.PI / 2; prop.position.set(-9.5, -1.6, 0); ship.add(prop); }
ship.position.set(2, 0, -4);
const rayMat = new THREE.ShaderMaterial({ uniforms: { uI: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uI; varying vec2 vUv; void main(){ float a=pow(vUv.y,1.8)*sin(vUv.x*3.14159)*0.13*uI; gl_FragColor=vec4(vec3(0.55,0.9,0.95)*a,a);} ` });
const rays = []; seed = 3;
for (let i = 0; i < 16; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2 + rnd() * 5, 70), rayMat); r.position.set((rnd() - 0.5) * 50, -35, (rnd() - 0.5) * 50); scene.add(r); rays.push(r); }
function displaced(w, h, sx, sy, fn, mat) { const g = new THREE.PlaneGeometry(w, h, sx, sy); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, fn(p.getX(i), p.getY(i))); g.computeVertexNormals(); return new THREE.Mesh(g, mat); }
const rockM = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.95, flatShading: true });
const cliff = displaced(80, 160, 120, 220, (x, y) => noise2(x * 2.3, y * 2.1) * 1.6 + noise2(x * 7, y * 6) * 0.35 + Math.sin(y * 0.09) * 2.5, rockM);
cliff.rotation.y = Math.PI / 2; cliff.position.set(-3.6, -55, 0); scene.add(cliff);
const bedM = new THREE.MeshStandardMaterial({ map: siltTex, roughness: 1 });
const bed = displaced(240, 240, 160, 160, (x, y) => noise2(x, y) * 0.5 * clamp((Math.hypot(x, y) - 3) / 6) - 0.3 + noise2(x * 6, y * 6) * 0.03, bedM);
bed.rotation.x = -Math.PI / 2; bed.position.y = SEABED; scene.add(bed);
seed = 90; const rockG = new THREE.DodecahedronGeometry(1, 0);
const rocks = new THREE.InstancedMesh(rockG, rockM, 160); { const o = new THREE.Object3D(); for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, r = 3 + rnd() * 40; o.position.set(Math.cos(a) * r, SEABED - 0.3, Math.sin(a) * r); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); const s = 0.08 + rnd() * rnd() * 0.9; o.scale.set(s, s * 0.6, s); o.updateMatrix(); rocks.setMatrixAt(i, o.matrix); } } scene.add(rocks);

// neige marine éclairée par les faisceaux (effet volumétrique)
const snowN = 14000, sg = new THREE.BufferGeometry(), sp = new Float32Array(snowN * 3), ss = new Float32Array(snowN);
seed = 9; for (let i = 0; i < snowN; i++) { sp[i * 3] = rnd() * 36; sp[i * 3 + 1] = rnd() * 36; sp[i * 3 + 2] = rnd() * 36; ss[i] = 0.4 + rnd(); }
sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('s', new THREE.BufferAttribute(ss, 1));
const snowMat = new THREE.ShaderMaterial({ uniforms: { uCam: { value: V(0, 0, 0) }, uT: { value: 0 }, uAmb: { value: 0.25 }, uLP: { value: [V(0, 0, 0), V(0, 0, 0)] }, uLD: { value: [V(1, 0, 0), V(1, 0, 0)] }, uLI: { value: 1 }, uRP: { value: V(0, 0, 0) }, uRI: { value: 0 }, uVel: { value: 0 } },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float s; uniform vec3 uCam,uLP[2],uLD[2],uRP; uniform float uT,uAmb,uLI,uRI,uVel; varying float vA; varying vec3 vC;
    void main(){ vec3 p=position; p.y+=uT*0.25*s+uT*uVel; p.x+=sin(uT*0.35+p.y*1.3)*0.25; p=mod(p-uCam+18.,36.)-18.+uCam;
      float lit=0.;
      for(int i=0;i<2;i++){ vec3 v=p-uLP[i]; float L=length(v); float c=dot(v,uLD[i])/max(L,1e-3); lit+=smoothstep(0.90,0.97,c)*exp(-L*0.11)*uLI; }
      float red=exp(-length(p-uRP)*0.9)*uRI;
      vec4 mv=modelViewMatrix*vec4(p,1.); float d=-mv.z;
      vA=(uAmb*0.35+lit*2.2+red)*s*clamp(1.-d/18.,0.,1.); vC=mix(vec3(.75,.88,.95),vec3(1.,.3,.2),clamp(red/(lit+red+1e-3),0.,1.));
      float sz=clamp(30.*s/d,1.,46.); if(d<1.5) vA*=d/1.5*0.6; gl_PointSize=sz; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vA; varying vec3 vC; void main(){ float a=smoothstep(.5,0.05,length(gl_PointCoord-.5))*min(vA,1.4)*0.5; gl_FragColor=vec4(vC*a,a);} ` });
const snow = new THREE.Points(sg, snowMat); snow.frustumCulled = false; scene.add(snow);

// nuage de vase
const sedN = 4000, sdg = new THREE.BufferGeometry(), sdp = new Float32Array(sedN * 3), sdd = new Float32Array(sedN * 3);
seed = 21; for (let i = 0; i < sedN; i++) { const a = rnd() * 6.283, r = 0.3 + rnd(); sdd[i * 3] = Math.cos(a) * r * (2 + rnd() * 7); sdd[i * 3 + 1] = rnd() * rnd() * 3.2; sdd[i * 3 + 2] = Math.sin(a) * r * (2 + rnd() * 7); }
sdg.setAttribute('position', new THREE.BufferAttribute(sdp, 3)); sdg.setAttribute('d', new THREE.BufferAttribute(sdd, 3));
const sedMat = new THREE.ShaderMaterial({ uniforms: { uAge: { value: -1 }, uO: { value: V(0, SEABED, 0) }, uB: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 d; uniform float uAge; uniform vec3 uO; varying float vA;
    void main(){ float k=1.-exp(-max(uAge,0.)*1.1); vec3 p=uO+d*k+vec3(0.,k*d.y*0.7+0.2,0.); vec4 mv=modelViewMatrix*vec4(p,1.);
      vA=(uAge<0.?0.:1.)*clamp(1.-uAge/12.,0.,1.); gl_PointSize=clamp(300./-mv.z,2.,120.); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uB; varying float vA; void main(){ float a=smoothstep(.5,0.,length(gl_PointCoord-.5))*vA*0.28; gl_FragColor=vec4(vec3(.42,.41,.37)*uB,a);} ` });
const sed = new THREE.Points(sdg, sedMat); sed.frustumCulled = false; scene.add(sed);

// amphipodes réalistes (segments, pattes, antennes)
const ampParts = [];
for (let i = 0; i < 10; i++) { const k = i / 9; const g = new THREE.SphereGeometry(0.5, 10, 7); const sz = lerp(0.085, 0.045, k) * (i === 0 ? 1.15 : 1); g.scale(sz * 1.5, sz * 1.5, sz * 1.6); g.rotateZ(lerp(-0.5, 0.6, k)); g.translate(lerp(-0.42, 0.42, k), Math.sin(k * Math.PI) * 0.13, 0); ampParts.push(g); }
for (let i = 1; i < 8; i++) { const k = i / 9; for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.008, 0.005, 0.2, 4); g.rotateX(s * 1.0); g.rotateZ(0.5); g.translate(lerp(-0.42, 0.42, k) + 0.03, Math.sin(k * Math.PI) * 0.13 - 0.06, s * 0.09); ampParts.push(g); } }
for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.006, 0.003, 0.45, 4); g.rotateZ(1.25); g.rotateY(s * 0.35); g.translate(-0.62, 0.05, s * 0.05); ampParts.push(g); }
const ampGeo = mergeGeometries(ampParts.map(g => g.toNonIndexed()));
const ampMat = new THREE.MeshStandardMaterial({ color: 0xf1ece4, emissive: 0x2a2420, roughness: 0.35, metalness: 0.0, transparent: true, opacity: 0.9 });
const AMP = 340, amph = new THREE.InstancedMesh(ampGeo, ampMat, AMP); amph.frustumCulled = false; scene.add(amph);
seed = 33; const ampD = [...Array(AMP)].map((_, i) => ({ u: (rnd() - 0.5) * 1.6, v: (rnd() - 0.5) * 1.9, r: rnd() * 6.28, s: 0.16 + rnd() * 0.16, ph: rnd() * 10, sp: 0.03 + rnd() * 0.06 }));
ampD[0] = { u: 0.12, v: 0.08, r: 0.5, s: 0.3, ph: 0, sp: 0.02 };
// billes de lest
const PEL = 520, pelM = new THREE.MeshStandardMaterial({ color: 0x77706a, roughness: 0.35, metalness: 0.8 });
const pel = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), pelM, PEL); pel.frustumCulled = false; scene.add(pel);
seed = 44; const pelD = [...Array(PEL)].map(() => ({ x: (rnd() - 0.5) * 0.95, z: (rnd() - 0.5) * 0.62, d: rnd() * 1.8, vx: (rnd() - 0.5), vz: (rnd() - 0.5) }));
const fillLight = new THREE.PointLight(0xffffff, 0, 6, 1.4); scene.add(fillLight);
const rov = new THREE.PointLight(0xcfe9ef, 0, 14, 1.3); scene.add(rov); let rovI = 1.6;
const O3 = new THREE.Object3D();

// ---------- HUD / overlays ----------
const $ = id => document.getElementById(id);
{ const b = $('bolts'); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', 540 + Math.cos(a) * 485); c.setAttribute('cy', 860 + Math.sin(a) * 485); c.setAttribute('r', 13); b.appendChild(c); } }
const dctx = $('drops').getContext('2d'); seed = 55;
const DROPS = [...Array(260)].map(() => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 440; return { x: 540 + Math.cos(a) * r, y: 860 + Math.sin(a) * r, r: 2 + rnd() * rnd() * 16, v: rnd() < 0.15 ? 20 + rnd() * 60 : 0 }; });
function drawDrops(t, k) {
  dctx.clearRect(0, 0, W, H); if (k <= 0) return;
  dctx.save(); dctx.beginPath(); dctx.arc(540, 860, 455, 0, 7); dctx.clip();
  for (const d of DROPS) { const y = d.y + d.v * t % 300; const g = dctx.createRadialGradient(d.x - d.r * .3, y - d.r * .3, 0, d.x, y, d.r);
    g.addColorStop(0, `rgba(255,255,255,${0.5 * k})`); g.addColorStop(0.6, `rgba(160,175,180,${0.15 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.beginPath(); dctx.arc(d.x, y, d.r, 0, 7); dctx.fill();
    if (d.v) { dctx.fillStyle = `rgba(200,210,215,${0.08 * k})`; dctx.fillRect(d.x - d.r * .3, d.y, d.r * .6, y - d.y); } }
  dctx.restore();
}
const DANGER = new Set(['TRAPPED', 'DYING.', 'SILENT.', 'DARKNESS.', 'TOXIC.', 'HUNDREDS', 'CLUNK', 'KILLED', 'RESCUE.', 'LIGHT.', 'RED', 'SEVEN', 'MILES']);
const CH = []; { let cur = []; for (const w of WORDS) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const c = hide ? null : CH.find(c => c[0].start - 0.03 <= t && t < c[c.length - 1].end + 0.12);
  if (!c) { el.innerHTML = ''; return; }
  const long = c.map(w => w.w).join(' ').length > 18; el.style.fontSize = long ? '66px' : '76px';
  el.innerHTML = c.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1);
    const col = act ? (DANGER.has(U) ? '#ff4433' : '#f4f6f7') : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}
const fmtT = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = Math.floor(s % 60); return `T+ ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
function hudSet(t, o) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  $('rec').querySelector('span').textContent = `REC  ${o.cam}`;
  $('tc').textContent = o.clock === null ? '' : fmtT(o.clock);
  const L = [`DEPTH   ${Math.round(o.depth).toLocaleString('en-US').padStart(6)} M`];
  if (o.press !== undefined) L.push(`PRESS   ${Math.round(o.press).toLocaleString('en-US').padStart(6)} BAR`);
  if (o.temp !== undefined) L.push(`TEMP    ${o.temp.toFixed(1).padStart(6)} °C`);
  if (o.pwr !== undefined) L.push(`<span class="${o.pwr < 10 ? 'crit' : ''}">POWER   ${String(Math.round(o.pwr)).padStart(6)} %</span>`);
  if (o.co2 !== undefined) L.push(`<span class="${o.co2 > 2 ? 'crit' : ''}">CO₂     ${o.co2.toFixed(1).padStart(6)} %</span>`);
  if (o.mag !== undefined) L.push(`<span class="${o.mag ? '' : 'crit'}">MAGNETS ${o.mag ? '    ON' : '   OFF'}</span>`);
  $('data').innerHTML = L.join('<br>');
}
const CHAPS = [[5, 'T+ 00:00:00', 'TOUCHDOWN'], [9, 'T+ 00:03:00', 'POWER FAULT'], [14, 'T+ 00:10:00', 'BLACKOUT'], [18, 'T+ 01:00:00', 'CONTACT'], [22, 'T+ 02:00:00', 'AIR CRITICAL']];
function chapter(t) { const el = $('chap'); el.style.opacity = 0;
  for (const [i, a, b] of CHAPS) { const k = t - P(i); if (k >= -0.03 && k < 1.0) { el.style.opacity = clamp((1.0 - k) / 0.25) * (k < 0.12 ? (Math.floor(k * 60) % 2 ? 0.3 : 1) : 1); el.innerHTML = `<small>${b}</small>${a}`; return k; } }
  return -1; }

// ---------- environnement par profondeur ----------
const depthOf = y => clamp(-y / -SEABED) * 10935;
function env(camY, dark = 0) {
  const d = clamp(-camY / 60);
  const c = new THREE.Color().setRGB(lerp(0.03, 0.0, Math.pow(d, 0.45)), lerp(0.2, 0.006, Math.pow(d, 0.45)), lerp(0.24, 0.01, Math.pow(d, 0.4))).multiplyScalar(1 - dark);
  scene.background = c; scene.fog.color.copy(c); scene.fog.density = lerp(0.03, 0.085, d);
  hemi.intensity = lerp(1.0, 0.03, Math.pow(d, 0.35)) * (1 - dark); sun.intensity = lerp(1.2, 0, Math.pow(d, 0.3));
  rayMat.uniforms.uI.value = clamp(1 - d * 2.5); surface.visible = camY > -60; ship.visible = false;
  snowMat.uniforms.uAmb.value = lerp(1.6, 0.12, Math.pow(d, 0.5)) * (1 - dark);
}
function cam(pos, look, fov, shakeAmp, t) {
  camera.position.copy(pos).add(V(wob(t, 0.7, 1) * shakeAmp, wob(t, 0.9, 2) * shakeAmp, wob(t, 0.8, 3) * shakeAmp * 0.5));
  camera.fov = fov; camera.lookAt(look.clone().add(V(wob(t, 0.5, 4) * shakeAmp * 0.6, wob(t, 0.6, 5) * shakeAmp * 0.6, 0)));
}
const HOOK_Y = k => lerp(-8, -100, Math.pow(ease(k / 9.0), 0.85));
function hook(k, t) {
  const y = HOOK_Y(k); sub.position.set(0, y, 0); sub.rotation.set(0, 0.25, -0.18 + wob(k, 0.6) * 0.03);
  setHeadlights(1); props.forEach(p => p.rotation.x = k * 10);
  if (k < 3.45) { // vue plongeante : le sous-marin s'enfonce dans le noir sous la caméra
    camera.up.set(0, 0, -1); cam(V(0.6, y + lerp(4, 9, k / 3.45), 0.8), V(0, y - 2, 0), 55, 0.05, t); }
  else if (k < 5.25) { const q = seg(k, 3.45, 5.25); cam(V(lerp(-1.8, -1.2, q), y + 0.8, 4.2), V(0.4, y - 0.4, 0), 52, 0.06, t); }   // longe la falaise
  else if (k < 6.1) { cam(V(6, y - 1.2, 1.5), V(10, y - 3, 1.5), 60, 0.03, t); }                                                       // rien que du noir devant les phares
  else if (k < 7.1) { camera.up.set(0, 0, -1); cam(V(0.5, y - 2, 1.2), V(0.6, y + 40, 0), 70, 0.02, t); }                            // personne au-dessus
  else { const q = seg(k, 7.1, 9.03); cam(V(lerp(5.5, 2.6, ease(q)), y - 0.35, lerp(1.6, 0.35, ease(q))), sub.position.clone().add(V(1.1, -0.1, 0)), 40, 0.03, t); }
  env(camera.position.y);
  return depthOf(y);
}

function renderAt(t) {
  camera.up.set(0, 1, 0); rovI = 1.6;
  const g = grade.uniforms; g.uT.value = t; g.uCA.value = 0.004; g.uBarrel.value = 0.12; g.uFlick.value = 0.12; g.uBlur.value = 0; g.uGlitch.value = 0; g.uSat.value = 0.55; g.uDark.value = 0; g.uTint.value.set(0.9, 1.0, 1.0); g.uLift.value = 0;
  let o = { cam: 'CAM-01 EXT', clock: null, depth: 0 }, port = false, red = 0, fog = 0, drops = 0, black = 0, flash = 0, shake = 0, showEnd = 0, hideCap = false;
  sedMat.uniforms.uAge.value = -1; amph.count = 0; pel.count = 0; fillLight.intensity = 0; snowMat.uniforms.uRI.value = 0; snowMat.uniforms.uVel.value = 0;
  magMat.emissiveIntensity = 1.2; beaconMat.emissiveIntensity = 1.5; beaconLight.intensity = 1; setHeadlights(1);
  cliff.visible = t < P(5) || t >= P(38); rocks.visible = true;
  const landY = SEABED + 0.9;
  if (t < P(5)) {                                                 // HOOK
    o.depth = hook(t, t); o.press = o.depth / 10.07;
  } else if (t < P(9)) {                                          // T+0 : contact avec le fond
    o.clock = (t - P(5)); const tl = P(6) + 0.9, k = seg(t, P(5), tl);
    const y = lerp(-100, landY, ease(k)); sub.position.set(0, y, 0); sub.rotation.set(0, 0.25, lerp(-0.18, 0, k)); props.forEach(p => p.rotation.x = t * 10);
    if (t >= tl) { sedMat.uniforms.uAge.value = t - tl; sedMat.uniforms.uO.value.set(0, SEABED + 0.05, 0); shake = 0.2 * Math.max(0, 1 - (t - tl) / 0.7); }
    if (t < P(7)) cam(V(lerp(6, 4.6, k), SEABED + 0.35, lerp(3.5, 3.0, k)), V(0, y - 0.3, 0), 46, 0.03, t);       // caméra posée sur la vase
    else if (t < P(8)) { const q = seg(t, P(7), P(8)); o.cam = 'CAM-03 HULL';                                        // macro sur la coque
      const a = lerp(1.0, 0.45, q); cam(sub.localToWorld(V(Math.cos(a) * 3.0, 0.7, Math.sin(a) * 3.0)), sub.localToWorld(V(0.2, 0.1, 0)), 40, 0.01, t); rovI = 2.4; }
    else { const q = seg(t, P(8), P(9)); o.cam = 'CAM-02 DOME';                                                       // macro sur le hublot
      cam(sub.localToWorld(V(lerp(3.4, 3.0, q), 0.45, lerp(1.6, 1.1, q))), sub.localToWorld(V(1.0, -0.08, 0)), 40, 0.006, t); rovI = 2.6; g.uBarrel.value = 0.12 + 0.05 * Math.sin(t * 9); }
    env(-100); o.depth = depthOf(lerp(-100, SEABED, ease(k))); o.press = t >= P(7) ? 1086 : o.depth / 10.07; o.temp = 2.0;
  } else if (t < P(14)) {                                         // T+3 : panne
    o.clock = 180 + (t - P(9)); o.depth = 10935; o.press = 1086; o.temp = 2.0; sub.position.set(0, landY, 0); sub.rotation.set(0, 0.25, 0);
    o.pwr = t < P(11) ? 6 : Math.max(1, 6 - (t - P(11)) * 3);
    if (t < P(12)) { port = true; o.cam = 'CAM-00 INT'; drops = 0.25;
      cam(sub.localToWorld(V(0.98, -0.08, 0)), sub.localToWorld(V(8, -1.8, Math.sin(t * 0.3) * 0.4)), 60, 0.006, t);
      red = t >= P(10) ? 0.55 + 0.45 * Math.sin(t * 8) : 0; snowMat.uniforms.uRP.value.copy(camera.position); snowMat.uniforms.uRI.value = red * 0.5; }
    else { o.cam = 'CAM-04 AFT'; const q = seg(t, P(12), P(14));
      cam(V(lerp(-3.9, -3.3, q), landY + 0.35, lerp(2.4, 2.1, q)), sub.localToWorld(V(-1.2, -0.1, 1.05)), 38, 0.01, t);
      const spd = 12 * (1 - ease(seg(t, P(12), P(13) + 0.3))); props.forEach(p => p.rotation.x += spd / 30);
      const off = seg(t, P(13), P(13) + 0.6); setHeadlights((1 - off) * (off > 0.1 && off < 0.9 ? (Math.floor(t * 22) % 3 ? 1 : 0.1) : 1));
      fillLight.position.copy(sub.localToWorld(V(-2.2, 0.4, 1.8))); fillLight.intensity = 1.6 * (1 - off); g.uFlick.value = off > 0 && off < 1 ? 0.6 : 0.12; }
    env(-100);
  } else if (t < P(18)) {                                         // T+10 : noir total
    o.clock = 600 + (t - P(14)); o.depth = 10935; o.press = 1086; o.pwr = 1; sub.position.set(0, landY, 0); sub.rotation.set(0, 0.25, 0); setHeadlights(0);
    const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6), 3); beaconLight.intensity = 3.5 * pulse; beaconMat.emissiveIntensity = 3 * pulse;
    o.temp = t < P(16) ? 2.0 : 1.8;
    if (t < P(17)) { const q = seg(t, P(14), P(17)); o.cam = 'CAM-01 EXT';
      cam(V(Math.cos(lerp(2.6, 3.2, q)) * 4.6, landY + lerp(1.4, 0.7, q), Math.sin(lerp(2.6, 3.2, q)) * 4.6), V(0, landY + 0.4, 0), 44, 0.02, t);
      env(-100, t >= P(15) ? 0.85 : 0.5); g.uTint.value.set(0.85, 0.97, 1.08); }
    else { port = true; o.cam = 'CAM-00 INT'; cam(sub.localToWorld(V(0.98, -0.08, 0)), sub.localToWorld(V(8, -1.2, 0)), 60, 0.005, t);
      env(-100, 0.9); fog = ease(seg(t, P(17), P(17) + 1.3)) * 0.8; drops = 0.5 + fog * 0.5; red = 0.22 * pulse; }
  } else if (t < P(26)) {                                         // T+1h / T+2h : amphipodes, CO2
    const h2 = t >= P(22); o.clock = (h2 ? 7200 : 3600) + (t - P(h2 ? 22 : 18)); o.depth = 10935; o.press = 1086; o.temp = 1.8; o.pwr = 0;
    sub.position.set(0, landY, 0); sub.rotation.set(0, 0.25, 0); setHeadlights(0);
    if (t < P(25)) {
      port = true; o.cam = 'CAM-00 INT'; cam(sub.localToWorld(V(0.98, -0.08, 0)), sub.localToWorld(V(8, -0.4, 0)), 60, 0.005, t);
      env(-100, 0.85); drops = 0.6; fog = h2 ? 0.25 : 0.1;
      // une lueur rouge de secours éclaire la vitre par instants
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * (h2 ? 3.2 : 2.2)), 2); red = 0.2 + 0.35 * pulse;
      fillLight.color.set(0xff6a4a); fillLight.position.copy(camera.position); fillLight.intensity = 0.9 + 1.4 * pulse;
      let n = t < P(19) ? 0 : t < P(20) ? 1 : t < P(21) ? 1 + Math.floor((t - P(20)) * 9) : Math.min(AMP, 12 + Math.floor((t - P(21)) * 420));
      if (h2) n = AMP; amph.count = n;
      const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
      const right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize(), up = new THREE.Vector3().crossVectors(right, fwd).normalize();
      for (let i = 0; i < n; i++) { const a = ampD[i]; const born = i === 0 ? P(19) : t; const crawl = (t - P(20)) * a.sp;
        const u = a.u * 0.58 + Math.cos(a.r) * crawl + Math.sin(t * 0.9 + a.ph) * 0.01, v = a.v * 0.5 + Math.sin(a.r) * crawl;
        const dir = fwd.clone().add(right.clone().multiplyScalar(u)).add(up.clone().multiplyScalar(v)).normalize();
        O3.position.copy(camera.position).addScaledVector(dir, 1.0); O3.lookAt(camera.position); O3.rotateZ(a.r + Math.sin(t * 3 + a.ph) * 0.15);
        const sc = a.s * (i === 0 && t < P(20) ? 1.3 : 1) * (1 + 0.04 * Math.sin(t * 9 + a.ph)); O3.scale.setScalar(sc); O3.updateMatrix(); amph.setMatrixAt(i, O3.matrix); }
      amph.instanceMatrix.needsUpdate = true;
      if (t >= P(19) && t < P(19) + 0.12) { flash = 0.15; shake = 0.01; }
      if (h2) { o.co2 = lerp(1.4, 4.8, ease(seg(t, P(22), P(25)))); const hb = (t * 1.25) % 1; g.uBlur.value = 0.4 + 1.6 * Math.exp(-hb * 6) * seg(t, P(23), P(25)); g.uCA.value = 0.004 + 0.01 * seg(t, P(22), P(25)); g.uDark.value = 0.25 * Math.exp(-hb * 5); }
    } else {                                                      // remontée de la caméra : 11 km de noir jusqu'au navire
      o.cam = 'CAM-05 MAST'; o.co2 = 4.9; const q = seg(t, P(25), PE(25) + 0.25); const y = lerp(landY + 2, -16, Math.pow(ease(q), 1.5));
      camera.up.set(0, 0, -1); cam(V(1.5, y, 3), V(1.8, y + 30, -1.5), 72, 0.02, t); snowMat.uniforms.uVel.value = -lerp(0, 60, Math.sin(q * Math.PI));
      env(y); ship.visible = true; beaconLight.intensity = 1.5; o.depth = depthOf(y); g.uBlur.value = Math.sin(q * Math.PI) * 1.2;
    }
  } else if (t < P(31)) {                                         // TWIST
    o.clock = 7500 + (t - P(26)); o.depth = 10935; o.press = 1086; o.pwr = 0; o.co2 = 4.9; sub.position.set(0, landY, 0); sub.rotation.set(0, 0.25, 0); setHeadlights(0);
    o.mag = t < P(29) + 0.4;
    if (t < P(27)) { black = 0.85; env(-100, 0.95); cam(V(4, landY + 0.5, 3), V(0, landY, 0), 45, 0.01, t); }
    else {
      const q = seg(t, P(27), P(31)); o.cam = 'CAM-06 KEEL';
      cam(sub.localToWorld(V(lerp(1.7, 1.2, q), -1.05, lerp(1.6, 1.1, q))), sub.localToWorld(V(0, -1.05, 0)), 46, 0.015, t);
      env(-100, 0.6);
      fillLight.color.set(0x9fdcff); fillLight.position.copy(sub.localToWorld(V(1.2, -1.2, 1.4))); fillLight.intensity = 1.4;
      if (t - P(27) < 0.55) { shake = 0.12 * (1 - (t - P(27)) / 0.55); g.uGlitch.value = 1 - (t - P(27)) / 0.55; } flash = t - P(27) < 0.06 ? 0.35 : 0;
      const magOn = t < P(29) ? (t > P(28) + 2.4 ? (Math.floor(t * 14) % 3 ? 1 : 0.2) : 1) : 1 - seg(t, P(29), P(29) + 0.5);
      magMat.emissiveIntensity = 2.2 * magOn;
      const tr = P(30) + 0.2; pel.count = PEL;
      for (let i = 0; i < PEL; i++) { const p = pelD[i]; let x = p.x, yy = landY - 0.9 - 0.12 * (i % 3) * 0.3, z = p.z, sc = 1;
        if (t >= tr) { const a = Math.max(0, t - tr - p.d * 0.6); const yf = landY - 1.0 - 4.9 * a * a, floor = SEABED - 0.24 + (i % 5) * 0.015; const landed = yf < floor;
          const sp2 = landed ? 1 + (a - Math.sqrt((landY - 1.0 - floor) / 4.9)) * 1.6 : 1; x = (p.x + p.vx * a * 0.2) * sp2; z = (p.z + p.vz * a * 0.2) * sp2; yy = Math.max(yf, floor); }
        else { yy = landY - 1.02; }
        O3.position.copy(sub.localToWorld(V(x, 0, z))); O3.position.y = t >= tr ? yy : landY - 1.02 + ((i * 37) % 7) * 0.0; O3.scale.setScalar(sc); O3.rotation.set(0, 0, 0); O3.updateMatrix(); pel.setMatrixAt(i, O3.matrix); }
      pel.instanceMatrix.needsUpdate = true;
      if (t >= tr) { sedMat.uniforms.uAge.value = (t - tr) * 0.7; sedMat.uniforms.uO.value.set(0, SEABED + 0.05, 0); }
    }
  } else if (t < P(34)) {                                         // REMONTÉE
    o.clock = 7560 + (t - P(31)); o.pwr = 0; o.co2 = 4.9; o.mag = false;
    magMat.emissiveIntensity = 0; const q = seg(t, P(31), P(34)); const y = lerp(landY, -14, Math.pow(q, 1.6)); sub.position.set(0, y, 0); sub.rotation.set(0, 0.25, 0.06 * Math.sin(t)); setHeadlights(0); beaconLight.intensity = 1.6;
    sedMat.uniforms.uAge.value = t - P(31) + 2; sedMat.uniforms.uO.value.set(0, SEABED + 0.05, 0);
    if (t < P(32)) { o.cam = 'CAM-07 SEABED'; cam(V(3.2, SEABED + 0.3, 3.2), V(0, y + 0.3, 0), 50, 0.01, t); }   // vue du fond : il s'élève dans le noir
    else { o.cam = 'CAM-01 EXT'; cam(V(lerp(-1, 1, q), y - 3.5, 5), V(0, y + 0.5, 0), 52, 0.03, t); snowMat.uniforms.uVel.value = -6; rovI = 7; }
    env(Math.min(camera.position.y, y)); o.depth = depthOf(y); g.uSat.value = lerp(0.5, 0.75, q);
  } else if (t < P(38)) {                                         // FIN près de la surface
    magMat.emissiveIntensity = 0; const k = t - P(34); sub.position.set(0, -14 + k * 0.5, 0); sub.rotation.set(0, 0.25 + k * 0.08, 0.05); setHeadlights(0.5); props.forEach(p => p.rotation.x = t * 8);
    cam(V(Math.cos(0.9 + k * 0.1) * 7, -16, Math.sin(0.9 + k * 0.1) * 7), sub.position.clone().add(V(0, 1, 0)), 48, 0.03, t);
    env(-14); o.depth = depthOf(sub.position.y); o.clock = 9000; g.uSat.value = 0.75;
    if (t < P(36)) { showEnd = clamp((t - P(34)) / 0.25); hideCap = true; }
    else black = 0.3 + 0.5 * seg(t, P(36), P(38));
  } else {                                                        // BOUCLE
    o.depth = hook(t - P(38), t); o.press = o.depth / 10.07;
  }
  if (port) rovI = 0; if (t >= P(14) && t < P(18)) rovI = 0.15; if (t >= P(26) && t < P(27)) rovI = 0; if (t < P(5) && t >= 5.25 && t < 7.1) rovI = 0.3;
  rov.position.copy(camera.position); rov.intensity = rovI;
  if (t < P(5) || t >= P(38)) beaconLight.intensity = 0.25;
  // ---- commun ----
  if (shake) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; }
  const lp = [], ld = [];
  for (const h of heads) { const p = sub.localToWorld(h.lamp.position.clone()); lp.push(p); ld.push(sub.localToWorld(h.tg.position.clone()).sub(p).normalize()); }
  snowMat.uniforms.uLP.value = lp; snowMat.uniforms.uLD.value = ld; snowMat.uniforms.uLI.value = headK;
  snowMat.uniforms.uCam.value.copy(camera.position); snowMat.uniforms.uT.value = t;
  const sp_ = surfGeo.attributes.position; for (let i = 0; i < sp_.count; i++) sp_.setY(i, Math.sin(sp_.getX(i) * 0.15 + t) * 0.4 + Math.cos(sp_.getZ(i) * 0.12 + t * 0.8) * 0.4); sp_.needsUpdate = true;
  rays.forEach(r => r.rotation.y = Math.atan2(camera.position.x - r.position.x, camera.position.z - r.position.z));
  camera.updateProjectionMatrix();
  composer.render();
  $('port').style.display = port ? 'block' : 'none';
  $('lamp').setAttribute('fill', red > 0.3 ? '#ff2a1a' : '#2a0806');
  $('n1').setAttribute('x2', 330 + Math.sin(-1 + (o.pwr ?? 50) / 50) * 30); $('n2').setAttribute('x2', 750 + Math.sin(-1 + (o.co2 ?? 0.5)) * 30);
  drawDrops(t, port ? drops : 0);
  $('red').style.opacity = red; $('fog').style.opacity = fog; $('black').style.opacity = black; $('flash').style.opacity = flash;
  $('end').style.opacity = showEnd;
  hudSet(t, o); const ck = chapter(t); captions(t, hideCap);
  if (ck >= 0 && ck < 0.1) $('flash').style.opacity = Math.max(flash, 0.12);
  return true;
}
window.renderAt = renderAt;
await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load()));
renderAt(0); window.ready = true;
