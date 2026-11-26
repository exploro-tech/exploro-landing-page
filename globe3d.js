import * as THREE from './vendor/three/three.module.js';

const GROUND = -0.44;
const TAU = Math.PI * 2;

function mat(color, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.78, metalness: 0, flatShading: true }, extra || {}));
}
function glow(color, intensity) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity == null ? 1.6 : intensity, roughness: 0.4, flatShading: true });
}
function rot(m, x, y, z) { m.rotation.set(x || 0, y || 0, z || 0); return m; }
function scl(m, x, y, z) { m.scale.set(x, y, z); return m; }
function mesh(geo, material, x, y, z) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}
function prism(w, h, d, material) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return new THREE.Mesh(g, material);
}
function starShape(outer, inner) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer, a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
  g.translate(0, 0, -0.006);
  return g;
}
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildHouse(wall, roof, windows) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.2, 0.22), mat(wall), 0, 0.1, 0));
  const r = prism(0.32, 0.14, 0.27, mat(roof)); r.position.y = 0.2; g.add(r);
  const cap = prism(0.2, 0.09, 0.28, mat('#F4F8FB')); cap.position.y = 0.252; g.add(cap);
  g.add(mesh(new THREE.BoxGeometry(0.045, 0.09, 0.045), mat('#7A3B2E'), 0.08, 0.27, -0.04));
  g.add(mesh(new THREE.BoxGeometry(0.055, 0.016, 0.055), mat('#F4F8FB'), 0.08, 0.318, -0.04));
  const winMat = glow('#FFD27A', 1.4);
  [-0.065, 0.065].forEach((x) => g.add(mesh(new THREE.PlaneGeometry(0.05, 0.05), winMat, x, 0.12, 0.111)));
  g.add(mesh(new THREE.PlaneGeometry(0.05, 0.085), mat('#5A2F24'), 0, 0.043, 0.111));
  windows.push(winMat);
  return g;
}

function buildTree(lights) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.07, 6), mat('#5A3A26'), 0, 0.035, 0));
  const tiers = [[0.2, 0.22, 0.17, '#2A9168'], [0.16, 0.2, 0.31, '#23805C'], [0.11, 0.17, 0.44, '#1E6B4E']];
  tiers.forEach(([r, h, y, c]) => {
    g.add(mesh(new THREE.ConeGeometry(r, h, 8), mat(c), 0, y, 0));
    g.add(rot(mesh(new THREE.TorusGeometry(r * 0.78, 0.008, 4, 16), mat('#F4F8FB'), 0, y - h * 0.38, 0), Math.PI / 2));
  });
  const colors = ['#FFD27A', '#FF8E7A', '#37E2BB', '#FFF3D6', '#7FB2FF'];
  const bulb = new THREE.SphereGeometry(0.011, 8, 6);
  for (let i = 0; i < 26; i++) {
    const t = i / 26, y = 0.1 + t * 0.4, rr = 0.19 * (1 - t * 0.85) + 0.005, a = i * 2.4;
    const m = glow(colors[i % colors.length], 2);
    const b = mesh(bulb, m, Math.cos(a) * rr, y, Math.sin(a) * rr);
    g.add(b); lights.push({ m, b, ph: Math.random() * TAU, sp: 2 + Math.random() * 3 });
  }
  const star = mesh(starShape(0.045, 0.019), glow('#F3D592', 2.2), 0, 0.6, 0);
  g.add(star);
  return { group: g, star };
}

function buildPin() {
  const g = new THREE.Group();
  const m = glow('#37E2BB', 0.5);
  g.add(mesh(new THREE.SphereGeometry(0.05, 16, 12), m, 0, 0.09, 0));
  const tip = mesh(new THREE.ConeGeometry(0.044, 0.08, 16), m, 0, 0.035, 0); tip.rotation.x = Math.PI; g.add(tip);
  g.add(mesh(new THREE.SphereGeometry(0.022, 12, 10), mat('#0D141A', { flatShading: false }), 0, 0.095, 0.035));
  return g;
}

function buildParcel(w, h, d) {
  const g = new THREE.Group();
  const card = mat('#C89A66', { roughness: 0.95 }), tape = mat('#37E2BB', { roughness: 0.5 });
  g.add(mesh(new THREE.BoxGeometry(w, h, d), card, 0, h / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w * 1.01, h * 1.01, d * 0.18), tape, 0, h / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w * 0.18, h * 1.012, d * 1.012), tape, 0, h / 2, 0));
  g.add(mesh(new THREE.PlaneGeometry(w * 0.32, h * 0.28), mat('#F4F1EA'), w * 0.25, h * 0.32, d / 2 + 0.001));
  return g;
}

function buildVan() {
  const g = new THREE.Group();
  const teal = mat('#0A6E5A', { roughness: 0.45 }), mint = mat('#37E2BB', { roughness: 0.45 }), dark = mat('#14181C', { roughness: 0.3 });
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.09, 0.15), teal, 0, 0.075, -0.015));
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.065, 0.06), mint, 0, 0.062, 0.088));
  g.add(mesh(new THREE.BoxGeometry(0.102, 0.012, 0.152), mint, 0, 0.088, -0.015));
  const shield = mesh(new THREE.PlaneGeometry(0.084, 0.034), dark, 0, 0.078, 0.1185); g.add(shield);
  [-0.032, 0.032].forEach((x) => g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), glow('#FFF3C9', 2.2), x, 0.045, 0.118)));
  const wheel = new THREE.CylinderGeometry(0.022, 0.022, 0.018, 14);
  const wheels = [];
  [[-0.052, 0.07], [0.052, 0.07], [-0.052, -0.06], [0.052, -0.06]].forEach(([x, z]) => {
    const w = rot(mesh(wheel, dark, x, 0.022, z), 0, 0, Math.PI / 2); g.add(w); wheels.push(w);
  });
  const roofParcel = buildParcel(0.06, 0.04, 0.06); roofParcel.position.set(0, 0.12, -0.03); g.add(roofParcel);
  return { group: g, wheels, roofParcel };
}

function buildSleigh() {
  const g = new THREE.Group();
  const red = mat('#D8352A', { roughness: 0.5 }), gold = mat('#E9C98F', { metalness: 0.6, roughness: 0.35 });
  g.add(mesh(new THREE.BoxGeometry(0.12, 0.07, 0.2), red, 0, 0.035, 0));
  g.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), red, 0, 0.085, -0.08));
  g.add(mesh(new THREE.BoxGeometry(0.125, 0.012, 0.205), gold, 0, 0.072, 0));
  [-0.05, 0.05].forEach((x) => {
    g.add(mesh(new THREE.BoxGeometry(0.012, 0.012, 0.24), gold, x, -0.02, 0.01));
    const curl = mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), gold, x, 0.01, 0.13);
    curl.rotation.y = Math.PI / 2; curl.rotation.z = -Math.PI / 2; g.add(curl);
    g.add(mesh(new THREE.BoxGeometry(0.008, 0.035, 0.008), gold, x, 0.0, -0.06));
    g.add(mesh(new THREE.BoxGeometry(0.008, 0.035, 0.008), gold, x, 0.0, 0.06));
  });
  const p1 = buildParcel(0.075, 0.05, 0.06); p1.position.set(-0.012, 0.075, -0.08); p1.rotation.y = 0.2; g.add(p1);
  const p2 = buildParcel(0.06, 0.045, 0.05); p2.position.set(0.01, 0.125, -0.085); p2.rotation.y = -0.3; g.add(p2);
  const p3 = buildParcel(0.045, 0.035, 0.04); p3.position.set(-0.005, 0.17, -0.08); p3.rotation.y = 0.5; g.add(p3);
  const santa = new THREE.Group(); santa.position.set(0, 0.07, 0.01);
  santa.add(mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.075, 10), mat('#C9302C'), 0, 0.04, 0));
  santa.add(rot(mesh(new THREE.TorusGeometry(0.037, 0.006, 6, 14), mat('#1A1A1A'), 0, 0.03, 0), Math.PI / 2));
  santa.add(mesh(new THREE.SphereGeometry(0.027, 12, 10), mat('#F2C9A0', { flatShading: false }), 0, 0.1, 0));
  santa.add(scl(mesh(new THREE.SphereGeometry(0.024, 10, 8), mat('#FFFFFF'), 0, 0.087, 0.012), 1, 1.1, 0.8));
  const hat = mesh(new THREE.ConeGeometry(0.027, 0.055, 10), mat('#C9302C'), 0, 0.14, -0.004); hat.rotation.x = -0.35; santa.add(hat);
  santa.add(rot(mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 14), mat('#FFFFFF'), 0, 0.118, 0), Math.PI / 2));
  santa.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), mat('#FFFFFF'), 0, 0.163, -0.018));
  const arm = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 6), mat('#C9302C'), 0.03, 0.06, 0.03); arm.rotation.x = 1.1; santa.add(arm);
  const arm2 = arm.clone(); arm2.position.x = -0.03; santa.add(arm2);
  g.add(santa);
  return { group: g, santa };
}

function buildReindeer(nose) {
  const g = new THREE.Group();
  const fur = mat('#8B5A3C'), dark = mat('#4A2E1E'), horn = mat('#D9C4A0');
  const body = mesh(new THREE.CapsuleGeometry(0.026, 0.07, 4, 8), fur, 0, 0.07, 0); body.rotation.x = Math.PI / 2; g.add(body);
  const neck = mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.06, 6), fur, 0, 0.11, 0.05); neck.rotation.x = 0.5; g.add(neck);
  const head = mesh(new THREE.BoxGeometry(0.032, 0.03, 0.05), fur, 0, 0.14, 0.075); g.add(head);
  g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), nose ? glow('#FF3B30', 2.4) : dark, 0, 0.138, 0.102));
  [-1, 1].forEach((s) => {
    const a = mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.045, 4), horn, s * 0.012, 0.17, 0.065); a.rotation.z = -s * 0.5; g.add(a);
    const b = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.025, 4), horn, s * 0.022, 0.18, 0.072); b.rotation.x = 0.8; g.add(b);
  });
  const legs = [];
  [[-0.016, 0.04], [0.016, 0.04], [-0.016, -0.04], [0.016, -0.04]].forEach(([x, z], i) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.055, z);
    pivot.add(mesh(new THREE.CylinderGeometry(0.006, 0.005, 0.06, 5), dark, 0, -0.03, 0));
    g.add(pivot); legs.push({ pivot, ph: i < 2 ? 0 : Math.PI });
  });
  g.add(mesh(new THREE.SphereGeometry(0.01, 6, 5), mat('#F4EEDD'), 0, 0.08, -0.06));
  return { group: g, legs };
}

export function mountGlobe(host, options) {
  const opts = options || {};
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0.06, 3.9);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight('#BFE3FF', '#1B2A33', 1.5));
  const moon = new THREE.DirectionalLight('#FFF2DA', 1.8); moon.position.set(2, 3, 2.5); scene.add(moon);
  const warm = new THREE.PointLight('#FFB45C', 2.4, 1.6, 1.4); warm.position.set(0, 0.05, 0.1); scene.add(warm);

  const world = new THREE.Group(); scene.add(world);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(0.995, 40, 28), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color('#0D2034') }, mid: { value: new THREE.Color('#13304A') }, aur: { value: new THREE.Color('#1F7F6E') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 aur; varying vec3 vP; void main(){ float h = clamp(vP.y*0.5+0.5,0.0,1.0); vec3 c = mix(mid, top, smoothstep(0.35,1.0,h)); float band = exp(-pow((vP.y-0.45)*3.2,2.0)) * (0.55+0.45*sin(vP.x*4.0+vP.z*3.0)); c += aur*band*0.55; gl_FragColor = vec4(c,1.0);\n#include <colorspace_fragment>\n}'
  }));
  scene.add(sky);

  const starGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * TAU, y = 0.15 + Math.random() * 0.8, r = Math.sqrt(1 - y * y) * 0.97;
    sp.push(Math.cos(a) * r, y * 0.97, Math.sin(a) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const dot = dotTexture();
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.018, map: dot, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.8 })));

  const snowMat = mat('#EEF4F8', { roughness: 0.95, flatShading: false });
  const theta = Math.acos(GROUND / 0.995);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.995, 48, 16, 0, TAU, theta, Math.PI - theta), snowMat);
  scene.add(cap);
  const groundR = Math.sqrt(1 - GROUND * GROUND) * 0.995;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(groundR, 64), snowMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; world.add(ground);
  [[-0.62, 0.25, 0.16], [0.6, 0.3, 0.13], [0.15, 0.6, 0.12], [-0.25, -0.62, 0.15], [0.5, -0.5, 0.12], [-0.7, -0.15, 0.1]].forEach(([x, z, r]) => {
    const m = mesh(new THREE.SphereGeometry(r, 16, 10), snowMat, x, GROUND, z); m.scale.y = 0.35; world.add(m);
  });

  const windows = [];
  const houseA = buildHouse('#E9C98F', '#B4533F', windows); houseA.position.set(-0.47, GROUND, 0.05); houseA.rotation.y = 0.35; houseA.scale.setScalar(1.25); world.add(houseA);
  const houseB = buildHouse('#DDE7EE', '#0A6E5A', windows); houseB.position.set(0.47, GROUND, 0.06); houseB.rotation.y = -0.4; houseB.scale.setScalar(1.25); world.add(houseB);
  const houseC = buildHouse('#F4F1EA', '#2E6BD9', windows); houseC.position.set(0.05, GROUND, -0.55); houseC.scale.setScalar(1); world.add(houseC);

  const lights = [];
  const tree = buildTree(lights); tree.group.position.set(-0.02, GROUND, -0.18); tree.group.scale.setScalar(1.3); world.add(tree.group);

  const pin = buildPin(); world.add(pin);
  const pinBase = new THREE.Vector3(0.47, GROUND + 0.5, 0.06);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.05, 32), new THREE.MeshBasicMaterial({ color: '#37E2BB', transparent: true, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0.47, GROUND + 0.43, 0.06); world.add(ring);

  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, GROUND + 0.006, 0.24), new THREE.Vector3(-0.22, GROUND + 0.006, 0.5),
    new THREE.Vector3(0.14, GROUND + 0.006, 0.52), new THREE.Vector3(0.42, GROUND + 0.006, 0.26)
  ]);
  const dashGeo = new THREE.SphereGeometry(0.009, 6, 5), dashes = [];
  for (let i = 0; i < 22; i++) {
    const m = new THREE.MeshBasicMaterial({ color: '#37E2BB', transparent: true });
    const d = new THREE.Mesh(dashGeo, m); d.position.copy(route.getPointAt(i / 21)); world.add(d); dashes.push(m);
  }
  const van = buildVan(); van.group.scale.setScalar(1.55); world.add(van.group);
  const stackA = new THREE.Group();
  const sa1 = buildParcel(0.07, 0.05, 0.06); stackA.add(sa1);
  const sa2 = buildParcel(0.055, 0.04, 0.05); sa2.position.y = 0.05; sa2.rotation.y = 0.4; stackA.add(sa2);
  stackA.position.set(-0.3, GROUND, 0.22); stackA.scale.setScalar(1.35); world.add(stackA);
  const doorParcel = buildParcel(0.07, 0.05, 0.06); doorParcel.position.set(0.33, GROUND, 0.22); doorParcel.rotation.y = -0.4; world.add(doorParcel);
  const sleigh = buildSleigh(); sleigh.group.scale.setScalar(1.4); world.add(sleigh.group);
  const deer = [buildReindeer(false), buildReindeer(true)];
  deer.forEach((d) => { d.group.scale.setScalar(1.4); world.add(d.group); });
  const reinGeo = new THREE.BufferGeometry(); reinGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
  const reins = new THREE.LineSegments(reinGeo, new THREE.LineBasicMaterial({ color: '#E9C98F' })); world.add(reins);

  const SN = opts.lowPower ? 260 : 460;
  const snowPos = new Float32Array(SN * 3), snowVel = new Float32Array(SN), snowPh = new Float32Array(SN);
  function respawn(i, anywhere) {
    const y = anywhere ? GROUND + Math.random() * (0.95 - GROUND) : 0.82 + Math.random() * 0.1;
    const rmax = Math.sqrt(Math.max(0, 0.9 * 0.9 - y * y)), r = rmax * Math.sqrt(Math.random()), a = Math.random() * TAU;
    snowPos[i * 3] = Math.cos(a) * r; snowPos[i * 3 + 1] = y; snowPos[i * 3 + 2] = Math.sin(a) * r;
    snowVel[i] = 0.06 + Math.random() * 0.08; snowPh[i] = Math.random() * TAU;
  }
  for (let i = 0; i < SN; i++) respawn(i, true);
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.034, map: dot, transparent: true, depthWrite: false, color: '#ffffff' }));
  world.add(snow);

  const DN = 90, dustPos = new Float32Array(DN * 3), dustCol = new Float32Array(DN * 3), dustLife = new Float32Array(DN), dustVel = new Float32Array(DN * 3);
  let dustNext = 0;
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.03, map: dot, transparent: true, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending }));
  world.add(dust);
  const DUST_C = [new THREE.Color('#FFE7A8'), new THREE.Color('#9FF5DF'), new THREE.Color('#FFFFFF')];

  const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)),2.6); vec3 c = vec3(0.72,0.93,1.0)*f*0.7; gl_FragColor = vec4(c,1.0); }'
  }));
  scene.add(glass);

  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  function orbit(t, out) {
    return out.set(0.58 * Math.cos(t), 0.24 + 0.06 * Math.sin(t * 2), 0.44 * Math.sin(t));
  }

  let shakeE = 0, pointerX = 0, pointerY = 0, rotY = 0, rotX = 0, running = true, visible = true, raf = 0, last = 0, giftT = 0;
  const clock = { t: 0 };

  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible && running) kick(); }, { threshold: 0.01 });
  io.observe(host);
  function onVis() { running = !document.hidden; if (running) kick(); }
  document.addEventListener('visibilitychange', onVis);
  function onMove(e) {
    if (e.pointerType === 'touch') return;
    pointerX = (e.clientX / window.innerWidth) * 2 - 1; pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  function frame(now) {
    if (!running || !visible) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; clock.t += dt;
    const t = clock.t;

    shakeE *= Math.pow(0.25, dt);
    rotY += ((Math.sin(t * 0.18) * 0.35 + pointerX * 0.55) - rotY) * Math.min(1, dt * 2.5);
    rotX += ((pointerY * 0.12) - rotX) * Math.min(1, dt * 2.5);
    world.rotation.y = rotY;
    camera.position.y = 0.06 - rotX * 0.25; camera.lookAt(0, 0, 0);

    const st = t * 0.55;
    orbit(st, P); orbit(st + 0.03, Q);
    sleigh.group.position.copy(P); sleigh.group.lookAt(Q);
    sleigh.group.rotateZ(Math.sin(st * 2) * 0.12);
    sleigh.santa.rotation.z = Math.sin(t * 6) * 0.05;
    const deerAt = [0.44, 0.7];
    deer.forEach((d, i) => {
      const a = st + deerAt[i];
      orbit(a, d.group.position); orbit(a + 0.03, Q);
      d.group.position.y += Math.sin(t * 9 + i) * 0.008;
      d.group.lookAt(Q);
      d.legs.forEach((l) => { l.pivot.rotation.x = Math.sin(t * 12 + l.ph + i) * 0.7; });
    });
    const front = new THREE.Vector3(0, 0.06, 0.14).applyMatrix4(sleigh.group.matrix);
    const chest1 = new THREE.Vector3(0, 0.08, 0.05).applyMatrix4(deer[0].group.matrix);
    const chest2 = new THREE.Vector3(0, 0.08, 0.05).applyMatrix4(deer[1].group.matrix);
    const rp = reinGeo.attributes.position.array;
    rp.set([front.x, front.y, front.z, chest1.x, chest1.y, chest1.z, chest1.x, chest1.y, chest1.z, chest2.x, chest2.y, chest2.z]);
    reinGeo.attributes.position.needsUpdate = true;

    const back = new THREE.Vector3(0, 0.0, -0.13).applyMatrix4(sleigh.group.matrix);
    for (let k = 0; k < 2; k++) {
      const i = dustNext; dustNext = (dustNext + 1) % DN;
      dustPos[i * 3] = back.x + (Math.random() - 0.5) * 0.03; dustPos[i * 3 + 1] = back.y + (Math.random() - 0.5) * 0.02; dustPos[i * 3 + 2] = back.z + (Math.random() - 0.5) * 0.03;
      dustVel[i * 3] = (Math.random() - 0.5) * 0.05; dustVel[i * 3 + 1] = -0.04 - Math.random() * 0.05; dustVel[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
      dustLife[i] = 1;
    }
    for (let i = 0; i < DN; i++) {
      if (dustLife[i] <= 0) { dustCol[i * 3] = dustCol[i * 3 + 1] = dustCol[i * 3 + 2] = 0; continue; }
      dustLife[i] -= dt * 0.9;
      dustPos[i * 3] += dustVel[i * 3] * dt; dustPos[i * 3 + 1] += dustVel[i * 3 + 1] * dt; dustPos[i * 3 + 2] += dustVel[i * 3 + 2] * dt;
      const c = DUST_C[i % 3], l = Math.max(0, dustLife[i]) ** 2;
      dustCol[i * 3] = c.r * l; dustCol[i * 3 + 1] = c.g * l; dustCol[i * 3 + 2] = c.b * l;
    }
    dustGeo.attributes.position.needsUpdate = true; dustGeo.attributes.color.needsUpdate = true;

    const swirl = shakeE * 2.2;
    for (let i = 0; i < SN; i++) {
      const ix = i * 3;
      let x = snowPos[ix], y = snowPos[ix + 1], z = snowPos[ix + 2];
      if (swirl > 0.02) {
        const a = swirl * dt * (1.5 + (i % 5) * 0.3), ca = Math.cos(a), sa = Math.sin(a);
        const nx = x * ca - z * sa; z = x * sa + z * ca; x = nx;
        y += (Math.sin(snowPh[i] + t * 3) * 0.6 + 0.25) * swirl * dt;
      }
      y -= snowVel[i] * dt * (1 - Math.min(0.8, swirl * 0.4));
      x += Math.sin(t * 0.9 + snowPh[i]) * 0.012 * dt;
      z += Math.cos(t * 0.7 + snowPh[i]) * 0.012 * dt;
      if (y < GROUND + 0.01 || x * x + y * y + z * z > 0.92 * 0.92) { respawn(i, swirl > 0.3); continue; }
      snowPos[ix] = x; snowPos[ix + 1] = y; snowPos[ix + 2] = z;
    }
    snowGeo.attributes.position.needsUpdate = true;

    lights.forEach((l) => { const k = 0.6 + 0.4 * Math.sin(t * l.sp + l.ph); l.m.emissiveIntensity = 0.6 + k * 2; });
    windows.forEach((m, i) => { m.emissiveIntensity = 1.2 + 0.25 * Math.sin(t * 1.3 + i * 2) + (Math.sin(t * 7 + i * 5) > 0.97 ? -0.6 : 0); });
    tree.star.rotation.y = t * 0.8;
    tree.star.scale.setScalar(1 + Math.sin(t * 2.5) * 0.08);
    warm.intensity = 2.2 + Math.sin(t * 3) * 0.25;

    pin.position.set(pinBase.x, pinBase.y + Math.abs(Math.sin(t * 2.2)) * 0.05, pinBase.z);
    pin.rotation.y = t * 1.2;
    const rp2 = (t * 0.6) % 1; ring.scale.setScalar(0.6 + rp2 * 1.8); ring.material.opacity = 0.9 * (1 - rp2);

    giftT = (giftT + dt / 11) % 1;
    let vp, dir = 1, moving = true;
    if (giftT < 0.4) vp = giftT / 0.4;
    else if (giftT < 0.52) { vp = 1; moving = false; }
    else if (giftT < 0.92) { vp = 1 - (giftT - 0.52) / 0.4; dir = -1; }
    else { vp = 0; moving = false; }
    const ease = vp * vp * (3 - 2 * vp);
    van.group.position.copy(route.getPointAt(ease));
    const ahead = route.getPointAt(Math.min(1, Math.max(0, ease + 0.01 * dir)));
    if (ahead.distanceToSquared(van.group.position) > 1e-8) van.group.lookAt(ahead);
    if (dir < 0 && ahead.distanceToSquared(van.group.position) <= 1e-8) van.group.rotation.y += 0;
    van.group.position.y += moving ? Math.abs(Math.sin(t * 18)) * 0.004 : 0;
    van.wheels.forEach((w) => { if (moving) w.rotation.x += dt * 14 * dir; });
    van.roofParcel.visible = giftT < 0.46 || giftT > 0.97;
    doorParcel.visible = giftT >= 0.46 && giftT < 0.97;
    doorParcel.scale.setScalar(1.35 * (doorParcel.visible ? Math.min(1, (giftT - 0.46) * 25) : 1));
    dashes.forEach((m, i) => { m.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(i * 0.7 - t * 5)); });

    renderer.render(scene, camera);
  }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  kick();

  return {
    shake() { shakeE = Math.min(1.6, shakeE + 1.2); },
    destroy() {
      cancelAnimationFrame(raf); running = false; ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pointermove', onMove);
      renderer.dispose(); renderer.domElement.remove();
    }
  };
}
