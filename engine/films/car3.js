// « Would You Survive? » #2 — voiture qui coule dans un lac, de nuit. Même ADN que mariana3 (images récupérées).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toonify, outlineUniforms, toonMat, addOutline } from './toon.js';

const W = 1080, H = 1920;
const TM = await (await fetch('car_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WORDS = TM.words;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wob = (t, f, s = 0) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.31 + s * 1.7) * 0.3 + Math.sin(t * f * 5.13 + s * 0.3) * 0.1;
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };

// ---------- rendu + étalonnage (identique au compte) ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0, 0.05); scene.background = new THREE.Color(0);
const camera = new THREE.PerspectiveCamera(60, W / H, 0.02, 400);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.,0.,0.,1.); gl_FragColor=clamp(c,0.,40.); }` }));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.55, 0.86));
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uCA: { value: 0.004 }, uBarrel: { value: 0.12 }, uFlick: { value: 0.12 },
    uBlur: { value: 0 }, uGlitch: { value: 0 }, uSat: { value: 0.55 }, uTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) }, uDark: { value: 0 }, uLift: { value: 0.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uCA,uBarrel,uFlick,uBlur,uGlitch,uSat,uDark,uLift; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    vec3 tap(vec2 uv, vec2 d){ return vec3(texture2D(tDiffuse,uv+d).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-d).b); }
    void main(){
      vec2 c=vUv-.5; float r2=dot(c*vec2(.5625,1.),c*vec2(.5625,1.))*3.;
      vec2 uv=.5+c*(1.-uBarrel*0.25+uBarrel*r2*0.5);
      float band=step(1.-0.08*uGlitch,h(vec2(floor(uv.y*32.),floor(uT*18.))));
      uv.x+=band*(h(vec2(uT,floor(uv.y*32.)))-.5)*0.09*uGlitch;
      vec2 d=c*uCA*(0.4+r2*2.5); vec3 col=tap(uv,d);
      if(uBlur>0.01){ float s=uBlur*0.006; col=(col+tap(uv+vec2(s,0.),d)+tap(uv-vec2(s,0.),d)+tap(uv+vec2(0.,s*.56),d)+tap(uv-vec2(0.,s*.56),d)+tap(uv+vec2(s,s*.56)*.7,d)+tap(uv-vec2(s,s*.56)*.7,d))/7.; }
      float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,uSat)*uTint;
      col=max(col-0.012,0.)*1.03+uLift;
      col*=1.-uFlick*h(vec2(floor(uT*24.),3.))*0.45;
      float vig=smoothstep(1.05,0.25,length(c*vec2(1.15,0.82))*1.35); col*=mix(.58,1.,vig)*(1.-uDark);
      col+=(h(uv*vec2(1080.,1920.)+fract(uT*7.3)*91.)-.5)*0.03;
      col+=band*uGlitch*0.08;
      if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) col=vec3(0.);
      gl_FragColor=vec4(col,1.); }` });
composer.addPass(grade);

const hemi = new THREE.HemisphereLight(0x86a6e0, 0x1a2440, 1.5); scene.add(hemi);
const rov = new THREE.PointLight(0xd8ecf2, 1.0, 16, 1.2); scene.add(rov);
const moonL = new THREE.DirectionalLight(0xb4ccff, 2.6); moonL.position.set(-20, 30, -40); scene.add(moonL);

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- la voiture (arrondie, cel-shading) ----------
const car = new THREE.Group(); scene.add(car);
const paint = new THREE.MeshStandardMaterial({ color: 0xe0322f });
const stripeM = new THREE.MeshStandardMaterial({ color: 0xf5efe6 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x15181d });
const trimM = new THREE.MeshStandardMaterial({ color: 0x23262c });
const rimM = new THREE.MeshStandardMaterial({ color: 0xb9c2cc });
const glassM = new THREE.MeshStandardMaterial({ color: 0x6fb8d8, transparent: true, opacity: 0.22, side: THREE.FrontSide });
{ const rb = (w, h, d, r, m, x, y, z) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m); o.position.set(x, y, z); car.add(o); return o; };
  rb(1.55, 0.62, 1.78, 0.2, paint, 1.55, 0.68, 0); rb(1.35, 0.62, 1.78, 0.2, paint, -1.65, 0.68, 0);   // capot + coffre
  for (const z of [-0.83, 0.83]) { rb(2.0, 0.3, 0.14, 0.05, paint, -0.05, 0.52, z); rb(2.0, 0.045, 0.15, 0.02, stripeM, -0.05, 0.68, z); }   // bas de caisse (habitacle ouvert)
  rb(2.0, 0.1, 1.7, 0.03, trimM, -0.05, 0.38, 0);                       // plancher
  rb(0.22, 0.34, 1.7, 0.08, darkM, 2.34, 0.5, 0); rb(0.22, 0.34, 1.7, 0.08, darkM, -2.34, 0.5, 0);   // pare-chocs
  rb(0.05, 0.2, 0.9, 0.03, trimM, 2.31, 0.72, 0);                       // calandre
  for (const z of [-0.96, 0.96]) rb(0.22, 0.12, 0.16, 0.05, paint, 0.78, 1.06, z);                     // rétros
  rb(1.0, 0.07, 1.82, 0.03, paint, -0.05, 1.4, 0);                      // toit
  const pil = (x1, y1, x2, y2, z) => { const dx = x2 - x1, dy = y2 - y1, L_ = Math.hypot(dx, dy); const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, L_, 0.07), paint); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); m.rotation.z = Math.atan2(-dx, dy); car.add(m); };
  for (const z of [-0.87, 0.87]) { pil(1.12, 0.99, 0.43, 1.4, z); pil(-1.12, 0.99, -0.54, 1.4, z); pil(-0.05, 0.99, -0.05, 1.4, z); }
  const gs = new THREE.Shape(); const gp = [[-1.1, 1.0], [-0.54, 1.37], [0.43, 1.37], [1.1, 0.99]]; gs.moveTo(...gp[0]); gp.slice(1).forEach(p => gs.lineTo(...p)); gs.lineTo(...gp[0]);
  const gg = new THREE.ExtrudeGeometry(gs, { depth: 1.84, bevelEnabled: false }); gg.translate(0, 0, -0.92); car.add(new THREE.Mesh(gg, glassM)); }
for (const [x, z] of [[1.5, 0.9], [1.5, -0.9], [-1.5, 0.9], [-1.5, -0.9]]) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 28), darkM); w.rotation.x = Math.PI / 2; w.position.set(x, 0.4, z); car.add(w);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 20), rimM); h.rotation.x = Math.PI / 2; h.position.set(x, 0.4, z + Math.sign(z) * 0.01); car.add(h); }
const headLampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: 1.3 });
const tailM = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff1a10, emissiveIntensity: 1.6 });
const heads = [];
for (const z of [-0.6, 0.6]) {
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.4), headLampM); l.position.set(2.3, 0.72, z); car.add(l);
  const sl = new THREE.SpotLight(0xfff0d8, 160, 26, 0.38, 0.6, 1.5); sl.position.set(2.35, 0.72, z); const tg = new THREE.Object3D(); tg.position.set(9, 0.2, z * 1.6); car.add(tg); sl.target = tg; car.add(sl);
  heads.push({ l, sl, tg });
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.4), tailM); tl.position.set(-2.33, 0.8, z); car.add(tl);
}
let headK = 1; const setHeadlights = k => { headK = k; heads.forEach(h => { h.sl.intensity = 160 * k; }); headLampM.emissiveIntensity = 1.3 * k; tailM.emissiveIntensity = 1.6 * k; };
// habitacle (vu de l'intérieur)
const cabin = new THREE.Group(); car.add(cabin);
const dashTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#060707'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9fe1ff'; g.lineWidth = 3; for (const x of [140, 370]) { g.beginPath(); g.arc(x, 70, 44, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); } g.fillStyle = '#ffb347'; g.font = 'bold 20px monospace'; g.fillText('CHECK', 225, 60); g.fillText('ENGINE', 220, 85); });
const dash = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 1.66), trimM); dash.position.set(0.85, 0.86, 0); cabin.add(dash);
const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.11), new THREE.MeshBasicMaterial({ map: dashTex, toneMapped: false })); cluster.rotation.y = -Math.PI / 2; cluster.rotation.x = 0; cluster.position.set(0.57, 0.97, -0.4); cabin.add(cluster);
const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 32), darkM); wheel.rotation.y = Math.PI / 2; wheel.rotation.z = 0.0; wheel.position.set(0.42, 0.98, -0.4); wheel.rotateX(0); cabin.add(wheel);
const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), darkM); hub.rotation.z = Math.PI / 2; hub.position.set(0.42, 0.98, -0.4); cabin.add(hub);
const roof = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7), new THREE.MeshStandardMaterial({ color: 0x2a2b2c, roughness: 1, side: THREE.DoubleSide })); roof.rotation.x = Math.PI / 2; roof.position.set(-0.05, 1.36, 0); cabin.add(roof);
const seatM = new THREE.MeshStandardMaterial({ color: 0x151617, roughness: 0.9 });
for (const z of [-0.4, 0.4]) { const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), seatM); s1.position.set(-0.35, 0.62, z); cabin.add(s1); const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.5), seatM); s2.position.set(-0.62, 0.95, z); cabin.add(s2); }
const cabinLight = new THREE.PointLight(0xffb070, 0.5, 3.5, 1.2); cabinLight.position.set(0.4, 1.1, 0); cabin.add(cabinLight);
// vitre conducteur mobile + pare-brise intérieur (fissures)
const winM = new THREE.MeshStandardMaterial({ color: 0x0b1418, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.36), winM); sideWin.position.set(0.05, 1.18, -0.83); cabin.add(sideWin);
const crackTex = canvasTex(1024, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,245,250,.9)'; seed = 61; const cx = 600, cy = 560;
  for (let i = 0; i < 26; i++) { let x = cx, y = cy, a = i / 26 * 6.283 + rnd() * 0.2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 12; k++) { a += (rnd() - 0.5) * 0.5; x += Math.cos(a) * (20 + rnd() * 30); y += Math.sin(a) * (20 + rnd() * 30); g.lineTo(x, y); } g.stroke(); }
  for (let r = 30; r < 420; r += 50 + rnd() * 30) { g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= 26; k++) { const a = k / 26 * 6.283; const rr = r * (0.85 + rnd() * 0.3); k ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fill(); });
const crackM = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, depthWrite: false });
const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85), crackM); crack.position.set(0.8, 1.19, 0); crack.rotation.y = -Math.PI / 2; crack.rotateX(-0.58); cabin.add(crack);
// coussin gonflable, ceinture, téléphone
const airbag = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xd9d6cf, roughness: 0.9 })); airbag.position.set(0.32, 1.0, -0.4); cabin.add(airbag);
const belt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.012), new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.9 })); cabin.add(belt);
const phoneTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3b30'; g.font = 'bold 34px sans-serif'; g.fillText('EMERGENCY', 30, 120); g.fillStyle = '#eef'; g.font = 'bold 90px sans-serif'; g.fillText('911', 50, 260); g.font = '28px sans-serif'; g.fillText('calling…', 70, 330); g.fillStyle = '#e33'; g.beginPath(); g.arc(128, 430, 40, 0, 7); g.fill(); });
const phone = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.009), darkM); phone.add(b); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false })); sc.position.z = 0.005; phone.add(sc); } cabin.add(phone);
// eau dans l'habitacle
const inWater = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.66), new THREE.MeshBasicMaterial({ color: 0x1f7d90, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
inWater.rotation.x = -Math.PI / 2; cabin.add(inWater);
const pourM = new THREE.MeshBasicMaterial({ color: 0x8fb0a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
const pour = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), pourM); pour.position.set(0.05, 1.05, -0.8); cabin.add(pour);

// ---------- lac, berge, ciel ----------
const surfGeo = new THREE.PlaneGeometry(300, 300, 90, 90); surfGeo.rotateX(-Math.PI / 2);
const waterTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#0f4676'; g.fillRect(0, 0, w, h); seed = 77; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, L_ = 30 + rnd() * 80; g.strokeStyle = rnd() > 0.5 ? 'rgba(130,190,255,.42)' : 'rgba(5,25,60,.45)'; g.lineWidth = 3 + rnd() * 3; g.beginPath(); g.moveTo(x - L_, y); g.quadraticCurveTo(x, y - 9 - rnd() * 6, x + L_, y); g.stroke(); g.beginPath(); g.moveTo(x - L_ + w, y); g.quadraticCurveTo(x + w, y - 10, x + L_ + w, y); g.stroke(); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(36, 36);
const surfTop = new THREE.Mesh(surfGeo, new THREE.MeshStandardMaterial({ color: 0x5d80a6, map: waterTex })); surfTop.material.userData.rim = 0; scene.add(surfTop);
const surfBot = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ color: 0x2c8fa4, fog: false })); surfBot.rotation.x = Math.PI / 2; surfBot.position.y = -0.03; scene.add(surfBot);
const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vP; void main(){ vec3 d=normalize(vP); float h=clamp(d.y,0.,1.); vec3 col=mix(vec3(.13,.30,.52),vec3(.02,.04,.16),pow(h,.45));
    vec3 q=floor(d*210.); float r=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5); col+=step(.9965,r)*smoothstep(.12,.5,h)*(.5+.5*fract(r*91.))*1.1; gl_FragColor=vec4(col,1.); }` })); scene.add(sky);
const moon = new THREE.Group(); moon.position.set(-55, 48, -150); scene.add(moon);
moon.add(new THREE.Mesh(new THREE.SphereGeometry(7, 28, 18), new THREE.MeshBasicMaterial({ color: 0xf4f1e0, fog: false })));
{ const hl = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(190,215,255,.75)'); gr.addColorStop(0.35, 'rgba(120,160,230,.25)'); gr.addColorStop(1, 'rgba(60,100,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); hl.position.z = 1; moon.add(hl); }
const hillM = [new THREE.MeshBasicMaterial({ color: 0x14284a, fog: false }), new THREE.MeshBasicMaterial({ color: 0x0c1a35, fog: false }), new THREE.MeshBasicMaterial({ color: 0x07102a, fog: false })];
seed = 5; for (let row = 0; row < 3; row++) for (let i = 0; i < 70; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.6 + rnd() * 2, 6 + rnd() * 10 + (2 - row) * 4, 7), hillM[row]); tr.position.set(-110 + i * (3.2 - row * 0.3), 3 + rnd() * 2 + (2 - row) * 2, -105 + row * 14 - rnd() * 8); scene.add(tr); }
const shore = new THREE.Mesh(new THREE.BoxGeometry(300, 4, 24), hillM[2]); shore.position.set(0, 0.5, -64); scene.add(shore);
const shoreM = hillM[2];
const bed = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 60, 60), new THREE.MeshStandardMaterial({ color: 0x5a6a52 })); bed.material.userData.rim = 0; bed.rotation.x = -Math.PI / 2; bed.position.y = -14; scene.add(bed);
const foam = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.position.y = 0.04; scene.add(foam);

// particules de vase éclairées par les phares
const snowN = 12000, sg = new THREE.BufferGeometry(), sp = new Float32Array(snowN * 3), ss = new Float32Array(snowN);
seed = 9; for (let i = 0; i < snowN; i++) { sp[i * 3] = rnd() * 30; sp[i * 3 + 1] = rnd() * 30; sp[i * 3 + 2] = rnd() * 30; ss[i] = 0.4 + rnd(); }
sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('s', new THREE.BufferAttribute(ss, 1));
const snowMat = new THREE.ShaderMaterial({ uniforms: { uCam: { value: V(0, 0, 0) }, uT: { value: 0 }, uAmb: { value: 0.3 }, uLP: { value: [V(), V()] }, uLD: { value: [V(1, 0, 0), V(1, 0, 0)] }, uLI: { value: 1 }, uVel: { value: 0 } },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float s; uniform vec3 uCam,uLP[2],uLD[2]; uniform float uT,uAmb,uLI,uVel; varying float vA;
    void main(){ vec3 p=position; p.y+=uT*0.12*s+uT*uVel; p.x+=sin(uT*0.3+p.y*1.3)*0.2; p=mod(p-uCam+15.,30.)-15.+uCam;
      float lit=0.; for(int i=0;i<2;i++){ vec3 v=p-uLP[i]; float L=length(v); float c=dot(v,uLD[i])/max(L,1e-3); lit+=smoothstep(0.9,0.97,c)*exp(-L*0.15)*uLI; }
      vec4 mv=modelViewMatrix*vec4(p,1.); float d=-mv.z; float under=step(p.y,-0.05);
      vA=(uAmb*0.35+lit*2.2)*s*clamp(1.-d/15.,0.,1.)*under; if(d<1.2) vA*=d/1.2*0.6; gl_PointSize=clamp(30.*s/d,1.,40.); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vA; void main(){ float a=smoothstep(.5,0.05,length(gl_PointCoord-.5))*min(vA,1.4)*0.5; gl_FragColor=vec4(vec3(.7,.85,.75)*a,a);} ` });
const snow = new THREE.Points(sg, snowMat); snow.frustumCulled = false; scene.add(snow);
// bulles + éclaboussures (points recalculés à chaque image)
const BN = 900, bg = new THREE.BufferGeometry(), bp = new Float32Array(BN * 3), ba = new Float32Array(BN);
bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('a', new THREE.BufferAttribute(ba, 1));
const bubMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: `attribute float a; varying float vA; void main(){ vA=a; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=clamp(70./-mv.z,1.,34.); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vA; void main(){ float r=length(gl_PointCoord-.5); float ring=smoothstep(.5,.4,r)*(0.35+0.65*smoothstep(.25,.45,r)); gl_FragColor=vec4(vec3(.85,.95,.95),ring*vA*0.7);} ` });
const bubbles = new THREE.Points(bg, bubMat); bubbles.frustumCulled = false; scene.add(bubbles);
seed = 31; const BD = [...Array(BN)].map(() => ({ x: (rnd() - 0.5) * 4, z: (rnd() - 0.5) * 1.8, ph: rnd(), sp: 0.6 + rnd() * 1.4, w: rnd() * 6 }));
function setBubbles(t, origin, rate, splash = -1) {
  for (let i = 0; i < BN; i++) { const b = BD[i]; let x = 0, y = -999, z = 0, a = 0;
    if (splash >= 0 && i < 500) { const k = splash; const ang = b.w, sp = 2 + b.sp * 3; x = origin.x + Math.cos(ang) * sp * k; z = origin.z + Math.sin(ang) * sp * k; y = Math.max(-0.1, b.sp * 5 * k - 9.8 * k * k); a = clamp(1 - k / 1.4) * 1.3; }
    else if (i < BN * rate) { const life = 4; const k = ((t * b.sp * 0.25 + b.ph) % 1) * life; x = origin.x + b.x + Math.sin(t * 2 + b.w) * 0.08; z = origin.z + b.z; y = origin.y + k * 1.6; if (y > -0.05) y = -999; a = 1; }
    bp[i * 3] = x; bp[i * 3 + 1] = y; bp[i * 3 + 2] = z; ba[i] = a; }
  bg.attributes.position.needsUpdate = true; bg.attributes.a.needsUpdate = true;
}

// ---------- HUD ----------
const $ = id => document.getElementById(id);
const DANGER = new Set(["DON'T.", 'LIFE.', 'WALL.', 'DIE', 'FREEZING', 'BLACK', "WON'T", 'IMPACT.', 'BURST.', 'SIXTY']);
const CH = []; { let cur = []; for (const w of WORDS) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const c = hide ? null : CH.find(c => c[0].start - 0.03 <= t && t < c[c.length - 1].end + 0.12);
  if (!c) { el.innerHTML = ''; return; }
  el.style.fontSize = c.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  el.innerHTML = c.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1);
    return `<span style="color:${act ? (DANGER.has(U) ? '#ff4433' : '#f4f6f7') : 'rgba(200,205,208,.45)'};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}
const CLOCK = [[0, 0], [P(3), 0], [P(7), 10], [P(12), 20], [P(16), 30], [P(24), 50], [P(27) + 1.0, 57], [P(28), 58], [P(30), 64]];
const clockAt = t => pw(t, CLOCK);
function hudSet(t, o) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  $('rec').querySelector('span').textContent = `REC  ${o.cam}`;
  const c = o.clock; $('tc').textContent = c === null ? '' : `T+ 00:${String(Math.floor(c)).padStart(2, '0')}.${String(Math.floor((c % 1) * 100)).padStart(2, '0')}`;
  const L = [];
  if (o.water !== undefined) L.push(`WATERLINE ${String(Math.round(o.water)).padStart(4)} CM`);
  if (o.cabin !== undefined) L.push(`<span class="${o.cabin > 20 ? 'crit' : ''}">CABIN H₂O ${String(Math.round(o.cabin)).padStart(4)} CM</span>`);
  if (o.pwr !== undefined) L.push(`<span class="${o.pwr ? '' : 'crit'}">POWER     ${o.pwr ? '  ON' : ' OFF'}</span>`);
  if (o.temp !== undefined) L.push(`WATER     ${o.temp.toFixed(1).padStart(4)} °C`);
  if (o.door) L.push(`<span class="crit">DOOR      JAMMED</span>`);
  $('data').innerHTML = L.join('<br>');
}
const CHAPS = [[3, 'T+ 00:00', 'IMPACT'], [7, 'T+ 00:10', 'FLOATING'], [12, 'T+ 00:20', 'PRESSURE'], [16, 'T+ 00:30', 'FLOODING'], [24, 'T+ 00:50', 'LAST CHANCE']];
function chapter(t) { const el = $('chap'); el.style.opacity = 0;
  for (const [i, a, b] of CHAPS) { const k = t - P(i); if (k >= -0.03 && k < 1.0) { el.style.opacity = clamp((1.0 - k) / 0.25) * (k < 0.12 ? (Math.floor(k * 60) % 2 ? 0.3 : 1) : 1); el.innerHTML = `<small>${b}</small>${a}`; return k; } }
  return -1; }

// ---------- état de la voiture ----------
// ligne de flottaison (repère voiture) et assiette selon l'horloge du récit
function carState(c) {
  const wl = pw(c, [[0, 0.62], [10, 0.82], [30, 0.95], [50, 1.02], [53, 1.5], [58, 3.2], [64, 6]]);
  const pitch = -pw(c, [[0, 0.05], [24, 0.06], [32, 0.22], [50, 0.32], [58, 0.5], [64, 0.7]]);
  const inside = pw(c, [[0, 0.25], [24, 0.28], [32, 0.45], [50, 0.72], [52, 1.0], [56, 1.5]]);
  return { wl, pitch, inside };
}
function placeCar(c, t, bob = 1) { foam.position.x = 0; foam.position.z = 0; foam.scale.setScalar(2.4 + Math.sin(t * 1.5) * 0.08); const s = carState(c); car.position.set(0, -s.wl + Math.sin(t * 1.3) * 0.03 * bob, 0); car.rotation.set(Math.sin(t * 0.9) * 0.02 * bob, 0, s.pitch); inWater.position.set(-0.1, s.inside, 0); return s; }
const underTex = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3fb4c4'); gr.addColorStop(0.45, '#12708a'); gr.addColorStop(1, '#04202e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function env(camY) {
  const under = camY < 0;
  if (under) { const d = clamp(-camY / 12); const c = new THREE.Color().setRGB(lerp(0.035, 0.008, d), lerp(0.22, 0.06, d), lerp(0.30, 0.11, d)); scene.background = underTex; scene.fog.color.setRGB(lerp(0.07, 0.015, d), lerp(0.38, 0.11, d), lerp(0.5, 0.17, d)); scene.fog.density = 0.07; snowMat.uniforms.uAmb.value = lerp(1.0, 0.3, d); hemi.intensity = lerp(1.9, 1.0, d); }
  else { const c = new THREE.Color(0x2a5588); scene.background = c; scene.fog.color.copy(c); scene.fog.density = 0.011; hemi.intensity = 1.5; }
  surfTop.visible = !under; surfBot.visible = under; moon.visible = !under; sky.visible = !under; sky.position.copy(camera.position); hillM.forEach(m => m.visible = !under); shore.visible = !under; foam.visible = !under; outlineUniforms.uFogC.value.copy(scene.fog.color); outlineUniforms.uFogD.value = scene.fog.density;
}
function cam(pos, look, fov, amp, t) { camera.position.copy(pos).add(V(wob(t, 0.7, 1) * amp, wob(t, 0.9, 2) * amp, wob(t, 0.8, 3) * amp * 0.5)); camera.fov = fov; camera.lookAt(look.clone().add(V(wob(t, 0.5, 4) * amp * 0.6, wob(t, 0.6, 5) * amp * 0.6, 0))); }
const L = v => car.localToWorld(v.clone());
const EYE = V(-0.2, 1.17, -0.4);

// ---------- V2 dynamique : conducteur, mains en vue subjective, badges, plans de 1,5-2 s ----------
const skin = new THREE.MeshStandardMaterial({ color: 0xe2a77c });
const jacket = new THREE.MeshStandardMaterial({ color: 0xf0861f });
const jeans = new THREE.MeshStandardMaterial({ color: 0x2c3c6e });
const hairM = new THREE.MeshStandardMaterial({ color: 0x1b1410 });
const shoeM = new THREE.MeshStandardMaterial({ color: 0xf4f4f4 });
const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff }), pupilM = new THREE.MeshBasicMaterial({ color: 0x140c0a });
function limb(len, r, mat) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, -len / 2 - r, 0); return new THREE.Mesh(g, mat); }
const driver = new THREE.Group(); driver.scale.setScalar(0.82);
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.178, 0.3, 6, 18), jacket); torso.position.y = 0.3; driver.add(torso);
{ const pk = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.1, 0.24, 3, 0.025), jacket); pk.position.set(0.168, 0.2, 0); driver.add(pk);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.05, 10, 24), jacket); ring.rotation.x = Math.PI / 2; ring.position.y = 0.56; driver.add(ring); }
const head = new THREE.Group(); head.position.y = 0.76; driver.add(head);
const eyes = [], brows = [];
{ head.add(new THREE.Mesh(new THREE.SphereGeometry(0.155, 30, 22), skin));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.163, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM); cap.position.set(-0.014, 0.012, 0); head.add(cap);
  for (const [x, y, z, rz, rx] of [[0.06, 0.165, 0.0, -0.5, 0], [0.01, 0.19, 0.06, -0.15, -0.35], [0.01, 0.19, -0.06, -0.15, 0.35], [-0.05, 0.18, 0.0, 0.3, 0]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 8), hairM); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); head.add(c); }
  for (const z of [-0.155, 0.155]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), skin); e.position.set(-0.01, -0.005, z); head.add(e); }
  for (const z of [-0.06, 0.06]) {
    const eg = new THREE.Group(); eg.position.set(0.131, 0.018, z);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), eyeWhite); w.scale.set(0.5, 1.15, 1); eg.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), pupilM); p.position.set(0.015, 0, 0); p.scale.set(0.5, 1, 1); p.name = 'pupil'; eg.add(p);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), eyeWhite); hl.position.set(0.026, 0.01, -z * 0.12); eg.add(hl);
    head.add(eg); eyes.push(eg);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.055), hairM); br.position.set(0.142, 0.082, z); head.add(br); brows.push(br); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), skin); nose.position.set(0.15, -0.012, 0); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a0f0c })); mouth.scale.set(0.45, 1.2, 1.5); mouth.position.set(0.14, -0.066, 0); mouth.name = 'mouth'; head.add(mouth); }
const arms = []; for (const z of [-0.215, 0.215]) { const sh = new THREE.Group(); sh.position.set(0, 0.5, z); const up = limb(0.2, 0.058, jacket); sh.add(up); const el = new THREE.Group(); el.position.y = -0.316; up.add(el); const fo = limb(0.1, 0.05, jacket); el.add(fo); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), skin); hd.position.y = -0.23; el.add(hd); driver.add(sh); arms.push({ sh, el }); }
const legs = []; for (const z of [-0.095, 0.095]) { const hp = new THREE.Group(); hp.position.set(0, 0.08, z); const th = limb(0.25, 0.07, jeans); hp.add(th); const kn = new THREE.Group(); kn.position.y = -0.39; th.add(kn); kn.add(limb(0.25, 0.06, jeans)); const sh = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.1, 0.13, 3, 0.04), shoeM); sh.position.set(0.05, -0.37, 0); kn.add(sh); driver.add(hp); legs.push({ hp, kn }); }
scene.add(driver);
const FACES = { calm: [1, 1, 0, 0, [0.45, 1.0, 1.4]], scared: [1.35, 0.7, 0.5, 0.03, [0.6, 2.3, 1.9]], strain: [0.8, 1.1, -0.45, -0.01, [0.6, 0.9, 2.0]], hold: [1.15, 0.9, 0.25, 0.01, [0.4, 0.5, 0.9]], gasp: [1.25, 0.8, 0.45, 0.02, [0.6, 2.0, 1.8]] };
function face(name, t) { const f = FACES[name] || FACES.calm; const bl = (Math.floor(t * 2.3) % 7 === 0 && (t * 2.3) % 1 < 0.1) ? 0.1 : 1;
  eyes.forEach(e => { e.scale.set(1, f[0] * bl, 1); e.getObjectByName('pupil').scale.set(0.5, f[1], f[1]); });
  brows.forEach((b, i) => { b.rotation.x = (i ? 1 : -1) * f[2]; b.position.y = 0.082 + f[3]; });
  head.getObjectByName('mouth').scale.set(...f[4]); }
function pose(name, t) {
  const [L_, R_] = arms; head.rotation.set(0, 0, 0); driver.rotation.set(0, 0, 0); let fc = 'calm';
  const sitLegs = () => legs.forEach(l => { l.hp.rotation.set(0, 0, -1.5); l.kn.rotation.set(0, 0, 1.4); });
  if (name === 'sit') { L_.sh.rotation.set(0, 0, -1.1); L_.el.rotation.set(0, 0, 0.9); R_.sh.rotation.set(0, 0, -1.1); R_.el.rotation.set(0, 0, 0.9); sitLegs(); fc = 'scared'; }
  if (name === 'panic') { const w = Math.sin(t * 14); L_.sh.rotation.set(-0.6 + w * 0.5, 0, -2.4 + w * 0.4); L_.el.rotation.set(0, 0, 0.6); R_.sh.rotation.set(0.6 - w * 0.5, 0, -2.4 - w * 0.4); R_.el.rotation.set(0, 0, 0.6); head.rotation.set(Math.sin(t * 9) * 0.25, Math.sin(t * 6) * 0.4, 0.15); sitLegs(); fc = 'scared'; }
  if (name === 'push') { L_.sh.rotation.set(-1.3, 0, -1.2); L_.el.rotation.set(0, 0, 0.2 + 0.2 * Math.sin(t * 20)); R_.sh.rotation.set(-1.1, 0, -1.4); R_.el.rotation.set(0, 0, 0.3); head.rotation.set(-0.5, -0.4, 0); sitLegs(); fc = 'strain'; }
  if (name === 'swim') { driver.rotation.set(0, 0, -1.25); const w = t * 6; L_.sh.rotation.set(0, 0, -Math.PI + Math.sin(w) * 1.4); L_.el.rotation.set(0, 0, 0.3); R_.sh.rotation.set(0, 0, -Math.PI + Math.sin(w + Math.PI) * 1.4); R_.el.rotation.set(0, 0, 0.3); legs.forEach((l, i) => { l.hp.rotation.set(0, 0, Math.sin(t * 10 + i * Math.PI) * 0.5); l.kn.rotation.set(0, 0, 0.3 + 0.3 * Math.sin(t * 10 + i * Math.PI + 1)); }); fc = 'hold'; }
  if (name === 'tread') { const w = t * 5; L_.sh.rotation.set(Math.sin(w) * 0.6, 0, -1.4); L_.el.rotation.set(0, 0, 0.4); R_.sh.rotation.set(-Math.sin(w) * 0.6, 0, -1.4); R_.el.rotation.set(0, 0, 0.4); legs.forEach((l, i) => { l.hp.rotation.set(0, 0, Math.sin(t * 6 + i * 3) * 0.6); l.kn.rotation.set(0, 0, 0.5); }); head.rotation.set(0, Math.sin(t * 0.8) * 0.5, -0.25); fc = 'gasp'; }
  face(fc, t);
}
function seatDriver(p = 'sit', t = 0) { driver.visible = true; driver.scale.setScalar(0.82); driver.position.copy(L(V(-0.33, 0.62, -0.4))); driver.rotation.set(0, 0, 0); pose(p, t); driver.quaternion.premultiply(car.quaternion); }

// mains en vue subjective (attachées à la caméra)
scene.add(camera);
const hands = new THREE.Group(); camera.add(hands);
const HL = new THREE.Group(), HR = new THREE.Group(); hands.add(HL, HR);
for (const h of [HL, HR]) { const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 12), jacket); sl.rotation.x = Math.PI / 2; sl.position.z = 0.17; h.add(sl); const fist = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), skin); fist.scale.set(1, 0.85, 1.25); h.add(fist); }
function handsSet(mode, k, t) {
  hands.visible = !!mode; if (!mode) return;
  HL.position.set(-0.2, -0.24, -0.38); HR.position.set(0.2, -0.24, -0.38); HL.rotation.set(0.3, 0.3, 0); HR.rotation.set(0.3, -0.3, 0);
  if (mode === 'brace') { HL.position.y += Math.sin(t * 30) * 0.01; HR.position.y += Math.sin(t * 31) * 0.01; }
  if (mode === 'push') { const s = 0.05 * Math.max(0, Math.sin(t * 9)); HL.position.set(-0.17, -0.1, -0.42 - s); HR.position.set(0.05, -0.13, -0.45 - s); HL.rotation.set(0.1, 0.2, 0.4); HR.rotation.set(0.1, 0.1, 0.3); }
  if (mode === 'punch') { const h = Math.exp(-k * 8); HR.position.set(0.06, -0.06, lerp(-0.32, -0.62, Math.sin(clamp(k / 0.18) * Math.PI) * 1)); HR.rotation.set(0.05, 0, 0); HL.position.set(-0.22, -0.28, -0.35); }
  if (mode === 'down') { HR.position.set(0.0, -0.32, -0.3); HR.rotation.set(1.0, 0, 0); HL.position.set(-0.22, -0.3, -0.33); }
  if (mode === 'button') { HL.position.set(-0.24, -0.2, -0.36); HL.rotation.set(0.6, 0.6, 0.3); HR.position.set(0.16, -0.3, -0.33); }
}

// badges + zoom punch
const BADGES = [[P(1), P(3), 'a', '[!] 60 SECONDS TO GET OUT'], [P(10), P(12), 'r', "[!] DON'T CALL. ACT."], [P(14), P(16), 'r', '[!] DOOR JAMMED'],
  [P(20), P(22), 'r', "[!] WINDSHIELD WON'T BREAK"], [P(22) + 0.15, P(24), 'g', '[✓] SEATBELT OFF'], [P(23) + 0.6, P(24), 'g', '[✓] WINDOW DOWN'],
  [P(25), P(27), 'r', '[!] WATER AT THE GLASS'], [P(27) + 0.8, P(29), 'g', '[✓] OUT']];
const W32 = WORDS.filter(w => w.p === 32);
function badges(t) {
  const on = BADGES.filter(b => t >= b[0] && t < b[1]).map(b => ({ c: b[2], s: b[3], k: t - b[0] }));
  if (t >= P(32)) W32.forEach((w, i) => { if (t >= w.start) on.push({ c: 'g', s: ['[✓] SEATBELT', '[✓] WINDOW', '[✓] OUT'][i] || '', k: t - w.start }); });
  $('badges').innerHTML = on.map(b => `<div class="bd ${b.c}" style="transform:scale(${lerp(1.35, 1, clamp(b.k / 0.12))});opacity:${clamp(b.k / 0.06)}">${b.s}</div>`).join('');
}
const PUNCH = [P(4), P(10), P(14), P(20), P(26) + 1.2, P(27), P(30)];
function punchK(t) { let k = 1; for (const p of PUNCH) { const d = t - p; if (d >= 0 && d < 0.5) k *= 1 - 0.2 * Math.exp(-d * 9); } return k; }
// découpage en plans courts : liste [début, fonction(q, dur)]
function shots(t, list) { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const st = list[i][0], en = i + 1 < list.length ? list[i + 1][0] : st + 2; list[i][1](t - st, en - st); return i; }
const POV = (t, look, fov = 66, amp = 0.012) => cam(L(EYE), L(look), fov, amp, t);
const winCam = (t, q, d) => cam(L(V(lerp(3.7, 2.7, q / d), lerp(1.5, 1.32, q / d), -0.4 + Math.sin(t * 0.9) * 0.15)), L(V(-0.33, 1.2, -0.4)), 38, 0.02, t);   // visage, à travers le pare-brise
const subSide = (t, q, d, dz = -7.5) => cam(V(lerp(-1.0, 1.2, q / d), car.position.y + 0.7, dz), V(0, car.position.y + 0.6, 0), 52, 0.04, t);
const droneCam = (t, q, d, h = 7.5) => { camera.up.set(0, 0, -1); cam(V(Math.sin(q * 0.3) * 1.2, h - q * 0.5, 0.6), V(0, car.position.y, 0), 46, 0.03, t); };
const profCam = (t, q, d) => cam(L(V(lerp(0.3, -0.1, q / d), 1.22, -3.1)), L(V(-0.3, 1.2, -0.4)), 34, 0.02, t);   // profil, côté conducteur  // vu de dehors, par la vitre conducteur

toonify(scene, { outline: 0.0095, skip: m => m.material === headLampM || m.material === tailM || m === sky || m === foam || m.geometry.type === 'SphereGeometry' && m.material.isMeshBasicMaterial });

const q2_ = t => clamp((t - P(28)) / 1.4);
function renderAt(t) {
  camera.up.set(0, 1, 0);
  const g = grade.uniforms; g.uT.value = t; g.uCA.value = 0.0016; g.uBarrel.value = 0.04; g.uFlick.value = 0.025; g.uBlur.value = 0; g.uGlitch.value = 0; g.uSat.value = 1.05; g.uDark.value = 0; g.uLift.value = 0;
  let o = { cam: 'CAM EXT', clock: null }, black = 0, flash = 0, red = 0, shake = 0, showEnd = 0, hideCap = false, hm = null, hk = 0;
  setHeadlights(1); airbag.visible = false; phone.visible = false; crackM.opacity = 0; pourM.opacity = 0; belt.visible = true; sideWin.position.y = 1.18; cabin.visible = true; cabinLight.intensity = 0.5; driver.visible = false;
  setBubbles(t, V(0, -999, 0), 0);
  const c = clockAt(t);
  const hook = (tt) => {                                                   // la plongée (réutilisée pour la boucle)
    const hit = 0.55;
    if (tt < hit) { const q = tt / hit; car.position.set(lerp(-6, -1.2, q), lerp(2.2, 0.1, q * q), 0); car.rotation.set(0, 0, lerp(-0.25, -0.45, q)); }
    else { const q = tt - hit; car.position.set(-1.2 + Math.min(q, 1) * 0.8, lerp(0.1, -0.62, clamp(q / 0.9)) + Math.sin(q * 4) * 0.12 * Math.exp(-q), 0); car.rotation.set(0, 0, lerp(-0.45, -0.05, clamp(q / 1.2))); setBubbles(t, V(0.8, 0, 0), 0, q); shake = 0.3 * Math.exp(-q * 3); flash = q < 0.06 ? 0.3 : 0; }
    inWater.position.set(-0.1, 0.25, 0); seatDriver('panic', tt);
    shots(tt, [[0, (q) => cam(L(V(1.0, 1.9, 3.2)), L(V(0.5, 0.6, 0)), 48, 0.05, tt)],                                   // suit la voiture en l'air
      [0.55, (q) => cam(V(4.5, 0.35, 6.5), V(-0.5, 0.3, 0), 56, 0.05, tt)],                                                 // impact, ras de l'eau
      [1.6, (q, d) => { camera.up.set(0, 0, -1); cam(V(0.2, lerp(9, 7, q / d), 0.4), V(0, 0, 0), 50, 0.04, tt); }],        // drone au-dessus
      [2.6, (q, d) => cam(V(lerp(3.5, 2.5, q / d), -3.2, 6.5), V(0.3, -0.4, 0), 54, 0.04, tt)]]);                           // dessous : la silhouette
  };
  if (t < P(1)) { o.cam = 'CAM SHORE'; hook(t); g.uSat.value = 1.05; }
  else if (t < P(3)) {                                                     // 60 secondes / voici ce qui se passe
    placeCar(0, t); seatDriver('panic', t); o.clock = 0; o.water = 27;
    shots(t, [[P(1), (q, d) => { o.cam = 'CAM EXT'; winCam(t, q, d); }],
      [P(2), (q, d) => { o.cam = 'CAM SUB'; cam(V(lerp(3.2, 1.4, q / d), lerp(-1.6, -1.2, q / d), lerp(2.6, 2.0, q / d)), L(V(0.6, 0.5, -0.5)), 50, 0.03, t); setBubbles(t, L(V(0, 0.4, 0)), 0.15); }],
      [P(2) + 1.1, (q, d) => { o.cam = 'CAM SUB'; cam(L(V(-1.8, -0.4, -2.4)), L(V(0.4, 0.6, 0)), 44, 0.03, t); }]]);
  } else if (t < P(7)) {                                                   // IMPACT
    const s = placeCar(c, t); o.clock = c; o.pwr = true; o.temp = 4.0; o.water = (s.wl - 0.35) * 100; const k = t - P(4);
    if (t >= P(4)) { shake = 0.09 * Math.exp(-k * 2.5); g.uGlitch.value = clamp(1 - k / 0.4); flash = k < 0.07 ? 0.5 : 0; }
    airbag.visible = t >= P(4) && t < P(6) + 0.6; const inflate = clamp(k / 0.07), deflate = seg(t, P(5) + 0.3, P(6));
    airbag.scale.set(lerp(0.01, 0.26, inflate) * lerp(1, 0.55, deflate), lerp(0.01, 0.3, inflate) * lerp(1, 0.4, deflate), lerp(0.01, 0.3, inflate) * lerp(1, 0.8, deflate)); airbag.position.y = lerp(1.0, 0.9, deflate);
    shots(t, [[P(3), () => { o.cam = 'CAM CABIN'; POV(t, V(3, 0.95, -0.4), 70); hm = 'brace'; }],
      [P(4), () => { o.cam = 'CAM CABIN'; POV(t, V(3, lerp(0.7, 0.95, clamp(k / 0.6)), -0.4), 70); }],
      [P(5) + 0.4, (q, d) => { o.cam = 'CAM REAR'; seatDriver('panic', t); winCam(t, q, d); }],   // visage
      [P(6), (q, d) => { o.cam = 'CAM EXT'; cam(L(V(lerp(6.4, 5.6, q / d), 1.5, 3.4)), L(V(0.6, 0.7, 0)), 46, 0.03, t); }]]);                  // le capot sous l'eau
  } else if (t < P(9)) {                                                   // FLOATING
    const s = placeCar(c, t); seatDriver('panic', t); o.clock = c; o.pwr = true; o.water = (s.wl - 0.35) * 100; o.cabin = 0;
    shots(t, [[P(7), (q, d) => { o.cam = 'CAM EXT'; const a = lerp(0.5, 0.9, q / d); cam(V(Math.cos(a) * 6.5, 0.35, Math.sin(a) * 6.5), V(0, 0.2, 0), 46, 0.05, t); }],
      [P(8), (q, d) => { o.cam = 'CAM DRONE'; camera.up.set(0, 0, -1); const a = q * 0.15; cam(V(Math.sin(a) * 1.5, lerp(8, 6, q / d), Math.cos(a) * 1.5), V(0, 0, 0), 46, 0.03, t); }],
      [P(8) + 1.25, (q, d) => { o.cam = 'CAM EXT'; winCam(t, q, d); }]]);
  } else if (t < P(12)) {                                                  // le téléphone
    const s = placeCar(c, t); o.clock = c; o.pwr = true; o.water = (s.wl - 0.35) * 100;
    phone.visible = true; const drop = seg(t, P(10), P(10) + 0.6);
    phone.position.set(lerp(-0.02, 0.1, drop), lerp(1.04, 0.55, ease(drop)), lerp(-0.28, -0.2, drop)); phone.rotation.set(-0.2 + drop * 1.4, -Math.PI / 2 + 0.25, drop * 0.8);
    if (t >= P(10) && t < P(10) + 0.5) { red = 0.6 * (1 - (t - P(10)) / 0.5); g.uGlitch.value = 0.8 * (1 - (t - P(10)) / 0.5); shake = 0.02; }
    shots(t, [[P(9), () => { o.cam = 'CAM CABIN'; POV(t, V(0.6, 0.75, -0.32), 62, 0.01); }],
      [P(9) + 1.2, (q, d) => { o.cam = 'CAM REAR'; seatDriver('sit', t); profCam(t, q, d); phone.visible = true; }],
      [P(10), () => { o.cam = 'CAM CABIN'; POV(t, V(0.6, 0.75, -0.32), 62, 0.02); }],
      [P(11), (q, d) => { o.cam = 'CAM EXT'; cam(L(V(0.4, 0.45, -1.9)), L(V(0.1, lerp(0.75, 0.95, q / d), -0.85)), 40, 0.02, t); }],     // l'eau monte sur la portière
      [P(11) + 1.1, (q, d) => { o.cam = 'CAM SUB'; seatDriver('panic', t); cam(L(V(lerp(3, 2.4, q / d), -0.5, -2.2)), L(V(0, 0.8, -0.4)), 50, 0.03, t); }]]);
  } else if (t < P(16)) {                                                  // PRESSURE
    const s = placeCar(c, t); o.clock = c; o.pwr = true; o.water = (s.wl - 0.35) * 100; o.cabin = (s.inside - 0.25) * 100; o.door = t >= P(14);
    shots(t, [[P(12), () => { o.cam = 'CAM EXT'; seatDriver('push', t); profCam(t, 0.3, 1); }],
      [P(13), () => { o.cam = 'CAM CABIN'; cam(L(EYE.clone().add(V(0, 0, -0.08))), L(V(0.1, 1.0, -3)), 66, 0.025, t); hm = 'push'; shake = 0.012 * (Math.sin(t * 25) > 0 ? 1 : 0); }],
      [P(14), (q, d) => { o.cam = 'CAM REAR'; seatDriver('push', t); winCam(t, q, d); }],
      [P(15), (q, d) => { o.cam = 'CAM SUB'; subSide(t, q, d); }],
      [P(15) + 1.0, (q, d) => { o.cam = 'CAM SUB'; droneCam(t, q, d, 7); }]]);
  } else if (t < P(22)) {                                                  // FLOODING
    const s = placeCar(c, t); o.clock = c; o.pwr = true; o.water = (s.wl - 0.35) * 100; o.cabin = (s.inside - 0.25) * 100;
    shots(t, [[P(16), () => { o.cam = 'CAM CABIN'; POV(t, V(0.4, 0.3, -0.1), 66, 0.015); }],
      [P(17), (q, d) => { o.cam = 'CAM FLOOR'; cam(L(V(lerp(0.2, -0.2, q / d), s.inside + 0.55, 1.1)), L(V(-0.33, s.inside + 0.5, -0.4)), 52, 0.02, t); seatDriver('panic', t); }],   // ras de l'eau dans l'habitacle
      [P(18), (q, d) => { o.cam = 'CAM SUB'; const a = lerp(0.3, 0.8, q / d); cam(V(Math.cos(a) * 5, -2.0, Math.sin(a) * 5), V(0.8, -1.2, 0), 50, 0.04, t); setBubbles(t, L(V(1.5, 0.9, 0)), 0.45); }],
      [P(19), () => { o.cam = 'CAM CABIN'; POV(t, V(3, 1.15, -0.1), 64); }],
      [P(20), () => { o.cam = 'CAM CABIN'; POV(t, V(3, 1.15, -0.1), 64); const k = t - P(20); crackM.opacity = clamp(k / 0.05); shake = 0.05 * Math.exp(-k * 6); flash = k < 0.05 ? 0.2 : 0; hm = 'punch'; hk = k; }],
      [P(21), (q, d) => { o.cam = 'CAM EXT'; crackM.opacity = 1; seatDriver('panic', t); winCam(t, q, d); }]]);
  } else if (t < P(24)) {                                                  // ceinture + fenêtre
    const s = placeCar(c, t); o.clock = c; o.pwr = true; o.water = (s.wl - 0.35) * 100; o.cabin = (s.inside - 0.25) * 100; crackM.opacity = 1;
    shots(t, [[P(22), () => { o.cam = 'CAM CABIN'; const k = seg(t, P(22), P(22) + 0.4); belt.position.set(lerp(-0.25, -0.5, k), lerp(1.0, 1.35, k), -0.52); belt.rotation.set(0.75, 0, 0); belt.visible = k < 1; POV(t, V(-0.1, 0.65, -0.15), 66, 0.02); hm = 'down'; }],
      [P(23), (q, d) => { o.cam = 'CAM CABIN'; belt.visible = false; sideWin.position.y = lerp(1.18, 0.8, ease(seg(t, P(23), PE(23)))); cam(L(EYE.clone().add(V(0, 0, 0.05))), L(V(0.15, 0.95, -3)), 66, 0.015, t); hm = 'button'; }],
      [P(23) + 1.4, (q, d) => { o.cam = 'CAM EXT'; belt.visible = false; sideWin.position.y = lerp(1.18, 0.8, ease(seg(t, P(23), PE(23)))); seatDriver('push', t); winCam(t, q, d); }]]);
  } else if (t < P(27)) {                                                  // LAST CHANCE
    const s = placeCar(c, t); o.clock = c; o.pwr = t < P(26) + 1.2; o.water = (s.wl - 0.35) * 100; o.cabin = (s.inside - 0.25) * 100; crackM.opacity = 1; belt.visible = false; sideWin.position.y = 0.8;
    pourM.opacity = seg(t, P(25), P(25) + 0.5) * 0.35 * (t < P(26) + 1.5 ? 1 : 0);
    if (t >= P(26) + 1.2) { setHeadlights(clamp(1 - (t - P(26) - 1.2) / 0.5)); cabinLight.intensity = 0; g.uBlur.value = 0.8; }
    shots(t, [[P(24), (q, d) => { o.cam = 'CAM EXT'; seatDriver('panic', t); profCam(t, q, d); }],
      [P(25), () => { o.cam = 'CAM CABIN'; cam(L(EYE.clone().add(V(0, 0, 0.05))), L(V(0.15, 0.95, -3)), 66, 0.025, t); hm = 'brace'; }],
      [P(25) + 0.9, (q, d) => { o.cam = 'CAM SUB'; seatDriver('panic', t); profCam(t, q, d); }],
      [P(26), () => { o.cam = 'CAM CABIN'; cam(L(EYE.clone().add(V(0, 0, 0.05))), L(V(0.15, 0.95, -3)), 66, 0.03, t); hm = 'brace'; }],
      [P(26) + 1.2, (q, d) => { o.cam = 'CAM CABIN'; cam(L(EYE.clone().add(V(0, 0, 0.05))), L(V(0.15, 0.95, -3)), lerp(66, 50, q / d), 0.03, t); }]]);
  } else if (t < P(28)) {                                                  // la sortie et la nage
    placeCar(c, t, 0); o.clock = c; setHeadlights(0.9);
    const q = seg(t, P(27), PE(27) + 0.3);
    driver.visible = true;
    if (q < 0.35) { const k = q / 0.35; driver.position.copy(L(V(lerp(0.0, 0.1, k), lerp(1.0, 1.1, k), lerp(-0.6, -1.4, k)))); pose('swim', t); driver.rotation.y = Math.PI / 2; }
    else { const k = (q - 0.35) / 0.65; driver.position.set(0.3, lerp(car.position.y + 1.2, -0.35, Math.pow(k, 0.8)), -2.0); pose('swim', t); driver.rotation.set(0, 0, 0); driver.rotateZ(-0.2); driver.rotation.x = 0; driver.rotation.z = 0.1; }
    if (q < 0.35) { o.cam = 'CAM SUB'; cam(L(V(0.9, 0.7, -3.0)), L(V(0.0, 1.0, -1.0)), 50, 0.03, t); }
    else { o.cam = 'CAM SUB'; const y = driver.position.y; cam(V(3.2, y - 0.3, 1.4), V(0.3, y + 0.35, -2.0), 52, 0.04, t); }
    setBubbles(t, driver.position.clone().add(V(0, 0.3, 0)), 0.35); g.uBlur.value = 0.3;
  } else if (t < P(29)) {                                                  // la voiture disparaît
    placeCar(c, t, 0); o.clock = c; const q = seg(t, P(28), P(29)); setHeadlights(lerp(0.8, 0.25, q));
    shots(t, [[P(28), () => { o.cam = 'CAM SUB'; subSide(t, q2_(t), 1.4, -9); setBubbles(t, L(V(0, 1, 0)), 0.3); }],
      [P(28) + 1.4, (q2, d) => { o.cam = 'CAM SURFACE'; cam(V(2.4, 0.35, 1.6), V(0.3, -0.15, -2.0), 50, 0.04, t); driver.visible = true; driver.position.set(0.3, -0.55, -2.0); pose('tread', t); }]]);
  } else {                                                                 // survivant, puis carton final, puis boucle
    if (t >= P(32) + 1.0) { o.cam = 'CAM SHORE'; hook(t - (P(32) + 1.0)); }
    else {
      placeCar(Math.min(c, 64), t, 0); o.cam = 'CAM BODY'; o.clock = 58; setHeadlights(0.15);
      driver.visible = true; driver.position.set(0.3, -0.55 + Math.sin(t * 1.4) * 0.04, -2.0); pose('tread', t);
      const k = t - P(29); const a = 0.6 + k * 0.25;
      cam(V(0.3 + Math.cos(a) * 1.6, 0.15 + Math.sin(t * 1.4) * 0.05, -2.0 + Math.sin(a) * 1.6), V(0.3, 0.05, -2.0), 52, 0.05, t);
      if (t >= P(30)) { showEnd = clamp((t - P(30)) / 0.3); hideCap = t < P(32); black = 0.35; }
    }
  }
  if (shake) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; }
  camera.fov *= punchK(t);
  handsSet(hm, hk, t);
  if (o.cam === 'CAM CABIN' || (t >= P(3) && t < P(4))) driver.visible = false;
  env(camera.position.y); rov.position.copy(camera.position); rov.intensity = o.cam === 'CAM CABIN' ? 0.15 : 1.0;
  const lp = [], ld = []; for (const h of heads) { const p = L(V(2.35, 0.72, h.l.position.z)); lp.push(p); ld.push(L(h.tg.position).sub(p).normalize()); }
  snowMat.uniforms.uLP.value = lp; snowMat.uniforms.uLD.value = ld; snowMat.uniforms.uLI.value = headK; snowMat.uniforms.uCam.value.copy(camera.position); snowMat.uniforms.uT.value = t;
  const sp_ = surfGeo.attributes.position; for (let i = 0; i < sp_.count; i++) sp_.setY(i, Math.sin(sp_.getX(i) * 0.4 + t * 1.2) * 0.05 + Math.cos(sp_.getZ(i) * 0.35 + t) * 0.05); sp_.needsUpdate = true; surfGeo.computeVertexNormals();
  camera.updateProjectionMatrix(); composer.render();
  $('red').style.opacity = red; $('black').style.opacity = black; $('flash').style.opacity = flash; $('end').style.opacity = showEnd;
  hudSet(t, o); const ck = chapter(t); captions(t, hideCap); badges(t); if (ck >= 0 && ck < 0.1) $('flash').style.opacity = Math.max(flash, 0.12);
  return true;
}
window.renderAt = renderAt; window.__dbg = { scene, camera, THREE, car };
await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load()));
renderAt(0); window.ready = true;
