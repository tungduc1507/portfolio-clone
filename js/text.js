// Scrambled text reveal + variable-width ("wdth" axis) line fitting.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Scramble ---------------- */
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*+-=?/<>[]{}';
const COLORS = ['#c0fe04', '#DFFF81'];
const rnd = () => CHARS[Math.floor(Math.random() * CHARS.length)];
const jobs = new Set();
let timer = null;
function tick() {
  const now = performance.now();
  for (const j of jobs) j(now);
  if (!jobs.size) { clearInterval(timer); timer = null; }
}

/**
 * Reveal an element's text letter by letter. Each letter shows random glyphs for
 * 4 × step ms, starting step ms after the previous one (40 ms tick, like the reference).
 */
export function scramble(el, text, { start = 300, step = 40, colors = false } = {}) {
  if (el._scr) el._scr();
  const value = text ?? el.dataset.text ?? el.textContent;
  el.dataset.text = value;
  el.classList.remove('scr-wait');
  if (reduced) { el.textContent = value; return Promise.resolve(); }
  const chars = [...value];
  el.textContent = '';
  const spans = chars.map((c) => {
    const s = document.createElement('span');
    s.textContent = c;
    if (c !== ' ' && c !== '\n') s.style.opacity = '0';
    el.appendChild(s);
    return s;
  });
  const T = 2 * step, E = 2 * T;
  const total = start + Math.max(0, chars.length - 1) * step + E;
  const t0 = performance.now();
  return new Promise((resolve) => {
    const job = (now) => {
      const d = now - t0 - start;
      let idx = 0;
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i], s = spans[i];
        if (c === ' ' || c === '\n') { idx++; continue; }
        const a = idx * step; idx++;
        if (d < a) { s.style.opacity = '0'; continue; }
        s.style.opacity = '';
        if (d < a + E) {
          s.textContent = rnd();
          if (colors) s.style.color = COLORS[Math.min(1, Math.floor((d - a) / T))];
        } else if (s.textContent !== c) { s.textContent = c; s.style.color = ''; }
      }
      if (now - t0 >= total) finish();
    };
    const finish = () => {
      jobs.delete(job);
      el.textContent = value;
      el._scr = null;
      resolve();
    };
    el._scr = finish;
    jobs.add(job);
    if (!timer) timer = setInterval(tick, 40);
    job(performance.now());
  });
}

/** Hide until revealed. */
export function prime(el) {
  el.dataset.text = el.dataset.text ?? el.textContent;
  el.classList.add('scr-wait');
}

/** Scramble [data-scramble] children when they enter the viewport. */
export function autoScramble(root = document, opts = {}) {
  const els = [...root.querySelectorAll('[data-scramble]')];
  els.forEach(prime);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      scramble(e.target, null, { start: 300, step: 40, ...opts });
    }
  }, { threshold: 0.1 });
  els.forEach((el) => io.observe(el));
}

/* ---------------- Width fitting ---------------- */
export const METRICS = { asc: 1.0, desc: 0.3, cap: 0.705 };
let probe = null;
const cache = new Map();
function measure(text, wdth, weight = 700) {
  const key = `${text}|${wdth}|${weight}`;
  if (cache.has(key)) return cache.get(key);
  if (!probe) {
    probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;left:-99999px;top:0;white-space:nowrap;font-family:tiktok,sans-serif;font-size:100px;letter-spacing:-.02em;text-transform:uppercase;visibility:hidden';
    document.body.appendChild(probe);
  }
  probe.style.fontVariationSettings = `"wght" ${weight}, "wdth" ${wdth}`;
  probe.textContent = text;
  const w = probe.getBoundingClientRect().width; // width at 100px
  cache.set(key, w);
  return w;
}

/** Find the wdth (75–150) that makes `text` exactly `target` px wide at `size`. */
export function wdthFor(text, size, target) {
  let lo = 75, hi = 150;
  if (measure(text, lo) * size / 100 >= target) return lo;
  if (measure(text, hi) * size / 100 <= target) return hi;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    if (measure(text, Math.round(mid * 10) / 10) * size / 100 < target) lo = mid; else hi = mid;
  }
  return Math.round(((lo + hi) / 2) * 10) / 10;
}

/** Size range (px) in which every line can be stretched to `width` by changing wdth. */
export function sizeRange(lines, width) {
  const lo = Math.max(...lines.map((t) => (100 * width) / measure(t, 150)));
  const hi = Math.min(...lines.map((t) => (100 * width) / measure(t, 75)));
  return [lo, hi];
}

export function applyFit(spans, size, width) {
  spans.forEach((s) => {
    const t = s.dataset.fit || s.textContent;
    const w = wdthFor(t.toUpperCase(), size, width);
    s.style.fontSize = `${size}px`;
    s.style.fontVariationSettings = `"wght" 700, "wdth" ${w}`;
  });
}

export const fontsReady = () => Promise.all([
  document.fonts.load('700 100px tiktok'),
  document.fonts.load('16px tronica-mono'),
  document.fonts.load('16px mono'),
]).catch(() => {});
