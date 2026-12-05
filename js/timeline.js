// About: pinned horizontal timeline. 3D cartridges ride above an HTML track.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { play } from './sound.js';

const SHELL = { cream: '#e9e5da', gray: '#c3c9cf', dark: '#4d5058', blue: '#cbd5e4' };
const LABEL_INK = '#e3e6e3';

function labelTexture(item) {
  const W = 1504, H = 800, X = 84;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  if (Array.isArray(item.screen)) {
    const s = document.createElement('canvas'); s.width = 2; s.height = 2;
    const sc = s.getContext('2d'); item.screen.forEach((col, i) => { sc.fillStyle = col; sc.fillRect(i % 2, i >> 1, 1, 1); });
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(s, 0, 0, 2, 2, -376, -200, W * 1.5, H * 1.5);
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(0,0,0,.1)'); g.addColorStop(1, 'rgba(0,0,0,.62)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  } else {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, item.screen); g.addColorStop(1, item.deep ?? item.screen);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  c.fillStyle = LABEL_INK; c.textBaseline = 'alphabetic';
  c.font = '46px "tronica-mono", monospace'; c.textAlign = 'left'; c.fillText(item.when.toUpperCase(), X, 118);
  c.font = '700 100px tiktok, sans-serif';
  let size = Math.min(250, 133600 / c.measureText('Brightside').width);
  c.font = `700 ${size}px tiktok, sans-serif`;
  const m = c.measureText(item.name).width; if (m > 1336) size *= 1336 / m;
  c.font = `700 ${size}px tiktok, sans-serif`; c.fillText(item.name, X - size * 0.02, 560);
  c.font = '42px "tronica-mono", monospace'; c.fillText(item.role.toUpperCase(), X, 722);
  c.textAlign = 'right'; c.fillText(item.place.toUpperCase(), 1420, 722);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function rrect(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}
function slab(w, h, d, r, mat, bevel = 0.04) {
  const g = new THREE.ExtrudeGeometry(rrect(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -d / 2);
  return new THREE.Mesh(g, mat);
}
// Cartridge model in units: 2.6 wide, ~2.0 tall.
function buildCartridge(item) {
  const grp = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: SHELL[item.shell] || SHELL.cream, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5 });
  const base = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(SHELL[item.shell] || SHELL.cream).multiplyScalar(0.88), roughness: 0.6 });
  const rim = new THREE.MeshPhysicalMaterial({ color: item.rim, roughness: 0.35, clearcoat: 0.6 });
  const body = slab(2.6, 1.62, 0.34, 0.12, shell); body.position.y = 0.2; grp.add(body);
  const bezel = slab(2.36, 1.32, 0.06, 0.08, rim, 0.02); bezel.position.set(0, 0.22, 0.2); grp.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.19), new THREE.MeshPhysicalMaterial({ map: labelTexture(item), emissive: '#ffffff', emissiveIntensity: 0.18, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }));
  screen.material.emissiveMap = screen.material.map;
  screen.position.set(0, 0.22, 0.255); grp.add(screen);
  const foot = slab(2.36, 0.42, 0.44, 0.06, base); foot.position.set(0, -0.78, 0.0); grp.add(foot);
  for (let i = 0; i < 18; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.04), base);
    rib.position.set(-0.98 + i * 0.115, -0.9, 0.25); grp.add(rib);
  }
  return grp;
}

export function initTimeline(section, items, about) {
  const frame = section.querySelector('.about-tl-frame');
  const stage = section.querySelector('.about-tl-stage');
  const track = section.querySelector('.atl-track');
  const line = track.querySelector('.atl-line');
  const tip = track.querySelector('.atl-tip');
  const nodes = [...track.querySelectorAll('.atl-item')];
  const head = track.querySelector('.atl-head');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const keyL = new THREE.DirectionalLight(0xffffff, 1.6); keyL.position.set(-3, 5, 6); scene.add(keyL);
  const blue = new THREE.DirectionalLight(0x3d63ff, 1.2); blue.position.set(4, -2, -3); scene.add(blue);
  const camera = new THREE.PerspectiveCamera(18, 1, 1, 400);
  const carts = items.map((it) => { const c = buildCartridge(it); scene.add(c); return c; });

  const L = { vw: 1, vh: 1, cartW: 0, spacing: 0, x0: 0, trackW: 0, lineY: 0, cartTop: 0, cartBot: 0, wpp: 0 };
  function layout() {
    const vw = frame.clientWidth, vh = frame.clientHeight;
    L.vw = vw; L.vh = vh;
    L.cartW = Math.min(vw * 0.235, vh * 0.52);
    L.spacing = Math.max(L.cartW * 1.18, vw * 0.3);
    L.lineY = vh * 0.64;
    const headW = Math.min(440, vw * 0.28);
    head.style.left = '56px'; head.style.top = `${L.lineY + 28}px`; head.style.width = `${headW}px`;
    L.x0 = 56 + headW + 80 + L.cartW / 2;
    const cartH = L.cartW * (2.0 / 2.6);
    L.cartTop = L.lineY - 0.12 * vh - cartH; L.cartBot = L.cartTop + cartH;
    nodes.forEach((n, i) => {
      const cx = L.x0 + i * L.spacing;
      n.style.left = `${cx - L.cartW / 2}px`; n.style.width = `${L.cartW}px`;
      const stem = n.querySelector('.atl-stem'), dot = n.querySelector('.atl-dot'), copy = n.querySelector('.atl-copy');
      stem.style.top = `${L.cartBot - 6}px`; stem.style.height = `${L.lineY - L.cartBot + 6}px`;
      dot.style.top = `${L.lineY}px`;
      copy.style.top = `${L.lineY + 28}px`; copy.style.left = '0px'; copy.style.width = `${Math.min(L.spacing - 48, Math.max(L.cartW * 1.35, 340))}px`;
    });
    L.trackW = L.x0 + (items.length - 1) * L.spacing + L.cartW / 2 + Math.max(160, vw * 0.22);
    track.style.width = `${L.trackW}px`;
    line.style.top = `${L.lineY}px`; line.style.left = '56px';
    tip.style.top = `${L.lineY}px`;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.position.set(0, 0, 60);
    camera.updateProjectionMatrix();
    L.wpp = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z) / vh;
    const s = (L.cartW * L.wpp) / 2.6;
    carts.forEach((c) => c.scale.setScalar(s));
    update(true);
  }

  let p = 0, shownMax = -1, vel = 0, lastP = 0, raf = 0, active = false;
  const reveal = (i) => {
    const n = nodes[i]; if (!n || n.classList.contains('is-shown')) return;
    n.classList.add('is-shown');
    n.querySelector('.atl-stem').style.transform = 'scaleY(1)';
    n.querySelector('.atl-dot').style.transform = 'translate(-50%,-50%) scale(1)';
    play('ui-select', 0.7);
  };
  function progress() {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - frame.offsetHeight;
    return Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  }
  function update(force) {
    const np = progress();
    if (!force && Math.abs(np - p) < 1e-5 && Math.abs(vel) < 1e-4) return false;
    vel += ((np - lastP) * 60 - vel) * 0.2; lastP = np; p = np;
    const shift = -p * Math.max(0, L.trackW - L.vw);
    track.style.transform = `translate3d(${shift}px,0,0)`;
    // the line grows towards a point 70% across the viewport
    const tipX = Math.min(L.trackW - 120, -shift + L.vw * (0.36 + 0.4 * Math.min(1, p * 3)));
    line.style.width = `${Math.max(0, tipX - 56)}px`;
    tip.style.left = `${tipX}px`;
    nodes.forEach((n, i) => { if (tipX >= L.x0 + i * L.spacing) reveal(i); });
    head.classList.toggle('is-shown', p >= 0 || true);
    carts.forEach((c, i) => {
      const sx = L.x0 + i * L.spacing + shift;
      const sy = (L.cartTop + L.cartBot) / 2;
      c.position.set((sx - L.vw / 2) * L.wpp, -(sy - L.vh / 2) * L.wpp, 0);
      const fromCenter = (sx - L.vw / 2) / L.vw;
      c.rotation.set(-0.075 + vel * 0.6, -0.07 - fromCenter * 0.35, 0.015 + Math.sin(performance.now() / 1400 + i) * 0.012);
      c.position.y += Math.sin(performance.now() / 1100 + i * 1.3) * 0.03 * c.scale.x;
    });
    renderer.render(scene, camera);
    return true;
  }
  const loop = () => { update(true); raf = active ? requestAnimationFrame(loop) : 0; };
  const io = new IntersectionObserver((es) => { active = es[es.length - 1].isIntersecting; if (active && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '100px' });
  io.observe(section);
  const ro = new ResizeObserver(layout); ro.observe(frame);
  section._observers = [io, ro];
  document.fonts.ready.then(() => { carts.forEach((c, i) => { const s = c.children[2]; s.material.map = s.material.emissiveMap = labelTexture(items[i]); s.material.needsUpdate = true; }); layout(); });
  layout();
}
