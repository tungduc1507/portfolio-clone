// Hero 3D pocket pet: egg shell, pixel LCD, three buttons and a swinging keychain.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { play } from './sound.js';

const LCD_BG = '#f7b733';
const LCD_INK = '#3a2600';
// 16x16 pixel cat, 2 idle frames. "1" = ink.
const CAT = [
  [
    '................',
    '................',
    '...1........1...',
    '...11......11...',
    '...1.1....1.1...',
    '...1..1111..1...',
    '..1..........1..',
    '..1..1....1..1..',
    '..1..........1..',
    '..1....11....1..',
    '...1........1...',
    '....11111111....',
    '....1......1....',
    '....1.1..1.1....',
    '....11.11.11....',
    '................',
  ],
  [
    '................',
    '................',
    '................',
    '...1........1...',
    '...11......11...',
    '...1.1....1.1...',
    '..1..1111111.1..',
    '..1..........1..',
    '..1..1....1..1..',
    '..1....11....1..',
    '...1........1...',
    '....11111111....',
    '....1......1....',
    '....1.1..1.1....',
    '...111.11.111...',
    '................',
  ],
];
const HEART = ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'];
const FISH = ['..1....1', '.111..11', '11.11111', '.111..11', '..1....1'];
const Z = ['1111', '..1.', '.1..', '1111'];

function drawSprite(g, rows, x, y, px) {
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.fillRect(x + i * px, y + j * px, px, px); }));
}

export function initTama(canvas, host) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
  camera.position.set(0, 0, 30);

  const key = new THREE.DirectionalLight(0xfff6e8, 2.2); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x3d63ff, 2.4); rim.position.set(6, 2, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xb9c8ff, 0x0a1033, 0.6));

  const root = new THREE.Group(); scene.add(root);
  const pet = new THREE.Group(); root.add(pet);

  // ---- Egg shell (lathe) ----
  const H = 5.4, R = 2.15;
  const prof = [];
  for (let i = 0; i <= 64; i++) {
    const th = (i / 64) * Math.PI;
    prof.push(new THREE.Vector2(Math.max(0.0001, Math.sin(th) * R * (1 + 0.1 * Math.cos(th))), -Math.cos(th) * H / 2));
  }
  const shellMat = new THREE.MeshPhysicalMaterial({ color: '#f4f3ee', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') });
  const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), shellMat);
  pet.add(shell);

  const radiusAt = (y) => {
    const th = Math.acos(THREE.MathUtils.clamp(-y / (H / 2), -1, 1));
    return Math.sin(th) * R * (1 + 0.1 * Math.cos(th));
  };

  // Gold dotted band around the shell
  const gold = new THREE.MeshPhysicalMaterial({ color: '#f2c14e', metalness: 0.85, roughness: 0.28, clearcoat: 0.6 });
  const bandY = 1.15, bandR = radiusAt(bandY);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), gold);
    d.position.set(Math.sin(a) * bandR, bandY + Math.sin(i * 1.7) * 0.0, Math.cos(a) * bandR);
    pet.add(d);
  }

  // ---- LCD bezel + screen ----
  const rrShape = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const scrY = -0.05, scrZ = radiusAt(scrY) - 0.18;
  const bezel = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rrShape(1.9, 2.05, 0.28), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4 }),
    new THREE.MeshPhysicalMaterial({ color: '#d9dbe0', roughness: 0.45, clearcoat: 0.4 }),
  );
  bezel.position.set(0, scrY, scrZ); pet.add(bezel);

  const lcd = document.createElement('canvas'); lcd.width = 160; lcd.height = 176;
  const g = lcd.getContext('2d');
  const lcdTex = new THREE.CanvasTexture(lcd);
  lcdTex.colorSpace = THREE.SRGBColorSpace; lcdTex.magFilter = THREE.NearestFilter; lcdTex.minFilter = THREE.LinearFilter;
  const screen = new THREE.Mesh(
    new THREE.ShapeGeometry(rrShape(1.55, 1.7, 0.12)),
    new THREE.MeshPhysicalMaterial({ map: lcdTex, emissive: '#ffffff', emissiveMap: lcdTex, emissiveIntensity: 0.35, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
  );
  // ShapeGeometry UVs are in shape units; remap to 0..1
  const uv = screen.geometry.attributes.uv, pos = screen.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 1.55 + 0.5, pos.getY(i) / 1.7 + 0.5);
  screen.position.set(0, scrY, scrZ + 0.23); pet.add(screen);

  // ---- Buttons ----
  const btnMat = new THREE.MeshPhysicalMaterial({ color: '#ffb81c', roughness: 0.3, clearcoat: 0.8, emissive: '#ff9a00', emissiveIntensity: 0.08 });
  const buttons = ['feed', 'pet', 'sleep'].map((id, i) => {
    const x = (i - 1) * 0.62, y = -1.55 - Math.abs(i - 1) * 0.0;
    const r = radiusAt(y);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.22, 32), btnMat.clone());
    b.rotation.x = Math.PI / 2;
    const z = Math.sqrt(Math.max(0, r * r - x * x)) - 0.02;
    b.position.set(x, y, z);
    b.lookAt(x * 2, y * 0.3, z * 2); b.rotateX(Math.PI / 2);
    b.userData = { id, rest: b.position.clone(), normal: new THREE.Vector3(x, 0, z).normalize(), press: 0 };
    pet.add(b);
    return b;
  });

  // ---- Keychain ----
  const chainMat = new THREE.MeshStandardMaterial({ color: '#c9ccd3', metalness: 1, roughness: 0.25 });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 12, 32), chainMat);
  loop.position.set(0, H / 2 + 0.12, 0); pet.add(loop);
  const chain = new THREE.Group(); chain.position.set(0, H / 2 + 0.38, 0); root.add(chain);
  const links = [];
  let parent = chain;
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 20), chainMat);
    m.scale.y = 1.5; if (i % 2) m.rotation.y = Math.PI / 2;
    m.position.y = 0.2; l.add(m); l.position.y = i ? 0.38 : 0; parent.add(l); parent = l; links.push(l);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.085, 16, 96), chainMat);
  ring.position.y = 1.35; ring.rotation.y = 0.5; parent.add(ring);
  // little star charm
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.13 : 0.3; i ? star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const starMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }),
    new THREE.MeshPhysicalMaterial({ color: '#3d63ff', metalness: 0.4, roughness: 0.25, clearcoat: 1, emissive: '#1b33b8', emissiveIntensity: 0.4 }));
  starMesh.position.set(0.55, 0.55, 0.12); links[2].add(starMesh);

  // ---- LCD rendering ----
  const state = { mood: 'idle', until: 0, frame: 0, sleeping: false };
  function drawLCD(now) {
    g.fillStyle = LCD_BG; g.fillRect(0, 0, lcd.width, lcd.height);
    // pixel grid
    g.fillStyle = 'rgba(0,0,0,.05)';
    for (let x = 0; x < lcd.width; x += 5) g.fillRect(x, 0, 1, lcd.height);
    for (let y = 0; y < lcd.height; y += 5) g.fillRect(0, y, lcd.width, 1);
    g.fillStyle = LCD_INK;
    const f = Math.floor(now / 520) % 2;
    const bob = state.sleeping ? 0 : f * 5;
    drawSprite(g, CAT[state.sleeping ? 1 : f], 40, 40 + bob, 5);
    if (state.mood === 'feed' && now < state.until) drawSprite(g, FISH, 112, 110, 4);
    if (state.mood === 'pet' && now < state.until) { drawSprite(g, HEART, 18, 22 - (now % 600) / 60, 4); drawSprite(g, HEART, 118, 30 - (now % 700) / 70, 3); }
    if (state.sleeping) { drawSprite(g, Z, 118, 24 - (now % 1400) / 140, 4); g.globalAlpha = 0.25; g.fillRect(0, 0, lcd.width, lcd.height); g.globalAlpha = 1; }
    // status bar
    g.fillRect(14, 150, 132, 3);
    lcdTex.needsUpdate = true;
  }

  function act(id) {
    const now = performance.now();
    if (id === 'sleep') {
      state.sleeping = !state.sleeping;
      play('btn-sleep'); setTimeout(() => play(state.sleeping ? 'yawn' : 'wake'), 120);
      return;
    }
    if (state.sleeping) { state.sleeping = false; play('wake'); }
    state.mood = id; state.until = now + 1600;
    play(id === 'feed' ? 'btn-feed' : 'btn-pet');
    if (id === 'feed') { setTimeout(() => play('nom'), 140); setTimeout(() => play('nom'), 420); setTimeout(() => play('yum'), 760); }
    else setTimeout(() => play('purr'), 140);
  }

  // ---- Interaction: drag to spin, click buttons ----
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const spin = { y: -0.35, v: 0, drag: false, lastX: 0, moved: 0, tiltX: 0, tiltY: 0, tx: 0, ty: 0 };
  const swing = { a: 0, v: 0, b: 0, vb: 0 };
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    return ray.intersectObjects(buttons, false)[0]?.object;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const b = hit(e);
    if (b) { b.userData.press = 1; act(b.userData.id); return; }
    spin.drag = true; spin.lastX = e.clientX; spin.moved = 0; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    canvas.style.cursor = hit(e) ? 'pointer' : '';
    if (!spin.drag) return;
    const dx = e.clientX - spin.lastX; spin.lastX = e.clientX; spin.moved += Math.abs(dx);
    spin.v = dx * 0.012; spin.y += spin.v; swing.v += dx * 0.0025;
  });
  const end = () => { spin.drag = false; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('keydown', (e) => {
    const k = { '1': 'feed', '2': 'pet', '3': 'sleep', ArrowLeft: 'l', ArrowRight: 'r' }[e.key];
    if (!k) return;
    if (k === 'l' || k === 'r') { spin.v = k === 'l' ? -0.12 : 0.12; return; }
    const b = buttons.find((x) => x.userData.id === k); b.userData.press = 1; act(k);
  });
  addEventListener('pointermove', (e) => { spin.tx = (e.clientY / innerHeight - 0.5) * 0.18; spin.ty = (e.clientX / innerWidth - 0.5) * 0.3; }, { passive: true });

  // ---- Layout ----
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 30;
    camera.updateProjectionMatrix();
    const Wh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, Ww = Wh * camera.aspect;
    // The egg's centre sits 71.93% down the canvas (= viewport centre); it fills ~51% of the canvas height on desktop.
    const mobile = innerWidth < 1024;
    const frac = mobile ? 0.5 : 0.515;
    const s = Math.min((frac * Wh) / H, ((mobile ? 0.66 : 0.8) * Ww) / (2 * R * 1.1));
    root.scale.setScalar(s);
    root.position.y = Wh / 2 - 0.7193 * Wh;
    renderer.render(scene, camera);
  }
  const ro = new ResizeObserver(resize); ro.observe(host); host._ro = ro;
  resize();

  // ---- Entrance drop ----
  const drop = { y: 9, v: 0, on: false, landed: false };
  let visible = true, raf = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (drop.on && !drop.landed) {
      drop.v += (-drop.y * 90 - drop.v * 9) * dt; drop.y += drop.v * dt;
      if (Math.abs(drop.y) < 0.002 && Math.abs(drop.v) < 0.02) { drop.y = 0; drop.landed = true; }
    }
    pet.position.y = drop.y;
    chain.position.y = H / 2 + 0.38 + drop.y;
    if (!spin.drag) { spin.v *= 0.94; spin.y += spin.v; spin.y += (-0.35 + Math.sin(now / 2600) * 0.22 - spin.y) * 0.012; }
    spin.tiltX += (spin.tx - spin.tiltX) * 0.06; spin.tiltY += (spin.ty - spin.tiltY) * 0.06;
    pet.rotation.set(spin.tiltX, spin.y + spin.tiltY, 0);
    chain.rotation.y = pet.rotation.y;
    // keychain pendulum
    swing.v += (-swing.a * 18 - swing.v * 2.2) * dt + (drop.on && !drop.landed ? drop.v * 0.004 : 0);
    swing.a += swing.v * dt;
    swing.vb += (-swing.b * 14 - swing.vb * 1.8) * dt + spin.v * 0.02; swing.b += swing.vb * dt;
    links.forEach((l, i) => { l.rotation.z = swing.a * (0.6 + i * 0.12); l.rotation.x = swing.b * 0.5; });
    buttons.forEach((b) => {
      const d = b.userData; d.press *= 0.82;
      b.position.copy(d.rest).addScaledVector(d.normal, -0.09 * d.press);
      b.material.emissiveIntensity = 0.08 + d.press * 0.5;
    });
    if (state.mood !== 'idle' && now > state.until) state.mood = 'idle';
    drawLCD(now);
    renderer.render(scene, camera);
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  // render once (hidden) so the first visible frame is ready
  pet.position.y = drop.y;
  renderer.render(scene, camera);

  return {
    enter() {
      drop.on = true;
      setTimeout(() => play('keychain-catch', 0.8), 380);
      swing.v = 1.6;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    setVisible(v) {
      visible = v;
      if (v && !raf && drop.on) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
  };
}
