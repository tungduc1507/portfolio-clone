// Footer 3D macro pad. Keys are extruded rounded polygons on a metal tray.
import * as THREE from 'three';
import { play } from './sound.js';

const BEVEL = 0.075, KEY_H = 0.56, TAPER = 0.065, WELL = 0.12, REST = 0.3, TRAY_H = 0.42;
const PAL = { white: '#eceef4', yellow: '#ffb81c', blue: '#2c4bd5', blueGlow: '#1b33b8', heart: '#4a0508', heartGlow: '#ff2416', tray: '#363a42', well: '#111215', ink: '#2c4bd5' };
const DARK_INK = '#14182a';
export const KEY_HINT = 'W · R · L · ↵';

const KEYS = [
  { id: 'works', row: 0, x: [0, 2], mat: 'chrome', big: true, codes: ['KeyW'], legend: { text: 'Works', ink: DARK_INK, size: 0.3 } },
  { id: 'x', row: 0, x: [2, 3], mat: 'white', codes: ['KeyX'], legend: { text: 'X' } },
  { id: 'heart', row: 0, x: [3, 4], mat: 'heart', codes: ['KeyH'], legend: { icon: 'heart' } },
  { id: 'linkedin', row: 1, x: [0, 1], mat: 'blue', codes: ['KeyL'], legend: { icon: 'linkedin' } },
  { id: 'i', row: 1, x: [1, 2], mat: 'white', codes: ['KeyI'], legend: { text: 'I' } },
  { id: 'u2', row: 1, x: [2, 3], mat: 'white', codes: ['KeyU'], legend: { text: 'U' } },
  { id: 'hire', iso: true, mat: 'chrome', big: true, codes: ['Enter', 'NumpadEnter'], legend: { contact: true } },
  { id: 'resume', row: 2, x: [0, 1.5], mat: 'yellow', codes: ['KeyR'], legend: { text: 'Resume', size: 0.24, top: true } },
  { id: 'u1', row: 2, x: [1.5, 2.5], mat: 'white', codes: ['KeyU'], legend: { text: 'U' } },
];

function footprint(k) {
  if (k.iso) return [[0.5, -1.5], [2, -1.5], [2, 0.5], [1, 0.5], [1, -0.5], [0.5, -0.5]];
  const x0 = k.x[0] - 2, x1 = k.x[1] - 2, top = 1.5 - k.row, bot = top - 1;
  return [[x0, bot], [x1, bot], [x1, top], [x0, top]];
}
// Inset polygon edges by d (keeps the gap between caps).
function inset(pts, d) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, e] = pts[(i + 1) % pts.length]; area += a * e - c * b; }
  const s = area > 0 ? 1 : -1;
  const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * s, dx / l * s]; };
  return pts.map((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
    const n1 = nrm(a, p), n2 = nrm(p, b);
    return [p[0] + d * (n1[0] + n2[0]), p[1] + d * (n1[1] + n2[1])];
  });
}
function rounded(pts, r) {
  const sh = new THREE.Shape();
  const v = pts.map(([x, y]) => new THREE.Vector2(x, y));
  v.forEach((p, i) => {
    const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length];
    const s = p.clone().add(a.clone().sub(p).setLength(Math.min(r, a.distanceTo(p) / 2)));
    const e = p.clone().add(b.clone().sub(p).setLength(Math.min(r, b.distanceTo(p) / 2)));
    i === 0 ? sh.moveTo(s.x, s.y) : sh.lineTo(s.x, s.y);
    sh.quadraticCurveTo(p.x, p.y, e.x, e.y);
  });
  sh.closePath();
  return sh;
}
// Shape (x, y) → world (x, height, y): row 0 sits nearest the camera.
function capGeometry(pts) {
  const g = new THREE.ExtrudeGeometry(rounded(inset(pts, 0.12), 0.07), {
    depth: KEY_H - 2 * BEVEL, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 8,
  });
  g.rotateX(Math.PI / 2);
  g.translate(0, KEY_H - BEVEL, 0);
  g.computeBoundingBox();
  const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, hx = (bb.max.x - bb.min.x) / 2, hz = (bb.max.z - bb.min.z) / 2;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { // taper towards the top
    const t = THREE.MathUtils.clamp(p.getY(i) / KEY_H, 0, 1);
    p.setX(i, cx + (p.getX(i) - cx) * (1 - TAPER * t / hx));
    p.setZ(i, cz + (p.getZ(i) - cz) * (1 - TAPER * t / hz));
  }
  g.computeVertexNormals();
  return { g, cx, cz, hx, hz };
}
const PX = 256;
function heartPath(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y + r * 0.32);
  c.bezierCurveTo(x - r * 0.62, y - r * 0.08, x - r * 0.36, y - r * 0.62, x, y - r * 0.26);
  c.bezierCurveTo(x + r * 0.36, y - r * 0.62, x + r * 0.62, y - r * 0.08, x, y + r * 0.32); c.closePath();
}
function enterGlyph(c, x, y, r, col) {
  c.strokeStyle = col; c.lineWidth = r * 0.11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  c.moveTo(x + r * 0.5, y - r * 0.42); c.lineTo(x + r * 0.5, y + r * 0.12); c.lineTo(x - r * 0.42, y + r * 0.12);
  c.moveTo(x - r * 0.18, y - r * 0.14); c.lineTo(x - r * 0.44, y + r * 0.12); c.lineTo(x - r * 0.18, y + r * 0.38); c.stroke();
}
function legendTexture(k, w, h) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * PX); cv.height = Math.round(h * PX);
  const c = cv.getContext('2d'), L = k.legend, ink = L.ink || PAL.ink;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (L.text) { c.font = `600 ${(L.size ?? 0.36) * PX}px tiktok, sans-serif`; c.fillStyle = ink; c.fillText(L.text, cv.width / 2, L.top ? cv.height * 0.4 : cv.height / 2); }
  else if (L.icon === 'heart') { c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = PX * 0.06; c.fillStyle = '#fff'; heartPath(c, cv.width / 2, cv.height / 2, PX * 0.42); c.fill(); }
  else if (L.icon === 'linkedin') {
    const s = PX * 0.36, r = s * 0.2, x = (cv.width - s) / 2, y = (cv.height - s) / 2;
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, s, s, r); c.fill();
    c.fillStyle = PAL.blue; c.font = `800 ${s * 0.7}px tiktok, sans-serif`; c.fillText('in', cv.width / 2 + s * 0.02, cv.height / 2 + s * 0.06);
  } else if (L.contact) {
    const fs = 0.25 * PX; c.font = `600 ${fs}px tiktok, sans-serif`; c.fillStyle = DARK_INK; c.textAlign = 'left';
    const x = cv.width * 0.12; c.fillText('Contact', x, cv.height * 0.17); c.fillText('me', x, cv.height * 0.3);
    enterGlyph(c, x + c.measureText('me').width + fs * 0.8, cv.height * 0.3, fs * 0.9, DARK_INK);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function studioEnv(renderer) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const c = cv.getContext('2d');
  let g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1c2030'); g.addColorStop(0.5, '#0d0f16'); g.addColorStop(1, '#050608');
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.filter = 'blur(14px)';
  g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(236,240,255,.95)'); g.addColorStop(0.6, 'rgba(200,208,235,.55)'); g.addColorStop(1, 'rgba(200,208,235,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1024, 120);
  c.fillStyle = '#ffffff'; c.fillRect(120, 60, 260, 150);
  c.fillStyle = '#2c4bd5'; c.fillRect(640, 120, 220, 220);
  c.fillStyle = '#cfd6ff'; c.fillRect(470, 40, 40, 180);
  g = c.createLinearGradient(0, 200, 0, 300); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(236,240,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 200, 1024, 100);
  g = c.createLinearGradient(0, 300, 0, 460); g.addColorStop(0, 'rgba(200,206,226,0)'); g.addColorStop(0.35, 'rgba(214,220,240,.85)'); g.addColorStop(0.7, 'rgba(150,158,190,.5)'); g.addColorStop(1, 'rgba(40,44,60,0)');
  c.fillStyle = g; c.fillRect(0, 300, 1024, 160); c.filter = 'none';
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromEquirectangular(tex); pm.dispose(); tex.dispose();
  return rt.texture;
}
const MATS = {
  chrome: () => new THREE.MeshPhysicalMaterial({ color: '#d3d8e4', metalness: 1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.9 }),
  white: () => new THREE.MeshPhysicalMaterial({ color: PAL.white, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color('#fff'), envMapIntensity: 0.7 }),
  yellow: () => new THREE.MeshPhysicalMaterial({ color: PAL.yellow, roughness: 0.26, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.7, emissive: '#ff9a00', emissiveIntensity: 0.08 }),
  blue: () => new THREE.MeshPhysicalMaterial({ color: PAL.blue, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: PAL.blueGlow, emissiveIntensity: 0.32, envMapIntensity: 0.9 }),
  heart: () => new THREE.MeshPhysicalMaterial({ color: PAL.heart, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: PAL.heartGlow, emissiveIntensity: 0.42, envMapIntensity: 0.8 }),
};

export class KeyboardScene {
  constructor(host, { onAction, onLand } = {}) {
    this.host = host; this.onAction = onAction; this.onLand = onLand;
    this.visible = false; this.raf = 0; this.time = 0; this.last = 0;
    this.board = { y: 7, vy: 0, rx: 0, vrx: 0, rz: 0, vrz: 0 };
    this.arriving = false; this.landed = false;
    this.tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2();

    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.appendChild(r.domElement);
    this.slot = document.createElement('canvas'); this.slot.className = 'kb-slot'; host.appendChild(this.slot);

    const s = this.scene = new THREE.Scene();
    s.environment = studioEnv(r);
    this.camera = new THREE.PerspectiveCamera(24, 1, 0.5, 120);
    s.add(new THREE.HemisphereLight(0xb9c4ff, 0x07080c, 0.55));
    const key = new THREE.DirectionalLight(0xfffaf4, 2.6); key.position.set(-3.5, 8, 4.5); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
    key.shadow.bias = -2e-4; key.shadow.normalBias = 0.02; key.shadow.radius = 5; s.add(key);
    const back = new THREE.DirectionalLight(0x3d5bff, 2.2); back.position.set(-6, 3, -6); s.add(back);
    const fill = new THREE.DirectionalLight(0xdfe4ff, 0.35); fill.position.set(5, 2, 6); s.add(fill);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.45 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.001; floor.receiveShadow = true; s.add(floor);

    this.stand = new THREE.Group(); this.stand.rotation.order = 'YXZ'; this.stand.rotation.y = -0.52; s.add(this.stand);
    this.tray = this.buildTray(); this.stand.add(this.tray);
    this.keys = KEYS.map((k) => this.buildKey(k));
    const heart = this.keys.find((k) => k.id === 'heart');
    this.heartLight = new THREE.PointLight(PAL.heartGlow, 2.4, 2.4, 2); this.heartLight.position.set(heart.cx, 0.75, heart.cz); this.stand.add(this.heartLight);
    const li = this.keys.find((k) => k.id === 'linkedin');
    this.blueLight = new THREE.PointLight('#3d63ff', 1, 2.2, 2); this.blueLight.position.set(li.cx + 0.6, 0.55, li.cz); this.stand.add(this.blueLight);
    this.stand.position.y = this.board.y;

    this.bind();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.io = new IntersectionObserver((e) => { this.visible = e[e.length - 1].isIntersecting; if (this.visible) this.start(); }); this.io.observe(host);
    this.resize();
  }
  buildTray() {
    const g = new THREE.Group();
    const metal = new THREE.MeshPhysicalMaterial({ color: PAL.tray, metalness: 0.6, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 1.1 });
    const well = new THREE.MeshStandardMaterial({ color: PAL.well, roughness: 0.85, metalness: 0.1 });
    const outer = rounded([[-2.32, -1.82], [2.32, -1.82], [2.32, 1.82], [-2.32, 1.82]], 0.34);
    const hole = rounded([[-2.04, -1.54], [2.04, -1.54], [2.04, 1.54], [-2.04, 1.54]], 0.14);
    outer.holes.push(new THREE.Path(hole.getPoints(12)));
    const b = 0.06;
    const rim = new THREE.ExtrudeGeometry(outer, { depth: TRAY_H - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 12 });
    rim.rotateX(Math.PI / 2); rim.translate(0, TRAY_H - b, 0);
    const m = new THREE.Mesh(rim, metal); m.castShadow = m.receiveShadow = true; g.add(m);
    const floor = new THREE.ExtrudeGeometry(hole, { depth: WELL, bevelEnabled: false, curveSegments: 12 });
    floor.rotateX(Math.PI / 2); floor.translate(0, WELL, 0);
    const f = new THREE.Mesh(floor, well); f.receiveShadow = true; g.add(f);
    return g;
  }
  buildKey(k) {
    const { g, cx, cz, hx, hz } = capGeometry(footprint(k));
    const mat = k.mat === 'chrome' ? [MATS.chrome(), new THREE.MeshPhysicalMaterial({ color: '#d9dde8', metalness: 1, roughness: 0.1, envMapIntensity: 1.5 })] : MATS[k.mat]();
    const grp = new THREE.Group(); grp.position.y = REST;
    const cap = new THREE.Mesh(g, mat); cap.castShadow = cap.receiveShadow = true; cap.userData.key = k; grp.add(cap);
    const w = (hx - TAPER) * 2, h = (hz - TAPER) * 2;
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: legendTexture(k, w, h), transparent: true, depthWrite: false, toneMapped: false }));
    lg.rotation.x = -Math.PI / 2; lg.position.set(cx, KEY_H + 0.002, cz); grp.add(lg);
    this.stand.add(grp);
    return { ...k, cap, grp, cx, cz, press: 0, target: 0 };
  }
  bind() {
    const el = this.renderer.domElement;
    const pick = (e) => {
      const r = el.getBoundingClientRect();
      this.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.ptr, this.camera);
      return this.ray.intersectObjects(this.keys.map((k) => k.cap), false)[0]?.object.userData.key;
    };
    this.downKey = null;
    el.style.pointerEvents = 'auto';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      this.tilt.tx = ((e.clientY - r.top) / r.height - 0.5) * 0.12; this.tilt.ty = ((e.clientX - r.left) / r.width - 0.5) * 0.2;
      el.style.cursor = this.landed && pick(e) ? 'pointer' : '';
    });
    el.addEventListener('pointerdown', (e) => { const k = this.landed && pick(e); if (!k) return; this.downKey = k.id; this.press(k.id); });
    const up = () => { if (this.downKey) { this.release(this.downKey); this.downKey = null; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up);
    const held = new Set();
    addEventListener('keydown', (e) => {
      if (!this.visible || !this.landed || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const k = this.keys.find((x) => x.codes.includes(e.code));
      if (!k || held.has(e.code)) return;
      held.add(e.code); e.preventDefault(); this.press(k.id);
    });
    addEventListener('keyup', (e) => { if (!held.has(e.code)) return; held.delete(e.code); const k = this.keys.find((x) => x.codes.includes(e.code)); if (k) this.release(k.id); });
  }
  press(id) {
    const k = this.keys.find((x) => x.id === id); if (!k) return;
    k.target = 1;
    play(k.big ? 'key-down-big' : `key-down-${Math.floor(Math.random() * 3)}`);
    this.board.vrx += (k.cz) * 0.25; this.board.vrz -= (k.cx) * 0.12;
    if (id === 'heart') this.heartPulse = 1;
    this.onAction?.(id);
    this.start();
  }
  release(id) { const k = this.keys.find((x) => x.id === id); if (!k) return; k.target = 0; play('key-up', 0.8); this.start(); }
  tap(id) { this.press(id); setTimeout(() => this.release(id), 120); }
  arrive() { if (this.arriving) return; this.arriving = true; this.start(); }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    const dpr = Math.min(devicePixelRatio, 2); this.slot.width = w * dpr; this.slot.height = h * dpr; this.slot.style.width = w + 'px'; this.slot.style.height = h + 'px';
    this.camera.aspect = w / h;
    // Keyboard spans ~33% of the viewport width, centred a little above the middle.
    const span = Math.max(0.3 * w / h, 0.52);
    const dist = 6.2 / (2 * Math.tan(THREE.MathUtils.degToRad(12)) * span);
    const el = THREE.MathUtils.degToRad(58);
    this.camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
    this.camera.lookAt(0, 0, 0);
    this.camera.setViewOffset(w, h, 0, h * 0.09, w, h);
    this.camera.updateProjectionMatrix();
    this.render();
  }
  start() { if (!this.raf && this.visible) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); } }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt;
    let busy = false;
    const b = this.board;
    if (this.arriving && !this.landed) {
      b.vy += (-b.y * 110 - b.vy * 13) * dt; b.y += b.vy * dt; busy = true;
      if (b.y < 0.04 && b.vy < 0 && !this.thud) { this.thud = true; play('key-down-big', 0.7); b.vrx += 0.5; }
      if (Math.abs(b.y) < 0.012 && Math.abs(b.vy) < 0.15) { b.y = 0; this.landed = true; play('power-on'); this.onLand?.(); }
    }
    b.vrx += (-b.rx * 60 - b.vrx * 8) * dt; b.rx += b.vrx * dt;
    b.vrz += (-b.rz * 60 - b.vrz * 8) * dt; b.rz += b.vrz * dt;
    if (Math.abs(b.rx) + Math.abs(b.vrx) + Math.abs(b.rz) + Math.abs(b.vrz) > 1e-4) busy = true;
    this.tilt.x += (this.tilt.tx - this.tilt.x) * 0.08; this.tilt.y += (this.tilt.ty - this.tilt.y) * 0.08;
    if (Math.abs(this.tilt.tx - this.tilt.x) + Math.abs(this.tilt.ty - this.tilt.y) > 1e-4) busy = true;
    this.stand.position.y = Math.max(0, b.y);
    this.stand.rotation.set(b.rx + this.tilt.x, -0.52 + this.tilt.y, b.rz);
    for (const k of this.keys) {
      const d = k.target - k.press; k.press += d * Math.min(1, dt * 28);
      if (Math.abs(d) > 1e-3) busy = true;
      k.grp.position.y = REST - k.press * 0.14;
    }
    this.heartPulse = (this.heartPulse || 0) * Math.pow(0.04, dt);
    this.heartLight.intensity = 2.4 + this.heartPulse * 6 + Math.sin(this.time * 2) * 0.3;
    this.render();
    this.raf = (busy || this.visible) && this.visible ? requestAnimationFrame((t) => this.frame(t)) : 0;
  }
  render() {
    this.renderer.render(this.scene, this.camera);
    this.drawSlot();
  }
  // Amber dotted outline around the tray, drawn in 2D from projected corners.
  drawSlot() {
    const c = this.slot.getContext('2d'), w = this.slot.width, h = this.slot.height;
    c.clearRect(0, 0, w, h);
    if (!this.landed) return;
    const dpr = w / this.host.clientWidth;
    const corners = [[-2.6, -2.1], [2.6, -2.1], [2.6, 2.1], [-2.6, 2.1]];
    const pts = corners.map(([x, z]) => {
      const v = new THREE.Vector3(x, 0.01, z); this.stand.localToWorld(v); v.project(this.camera);
      return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
    });
    const dot = 3 * dpr, gap = 6 * dpr;
    c.fillStyle = '#f7b733';
    const t = (this.time * 18) % gap;
    for (let ring = 0; ring < 2; ring++) {
      const grow = 1 + ring * 0.07, cxp = pts.reduce((a, p) => a + p[0], 0) / 4, cyp = pts.reduce((a, p) => a + p[1], 0) / 4;
      const P = pts.map(([x, y]) => [cxp + (x - cxp) * grow, cyp + (y - cyp) * grow]);
      c.globalAlpha = ring ? 0.55 : 0.9;
      for (let i = 0; i < 4; i++) {
        const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % 4], L = Math.hypot(x1 - x0, y1 - y0);
        for (let s = (ring ? -t : t); s < L; s += gap) { if (s < 0) continue; const f = s / L; c.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), dot, dot); }
      }
    }
    c.globalAlpha = 1;
  }
}
