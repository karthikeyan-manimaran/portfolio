/* 3D world behind the page: a procedural tilt-rotor quadrotor flies a contour-line valley
   while a LiDAR sweep paints the ground. The camera cuts between shots as sections scroll past.
   Bundled to assets/js/world.js by `npm run build` (esbuild). */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

(function () {
'use strict';
const doc = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 767px)').matches || matchMedia('(pointer: coarse)').matches;
if (new URLSearchParams(location.search).has('flat')) return;

/* ---------- renderer (fall back to the photo background if WebGL is unavailable) ---------- */
const canvas = document.createElement('canvas');
canvas.id = 'world';
canvas.setAttribute('aria-hidden', 'true');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
} catch (e) { return; }
if (!renderer.getContext()) return;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const veil = document.createElement('div');
veil.id = 'world-veil';
veil.setAttribute('aria-hidden', 'true');
document.body.prepend(veil);
document.body.prepend(canvas);
doc.classList.add('world-on');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 1600);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

/* ---------- theme colours come from the CSS variables ---------- */
const css = (n) => {
  const v = getComputedStyle(doc).getPropertyValue(n).trim().split(/\s+/).map(Number);
  return new THREE.Color().setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);
};
const C = {};

/* ---------- terrain height: integer-hash value noise, identical in JS and GLSL ---------- */
function hash(ix, iz) {
  const x = Math.imul(ix | 0, 1597334673) >>> 0, z = Math.imul(iz | 0, 3812015801) >>> 0;
  return (Math.imul((x ^ z) >>> 0, 1597334673) >>> 8) / 16777216;
}
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
const pathX = (z) => 26 * Math.sin(z * 0.011) + 9 * Math.sin(z * 0.029 + 1.3);
function height(x, z) {
  let px = x / 150, pz = z / 150, f = 0, amp = 0.5;
  for (let i = 0; i < 5; i++) {
    f += amp * vnoise(px, pz);
    const nx = 1.6 * px + 1.2 * pz, nz = -1.2 * px + 1.6 * pz;
    px = nx + 3.1; pz = nz + 1.7; amp *= 0.5;
  }
  const r = 1 - Math.abs(2 * vnoise(x / 260 + 7.3, z / 260 - 2.1) - 1);
  let h = f * f * 95 + r * r * 42 - 18;
  const d = Math.abs(x - pathX(z));
  const s = Math.min(Math.max((d - 12) / 85, 0), 1);
  return h * (0.18 + 0.82 * s * s * (3 - 2 * s)) - 4;
}
const GLSL_HEIGHT = /* glsl */`
float hash(vec2 p){
  uvec2 q = uvec2(ivec2(floor(p)));
  uint x = q.x * 1597334673u, z = q.y * 3812015801u;
  return float(((x ^ z) * 1597334673u) >> 8u) / 16777216.0;
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = p - i, u = f*f*(3.0-2.0*f);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return a + (b-a)*u.x + (c-a)*u.y + (a-b-c+d)*u.x*u.y;
}
float pathX(float z){ return 26.0*sin(z*0.011) + 9.0*sin(z*0.029+1.3); }
float height(vec2 w){
  vec2 p = w/150.0; float f = 0.0, amp = 0.5;
  for(int i=0;i<5;i++){ f += amp*vnoise(p); p = mat2(1.6,-1.2,1.2,1.6)*p + vec2(3.1,1.7); amp *= 0.5; }
  float r = 1.0 - abs(2.0*vnoise(w/260.0 + vec2(7.3,-2.1)) - 1.0);
  float h = f*f*95.0 + r*r*42.0 - 18.0;
  float s = smoothstep(0.0, 1.0, clamp((abs(w.x - pathX(w.y)) - 12.0)/85.0, 0.0, 1.0));
  return h*(0.18 + 0.82*s) - 4.0;
}`;

/* ---------- terrain: one grid that follows the drone, snapped to its cell size ---------- */
const SIZE = mobile ? 900 : 1300, SEG = mobile ? 150 : 260, CELL = SIZE / SEG;
const grid = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2);
const U = {
  uTime: { value: 0 }, uDrone: { value: new THREE.Vector3() }, uScan: { value: 0 }, uScanMax: { value: 120 },
  uGround: { value: new THREE.Color() }, uLine: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() },
  uFog: { value: new THREE.Color() }, uFogNear: { value: 120 }, uFogFar: { value: 620 }, uLight: { value: 0 },
  uPx: { value: 1 },
};
const terrainMat = new THREE.ShaderMaterial({
  uniforms: U,
  vertexShader: GLSL_HEIGHT + /* glsl */`
    varying vec3 vW; varying float vD;
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      w.y = height(w.xz);
      vW = w.xyz;
      vec4 mv = viewMatrix * w; vD = -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 uDrone, uGround, uLine, uAccent, uFog; uniform float uScan, uScanMax, uFogNear, uFogFar, uLight, uTime;
    varying vec3 vW; varying float vD;
    float iso(float v, float s, float w){ float x = v/s; float d = abs(fract(x-0.5)-0.5)/max(fwidth(x),1e-4); return 1.0-min(d/w,1.0); }
    void main(){
      vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
      float lam = clamp(dot(n, normalize(vec3(-0.4,0.8,0.35))), 0.0, 1.0);
      float slope = 1.0 - clamp(n.y, 0.0, 1.0);
      vec3 col = uGround * (0.78 + 0.32*lam) + uLine*0.05*slope;
      float minor = iso(vW.y, 2.6, 1.0), major = iso(vW.y, 13.0, 1.4);
      float g = max(iso(vW.x, 40.0, 0.8), iso(vW.z, 40.0, 0.8));
      col = mix(col, uLine, minor*0.20 + major*0.46 + g*0.06);
      /* LiDAR sweep around the drone */
      float d = length(vW.xz - uDrone.xz);
      float ring = exp(-pow((d - uScan)/(0.9 + fwidth(d)*1.6), 2.0));
      float inside = step(d, uScan) * (1.0 - smoothstep(uScanMax*0.55, uScanMax, d));
      vec2 q = fract(vW.xz/2.6) - 0.5;
      float dots = (1.0 - smoothstep(0.05, 0.09, length(q))) * (1.0 - smoothstep(0.4, 1.0, fwidth(vW.x)/2.6));
      float trail = 1.0 - smoothstep(0.0, 34.0, uScan - d);
      col = mix(col, uAccent, ring*0.7 + inside*(0.10*major + 0.12*minor + 0.10*dots + 0.10*trail*minor));
      /* soft shadow under the drone */
      col *= 1.0 - (0.55 - 0.25*uLight) * exp(-pow(length(vW.xz - uDrone.xz)/3.2, 2.0));
      float fog = smoothstep(uFogNear, uFogFar, vD);
      gl_FragColor = vec4(mix(col, uFog, fog), 1.0);
      #include <colorspace_fragment>
    }`,
});
const terrain = new THREE.Mesh(grid, terrainMat);
terrain.frustumCulled = false;
scene.add(terrain);

/* LiDAR returns: the same grid as points, only drawn inside the sweep */
const pointsMat = new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false,
  vertexShader: GLSL_HEIGHT + /* glsl */`
    uniform vec3 uDrone; uniform float uScan, uScanMax, uPx; varying float vA;
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      w.y = height(w.xz) + 0.35;
      float d = length(w.xz - uDrone.xz);
      vA = step(d, uScan) * (1.0 - smoothstep(uScanMax*0.35, uScanMax, d));
      vec4 mv = viewMatrix * w;
      gl_PointSize = clamp(uPx * 60.0 / -mv.z, 1.0, 4.0*uPx);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 uAccent; varying float vA;
    void main(){ if(vA < 0.01) discard; vec2 c = gl_PointCoord - 0.5; if(dot(c,c) > 0.25) discard;
      gl_FragColor = vec4(uAccent, vA*0.9);
      #include <colorspace_fragment>
    }`,
});
const cloud = new THREE.Points(grid, pointsMat);
cloud.frustumCulled = false;
scene.add(cloud);

/* floating dust for depth */
const DUST = mobile ? 260 : 700, dustPos = new Float32Array(DUST * 3);
for (let i = 0; i < DUST * 3; i++) dustPos[i] = Math.random();
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.ShaderMaterial({
  uniforms: { uCam: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color() }, uPx: U.uPx, uTime: U.uTime },
  transparent: true, depthWrite: false,
  vertexShader: /* glsl */`
    uniform vec3 uCam; uniform float uPx, uTime; varying float vA;
    void main(){
      vec3 box = vec3(160.0, 70.0, 160.0);
      vec3 p = position*box + vec3(0.0, uTime*0.6, 0.0);
      p = mod(p - uCam + box*0.5, box) - box*0.5 + uCam;
      vec4 mv = viewMatrix * vec4(p, 1.0);
      vA = smoothstep(80.0, 10.0, -mv.z);
      gl_PointSize = clamp(uPx*40.0 / -mv.z, 1.0, 3.0*uPx);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 uCol; varying float vA;
    void main(){ vec2 c = gl_PointCoord - 0.5; if(dot(c,c) > 0.25) discard; gl_FragColor = vec4(uCol, vA*0.35);
      #include <colorspace_fragment>
    }`,
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.frustumCulled = false;
scene.add(dust);

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1.1);
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
const rim = new THREE.PointLight(0xff3b36, 0, 14, 2);
scene.add(hemi, sun, sun.target, rim);

/* ---------- the drone: capstone-style tilt-rotor quad, built from primitives ---------- */
const M = {
  carbon: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.45, metalness: 0.35 }),
  plate: new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.32, metalness: 0.5 }),
  accent: new THREE.MeshStandardMaterial({ color: 0xd41514, roughness: 0.35, metalness: 0.2 }),
  white: new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.4, metalness: 0.05 }),
  servo: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.6, metalness: 0.1 }),
  silver: new THREE.MeshStandardMaterial({ color: 0xcdcbca, roughness: 0.22, metalness: 0.95 }),
  prop: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.1, transparent: true, opacity: 0.92 }),
  blur: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }),
  ledR: new THREE.MeshBasicMaterial({ color: 0xff2a26 }),
  ledW: new THREE.MeshBasicMaterial({ color: 0xffffff }),
};
const box = (w, h, d, m, r = 0.04) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m);
const cyl = (rt, rb, h, m, s = 20) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m);

const drone = new THREE.Group();          // world position + yaw
const body = new THREE.Group();           // pitch / roll
drone.add(body);
body.add(box(1.25, 0.12, 1.25, M.carbon, 0.05));                         // bottom plate
const top = box(1.05, 0.08, 1.15, M.plate, 0.04); top.position.y = 0.36; body.add(top);
const fc = box(0.48, 0.16, 0.52, M.carbon); fc.position.y = 0.2; body.add(fc);  // Pixhawk stack
const pi = box(0.62, 0.1, 0.44, M.accent, 0.03); pi.position.set(0, 0.47, 0.12); body.add(pi); // Pi 5 case
for (const [x, z] of [[-0.42, -0.45], [0.42, -0.45], [-0.42, 0.45], [0.42, 0.45]]) {
  const s = cyl(0.025, 0.025, 0.32, M.silver, 8); s.position.set(x, 0.2, z); body.add(s);
}
const mast = cyl(0.025, 0.025, 0.55, M.silver, 8); mast.position.set(0, 0.7, 0.35); body.add(mast);
const gps = cyl(0.2, 0.2, 0.08, M.white, 28); gps.position.set(0, 0.99, 0.35); body.add(gps);
const bat = box(0.42, 0.26, 0.95, M.servo); bat.position.y = -0.2; body.add(bat);
const cam = box(0.3, 0.22, 0.18, M.plate); cam.position.set(0, -0.02, -0.7); body.add(cam);
const lens = cyl(0.07, 0.07, 0.06, M.silver, 18); lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.02, -0.8); body.add(lens);
// landing gear
for (const sx of [-1, 1]) {
  const leg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(sx * 0.35, -0.05, 0), new THREE.Vector3(sx * 0.6, -0.45, 0), new THREE.Vector3(sx * 0.72, -0.85, 0)]), 16, 0.035, 8), M.carbon);
  body.add(leg);
  const skid = cyl(0.035, 0.035, 1.3, M.carbon, 10); skid.rotation.x = Math.PI / 2; skid.position.set(sx * 0.72, -0.86, 0); body.add(skid);
}
// arms + pan-tilt motor mounts
const mounts = [], props = [];
const ARM = 1.75;
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], k) => {
  const ang = Math.atan2(sx, sz);
  const arm = box(0.14, 0.11, ARM, sz < 0 ? M.accent : M.carbon, 0.03);
  arm.rotation.y = ang; arm.position.set(sx * ARM * 0.35, 0.05, sz * ARM * 0.35); body.add(arm);
  const tip = new THREE.Vector3(sx, 0, sz).normalize().multiplyScalar(ARM * 0.72 + 0.45);
  const yaw = new THREE.Group(); yaw.position.set(tip.x, 0.12, tip.z); yaw.rotation.y = ang; body.add(yaw);
  const servoA = box(0.22, 0.22, 0.4, M.servo, 0.03); servoA.position.y = 0.0; yaw.add(servoA);
  const tilt = new THREE.Group(); tilt.position.y = 0.22; yaw.add(tilt);
  // white U-bracket
  const base = box(0.5, 0.05, 0.12, M.white, 0.02); tilt.add(base);
  for (const bx of [-0.24, 0.24]) { const w = box(0.05, 0.3, 0.12, M.white, 0.02); w.position.set(bx, 0.15, 0); tilt.add(w); }
  const servoB = box(0.36, 0.17, 0.17, M.servo, 0.03); servoB.position.y = 0.17; tilt.add(servoB);
  const motor = cyl(0.17, 0.19, 0.2, M.silver, 24); motor.position.y = 0.37; tilt.add(motor);
  const cap = cyl(0.06, 0.1, 0.08, M.accent, 16); cap.position.y = 0.51; tilt.add(cap);
  const prop = new THREE.Group(); prop.position.y = 0.53; tilt.add(prop);
  for (const r of [0, Math.PI]) {
    const blade = box(0.95, 0.02, 0.13, M.prop, 0.01); blade.position.x = Math.cos(r) * 0.48; blade.rotation.x = r ? -0.18 : 0.18; prop.add(blade);
  }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), M.blur); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.53; tilt.add(disc);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), sz < 0 ? M.ledR : M.ledW); led.position.set(0, -0.14, 0.2 * -sz); yaw.add(led);
  mounts.push({ yaw, tilt, rest: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang) });
  props.push({ prop, dir: k === 0 || k === 3 ? 1 : -1 });
});
drone.scale.setScalar(1.15);
scene.add(drone);

/* ---------- camera shots, keyed by each section's data-bg ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = {
  none:        { pos: V(0, 7, -9),    look: V(0, -9, -80), fov: 56, veil: 0.18, shift: 0,    scan: 1, name: 'Terrain flythrough' },
  about:       { pos: V(-17, 7, -16), look: V(0, -2.2, 0), fov: 40, veil: 0.6, shift: 0.24, scan: 0.8, name: 'Inspection orbit' },
  capstone:    { orbit: 17, oh: 4.6, look: V(0, -3, 0), fov: 38, veil: 0.6, shift: 0.24, scan: 0.6, demo: 1, name: 'Tilt-mount demo' },
  terrain:     { pos: V(0.01, 78, 14), look: V(0, 0, -10), fov: 48, veil: 0.5, shift: 0.18, scan: 1.6, name: 'Survey · top-down' },
  demos:       { pos: V(0, 3.8, 14),  look: V(0, 1, -14),  fov: 52, veil: 0.6, shift: 0,    scan: 1, name: 'Chase cam' },
  projects:    { pos: V(34, 32, 36),  look: V(0, -2, -24), fov: 46, veil: 0.66, shift: 0,   scan: 1.3, name: 'Wide survey' },
  recognition: { pos: V(19, 3, -9),  look: V(0, -3.2, 0), fov: 38, veil: 0.64, shift: 0.38, scan: 0.8, name: 'Low pass' },
  contact:     { pos: V(2, 1.6, -15), look: V(0, -3.4, 0), fov: 38, veil: 0.42, shift: -0.26, scan: 1, name: 'Hover · return' },
};
const sections = [...document.querySelectorAll('[data-bg]')];
const shotFor = (el) => SHOTS[el.dataset.bg] || SHOTS.projects;
let spans = [];
const measure = () => { spans = sections.map((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; }); };
new ResizeObserver(() => { measure(); }).observe(document.body);

/* ---------- state ---------- */
const st = {
  t: 0, z: 0, alt: 20, prevX: pathX(0), yaw: 0, bank: 0,
  pos: V(-9, 3, -8), look: V(0, 0, 0), fov: 50, veil: 0.3, shift: 0, scan: 1, demo: 0,
  mx: 0, my: 0, cmx: 0, cmy: 0, name: '',
};
const SPEED = 9;
const DTMAX = location.search.includes("debug3d") ? 0.4 : 0.05;
const tmpQ = new THREE.Quaternion(), headQ = new THREE.Quaternion(), invQ = new THREE.Quaternion();
const up = V(0, 1, 0);

function blendShot(time) {
  const vh = innerHeight, sc = scrollY + vh * 0.5, W = vh * 0.5;
  if (!spans.length) measure();
  let i = 0;
  for (let k = 0; k < spans.length; k++) if (spans[k].top <= sc) i = k;
  const a = shotFor(sections[i]);
  let b = a, t = 0;
  const { top, bottom } = spans[i];
  if (i < sections.length - 1 && sc > bottom - W) { b = shotFor(sections[i + 1]); t = (sc - (bottom - W)) / (2 * W); }
  else if (i > 0 && sc < top + W) { b = shotFor(sections[i - 1]); t = ((top + W) - sc) / (2 * W); }
  t = Math.min(Math.max(t, 0), 1); t = t * t * (3 - 2 * t);
  const pa = shotPos(a, time), pb = shotPos(b, time);
  if (mobile) { if (a !== SHOTS.none) pa.multiplyScalar(1.8); if (b !== SHOTS.none) pb.multiplyScalar(1.8); }
  const lerp = (x, y) => x + (y - x) * t;
  return {
    pos: pa.lerp(pb, t), look: a.look.clone().lerp(b.look, t), fov: lerp(a.fov, b.fov), veil: Math.min(lerp(a.veil, b.veil) + (mobile ? 0.12 : 0), 0.8),
    shift: lerp(a.shift, b.shift), scan: lerp(a.scan, b.scan), demo: lerp(a.demo || 0, b.demo || 0), name: t < 0.5 ? a.name : b.name,
  };
}
function shotPos(s, time) {
  if (s.orbit) { const a = time * 0.16 + 2.2; return V(Math.sin(a) * s.orbit, s.oh, Math.cos(a) * s.orbit); }
  return s.pos.clone();
}
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

/* ---------- theme ---------- */
function applyTheme() {
  const light = doc.dataset.theme === 'light';
  C.void = css('--void'); C.fg = css('--fg'); C.ice = css('--ice'); C.cta = css('--cta');
  U.uGround.value.copy(C.void).lerp(C.fg, light ? 0.02 : 0.035);
  U.uFog.value.copy(C.void).lerp(C.fg, light ? 0.012 : 0.022);
  renderer.setClearColor(U.uFog.value, 1);
  U.uLine.value.copy(C.fg).lerp(C.void, light ? 0.22 : 0.45);
  U.uAccent.value.copy(C.ice);
  U.uLight.value = light ? 1 : 0;
  dustMat.uniforms.uCol.value.copy(light ? C.fg : C.fg);
  hemi.intensity = light ? 1.6 : 1.1;
  hemi.groundColor.set(light ? 0x9a9896 : 0x1a1a1a);
  sun.intensity = light ? 2.6 : 2.2;
  M.blur.color.set(light ? 0x111111 : 0xffffff);
  M.blur.opacity = light ? 0.07 : 0.06;
  rim.color.copy(C.ice);
  rim.intensity = light ? 0 : 6;
  draw();
}
new MutationObserver(applyTheme).observe(doc, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- HUD ---------- */
const hud = document.createElement('div');
hud.id = 'hud';
hud.setAttribute('aria-hidden', 'true');
hud.innerHTML = '<span class="hud-dot"></span><b data-k="name"></b><span data-k="alt"></span><span data-k="spd"></span><span data-k="hdg"></span><span data-k="pts"></span>';
document.body.appendChild(hud);
const hk = {}; hud.querySelectorAll('[data-k]').forEach((e) => (hk[e.dataset.k] = e));
const foot = document.querySelector('footer');
if (foot) new IntersectionObserver(([e]) => hud.classList.toggle('off', e.isIntersecting)).observe(foot);
let hudT = 0, pts = 0;

/* ---------- size ---------- */
let W = 0, H = 0;
function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  U.uPx.value = renderer.getPixelRatio();
  draw();
}
addEventListener('resize', resize);
if (!mobile && !reduce) addEventListener('pointermove', (e) => { st.mx = e.clientX / innerWidth - 0.5; st.my = e.clientY / innerHeight - 0.5; }, { passive: true });

/* ---------- frame ---------- */
let last = performance.now(), first = true;
function update(dt) {
  const time = st.t;
  // drone along the valley
  st.z -= SPEED * dt;
  const x = pathX(st.z);
  let ground = -1e9;
  for (let k = 0; k <= 5; k++) { const zz = st.z - k * 7; ground = Math.max(ground, height(pathX(zz), zz)); }
  const target = ground + 10 + Math.sin(time * 0.5) * 1.2;
  st.alt = first ? target : damp(st.alt, target, 1.4, dt);
  drone.position.set(x, st.alt, st.z);
  const dx = pathX(st.z - 0.5) - x;
  const yaw = Math.atan2(-dx, 0.5);
  st.yaw = first ? yaw : damp(st.yaw, yaw, 3, dt);
  const lateral = (x - st.prevX) / Math.max(dt, 1e-3); st.prevX = x;
  st.bank = damp(st.bank, -lateral * 0.045, 2.5, dt);

  // shot blend (damped)
  const s = blendShot(time);
  const k = first || reduce ? 1e6 : 2.4;
  if (first || reduce) dt = 1;
  st.pos.set(damp(st.pos.x, s.pos.x, k, dt), damp(st.pos.y, s.pos.y, k, dt), damp(st.pos.z, s.pos.z, k, dt));
  st.look.set(damp(st.look.x, s.look.x, k, dt), damp(st.look.y, s.look.y, k, dt), damp(st.look.z, s.look.z, k, dt));
  st.fov = damp(st.fov, s.fov, k, dt); st.veil = damp(st.veil, s.veil, k, dt);
  st.shift = damp(st.shift, mobile ? 0 : s.shift, k, dt); st.scan = damp(st.scan, s.scan, k, dt); st.demo = damp(st.demo, s.demo, k, dt);
  st.cmx = damp(st.cmx, st.mx, 3, dt); st.cmy = damp(st.cmy, st.my, 3, dt);

  // body attitude: banking + forward pitch + capstone "slope" demo; mounts counter-rotate so the props stay level
  const demoP = st.demo * 0.32 * Math.sin(time * 0.9), demoR = st.demo * 0.26 * Math.sin(time * 0.63 + 1);
  drone.rotation.set(0, st.yaw, 0);
  body.rotation.set(-0.08 + demoP + Math.sin(time * 1.3) * 0.015, 0, st.bank + demoR + Math.sin(time * 1.1) * 0.02, 'YXZ');
  drone.updateMatrixWorld(true);
  headQ.setFromAxisAngle(up, st.yaw);
  for (const m of mounts) {
    m.yaw.getWorldQuaternion(invQ).invert();
    tmpQ.copy(invQ).multiply(headQ).multiply(m.rest);
    m.tilt.quaternion.copy(tmpQ);
  }
  for (const p of props) p.prop.rotation.y += p.dir * dt * 38;

  // camera
  const camPos = drone.position.clone().add(st.pos).add(V(st.cmx * 3, -st.cmy * 1.6, 0));
  const g = height(camPos.x, camPos.z) + 2.5;
  if (camPos.y < g) camPos.y = g;
  camera.position.copy(camPos);
  camera.lookAt(drone.position.clone().add(st.look));
  if (Math.abs(camera.fov - st.fov) > 0.01) { camera.fov = st.fov; camera.updateProjectionMatrix(); }
  camera.setViewOffset(W, H, -st.shift * W, 0, W, H);
  veil.style.setProperty('--veil', st.veil.toFixed(3));

  // terrain follows, snapped to its cell so vertices never swim
  terrain.position.set(Math.round(camPos.x / CELL) * CELL, 0, Math.round((camPos.z - SIZE * 0.25) / CELL) * CELL);
  cloud.position.copy(terrain.position);
  U.uDrone.value.copy(drone.position);
  const max = 120 * st.scan;
  U.uScanMax.value = max;
  U.uScan.value = reduce ? max * 0.8 : ((time * 26) % (max * 1.25));
  U.uTime.value = time;
  dustMat.uniforms.uCam.value.copy(camPos);
  sun.position.copy(drone.position).add(V(-30, 60, 20)); sun.target.position.copy(drone.position);
  rim.position.copy(drone.position).add(V(0, -1.2, 0));

  // HUD at ~8 Hz
  hudT += dt; pts += dt * 41000;
  if (hudT > 0.12 || first) {
    hudT = 0;
    hud.classList.toggle('top', scrollY < innerHeight * 0.6);
    hk.name.textContent = s.name;
    hk.alt.textContent = 'ALT ' + ((st.alt - height(x, st.z)) * 0.6).toFixed(1) + ' m';
    hk.spd.textContent = 'SPD ' + (SPEED * 0.6).toFixed(1) + ' m/s';
    hk.hdg.textContent = 'HDG ' + String(Math.round(((-st.yaw * 180 / Math.PI) % 360 + 360) % 360)).padStart(3, '0') + '°';
    hk.pts.textContent = 'LIDAR ' + (pts / 1e6).toFixed(2) + 'M pts';
  }
  first = false;
}
function draw() { if (W) { update(0); renderer.render(scene, camera); } }

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, DTMAX); last = now;
  if (document.hidden || document.body.style.overflow === 'hidden') return;
  if (reduce) return;
  st.t += dt;
  update(dt);
  renderer.render(scene, camera);
}

if (location.search.includes("debug3d")) window.__w = { camera, drone, st, spans: () => spans };
applyTheme();
resize();
if (reduce) { st.t = 4; addEventListener('scroll', draw, { passive: true }); draw(); }
else requestAnimationFrame(frame);
})();
