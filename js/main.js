import Lenis from 'lenis';
import { person, projects, about, timeline } from './data.js';
import { play, unlock, isOn, setOn, onChange, finePointer } from './sound.js';
import { scramble, prime, autoScramble, sizeRange, applyFit, METRICS, fontsReady, reduced } from './text.js';
import { initSilk } from './silk.js';
import { initCovers } from './covers.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) if (k != null) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
};
const isDesktop = () => innerWidth >= 1024;
const pad2 = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------------- Clock ---------------- */
const timeString = () => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: person.tz }).format(new Date()).toUpperCase();

/* ---------------- Signature ---------------- */
async function buildSignature() {
  const host = $('#signature');
  try {
    host.innerHTML = await (await fetch('assets/signature.svg')).text();
  } catch { host.textContent = `${person.first} ${person.last}`; }
  const paths = $$('path', host);
  let t = 0;
  paths.forEach((p, i) => {
    let len = 60; try { len = p.getTotalLength(); } catch {}
    const d = clamp(len / 420, 0.08, 0.5);
    p.style.setProperty('--d', `${d}s`); p.style.setProperty('--delay', `${t}s`);
    t += d * 0.92 + (i ? 0.02 : 0);
  });
  return t;
}

/* ---------------- Sound toggles ---------------- */
const SPEAKER_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
const SPEAKER_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/></svg>';
function syncSound() {
  $$('.sound-toggle').forEach((b) => {
    const on = isOn();
    b.innerHTML = on ? SPEAKER_ON : SPEAKER_OFF;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    b.title = on ? 'Sound on' : 'Sound off';
  });
}

/* ---------------- Hero type ---------------- */
function buildHero() {
  const host = $('#hgt');
  const block = (cls, tag, words, label) => {
    const el = h(tag, { class: 'hgt-i-block', 'aria-label': label },
      words.map((w) => h('span', { 'data-fit': w, 'aria-hidden': 'true' }, h('span', { 'data-hero': '' }, w))));
    return h('div', { class: `hgt-i-col ${cls}` }, el);
  };
  host.append(
    block('hgt-i-l', 'h1', [person.first, person.last], `${person.first} ${person.last}, ${person.title.join(' ')}`),
    block('hgt-i-r', 'p', person.title, null),
  );
  $$('[data-hero]', host).forEach(prime);
}
function fitHero() {
  const host = $('#hgt');
  const cols = $$('.hgt-i-col', host);
  const blocks = cols.map((c) => ({ col: c, spans: $$('.hgt-i-block > span', c) }));
  const lh = 0.76, { asc, desc, cap } = METRICS;
  blocks.forEach((b) => { b.texts = b.spans.map((s) => s.dataset.fit.toUpperCase()); b.width = b.col.clientWidth; [b.lo, b.hi] = sizeRange(b.texts, b.width); b.k = (b.texts.length - 1) * lh + cap; });
  if (isDesktop()) {
    const vh = host.clientHeight, band0 = vh / 3, u = vh / 3;
    const r = Math.max(...blocks.map((b) => b.lo * b.k)), i = Math.min(...blocks.map((b) => b.hi * b.k));
    const f = r <= i ? Math.min(i, Math.max(r, u)) : i;
    blocks.forEach((b) => {
      const size = f / b.k;
      applyFit(b.spans, size, b.width);
      const off = size * ((lh + asc - desc) / 2 - cap);
      b.col.style.top = `${band0 + (u - f) / 2 - off}px`;
      b.col.style.bottom = '';
    });
  } else {
    blocks.forEach((b) => { b.col.style.top = ''; applyFit(b.spans, Math.min(b.lo, b.hi), b.width); });
  }
}

/* ---------------- Guide grid ---------------- */
function drawGuide() {
  const svg = $('#guide-svg');
  const w = innerWidth, hh = innerHeight;
  svg.setAttribute('viewBox', `0 0 ${w} ${hh}`);
  if (w < 1024) { svg.innerHTML = ''; return; }
  const e = 56, cw = (w - 2 * e) / 3;
  const xs = [e, e + cw, e + 2 * cw, w - e].map(Math.round), ys = [hh / 3, (2 * hh) / 3].map(Math.round);
  let s = '';
  xs.forEach((x) => { s += `<line x1="${x + 0.5}" y1="0" x2="${x + 0.5}" y2="${hh}" stroke="#ffffff" stroke-opacity=".1"/>`; });
  ys.forEach((y) => { s += `<line x1="0" y1="${y + 0.5}" x2="${w}" y2="${y + 0.5}" stroke="#ffffff" stroke-opacity=".1"/>`; });
  xs.forEach((x) => ys.forEach((y) => { s += `<path d="M${x - 5} ${y + 0.5}h11M${x + 0.5} ${y - 5}v11" stroke="#ffffff" stroke-opacity=".45"/>`; }));
  svg.innerHTML = s;
}

/* ---------------- Selected work ---------------- */
function buildWork() {
  const sec = $('#selected-work');
  const n = projects.length;
  const rail = h('aside', { class: 'wr-rail' },
    h('div', { class: 'wr-col' },
      h('div', { class: 'wr-row wr-top' }, h('span', { class: 'wr-mid', 'data-scramble': '' }, 'Selected work'), h('span', {}, h('span', { id: 'wr-idx' }, '01'), h('span', { class: 'wr-dim' }, ` / ${pad2(n)}`))),
      h('div', { class: 'wr-title-slot wr-band1' }, h('h2', { class: 'wr-title', id: 'wr-title' })),
      h('div', { class: 'wr-band2' }, h('p', { class: 'wr-summary', id: 'wr-summary' }), h('dl', { class: 'wr-meta', id: 'wr-meta' })),
      h('div', { class: 'wr-band3' }, h('div', { class: 'wr-ways', id: 'wr-ways' })),
    ));
  const covers = h('div', { class: 'wr-covers' }, projects.map((p, i) =>
    h('article', { class: 'wr-slot', 'data-i': i },
      h('a', { class: 'wr-link', href: p.ctas[0][1], 'aria-label': `${p.title}, ${p.client}` },
        h('div', { class: 'wr-frame', 'aria-hidden': 'true' }, h('img', { class: 'wr-cover', src: p.cover, alt: '', loading: i ? 'lazy' : 'eager', decoding: 'async' })),
        h('span', { class: 'wr-caption' }, h('span', {}, p.title), h('span', { class: 'wr-dim' }, p.client))))));
  sec.append(h('div', { class: 'wr-grid' }, rail, covers));

  const mob = $('#mobile-work');
  mob.append(h('h2', {}, 'Selected work'), h('div', { class: 'mobile-work-list' }, projects.map((p) =>
    h('a', { class: 'mobile-work-link', href: p.ctas[0][1] },
      h('div', { class: 'mobile-work-cover' }, h('img', { src: p.cover, alt: '', loading: 'lazy' })),
      h('div', { class: 'mobile-work-copy' }, h('h3', {}, p.title), h('span', { class: 'mobile-work-company' }, p.client), h('p', {}, p.mobile),
        h('span', { class: 'mobile-work-open' }, 'View case ', h('span', { 'aria-hidden': 'true' }, '↗')))))));
}

let current = -1;
function setProject(i, { silent = false } = {}) {
  if (i === current) return;
  const dir = i > current ? 'down' : 'up';
  current = i;
  const p = projects[i];
  if (!silent) play(`scroll-${dir}`, 0.9);
  $$('.wr-slot').forEach((s, j) => s.classList.toggle('is-current', j === i));
  const idx = $('#wr-idx'); scramble(idx, pad2(i + 1), { start: 0, step: 40 });
  const title = $('#wr-title');
  title.setAttribute('aria-label', p.title);
  title.replaceChildren(...p.lines.map((l) => h('span', { 'aria-hidden': 'true', 'data-fit': l }, h('span', {}, l.toUpperCase()))));
  fitRailTitle();
  $$('#wr-title > span > span').forEach((s, k) => scramble(s, null, { start: 60 + k * 120, step: 28 }));
  scramble($('#wr-summary'), p.summary, { start: 100, step: 6 });
  const meta = $('#wr-meta');
  meta.replaceChildren(...p.meta.map(([k, v, hl]) => h('div', {}, h('dt', {}, k), h('dd', {}, hl ? h('span', { class: 'wr-status-highlight' }, h('span', {}, v)) : h('span', {}, v)))));
  $$('dd > span', meta).forEach((s, k) => scramble(s.classList.contains('wr-status-highlight') ? s.firstChild : s, null, { start: 160 + k * 60, step: 14 }));
  const ways = $('#wr-ways');
  ways.replaceChildren(...p.ctas.map(([label, href, out]) => h('a', { class: `wr-cta${out ? ' wr-cta--out' : ''}`, href, ...(out ? { target: '_blank', rel: 'noopener' } : {}) }, h('span', {}, label), ' ', h('span', { 'aria-hidden': 'true' }, '↗'))));
  $$('a > span:first-child', ways).forEach((s) => scramble(s, null, { start: 220, step: 30 }));
}
function fitRailTitle() {
  const title = $('#wr-title'); if (!title) return;
  const spans = $$(':scope > span', title); if (!spans.length) return;
  const slot = title.parentElement;
  const W = slot.clientWidth, maxH = slot.clientHeight;
  const [lo, hi] = sizeRange(spans.map((s) => s.dataset.fit.toUpperCase()), W);
  let size = Math.min(lo, hi);
  if (spans.length * 0.98 * size > maxH) size = maxH / (spans.length * 0.98);
  applyFit(spans, size, W);
  // trim the line box so caps sit flush with the band edges
  const { asc, desc, cap } = METRICS;
  title.style.marginTop = `${-size * ((0.98 + asc - desc) / 2 - cap)}px`;
  title.style.marginBottom = `${-size * ((0.98 - asc + desc) / 2)}px`;
}
function trackProject() {
  if (innerWidth < 1280) return;
  const mid = innerHeight / 2;
  let best = 0, bd = Infinity;
  $$('.wr-slot').forEach((s, i) => { const r = s.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
  setProject(best);
}

/* Depixelate covers as they enter */
function pixelReveal(img) {
  if (reduced) return;
  const frame = img.parentElement;
  const cv = h('canvas', { class: 'wr-pix' });
  frame.append(cv);
  const go = () => {
    const w = frame.clientWidth, hh = frame.clientHeight;
    cv.width = w; cv.height = hh;
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const iw = img.naturalWidth || 1600, ih = img.naturalHeight || 1600, sc = Math.max(w / iw, hh / ih);
    const dw = iw * sc, dh = ih * sc, dx = (w - dw) / 2, dy = (hh - dh) / 2;
    const steps = [6, 12, 24, 48, 96, 0];
    const tmp = document.createElement('canvas'); const t = tmp.getContext('2d');
    img.style.opacity = '0';
    steps.forEach((s, k) => setTimeout(() => {
      if (!s) { img.style.opacity = ''; cv.remove(); return; }
      const cols = s, rows = Math.max(1, Math.round(s * hh / w));
      tmp.width = cols; tmp.height = rows;
      t.drawImage(img, dx / w * cols, dy / hh * rows, dw / w * cols, dh / hh * rows);
      c.clearRect(0, 0, w, hh); c.drawImage(tmp, 0, 0, w, hh);
    }, k * 85));
  };
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
  }, { threshold: 0.15 });
  io.observe(frame);
}

/* ---------------- About ---------------- */
function buildAbout() {
  const sec = $('#about');
  sec.style.setProperty('--atl-steps', '4.75');
  const items = timeline.map((t) => h('div', { class: 'atl-item' },
    h('span', { class: 'atl-stem' }), h('span', { class: 'atl-dot' }),
    h('div', { class: 'atl-copy' },
      h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in' }, h('p', { class: 'atl-caps atl-ink-2' }, `${t.when} · ${t.place}`.toUpperCase()))),
      h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in', style: 'transition-delay:.06s' }, h('p', { class: 'atl-title' }, t.title))),
      h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in', style: 'transition-delay:.12s' }, h('p', { class: 'atl-caps' }, t.role.toUpperCase()))),
      h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in', style: 'transition-delay:.18s' }, h('p', { class: 'atl-did' }, t.did))),
    )));
  const head = h('div', { class: 'atl-head is-shown' },
    h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in' }, h('p', { class: 'atl-lead' }, about.lead))),
    h('div', { class: 'atl-rl' }, h('div', { class: 'atl-rl-in', style: 'transition-delay:.1s' }, h('p', { class: 'atl-caps' }, about.period, h('br'), h('span', { class: 'atl-ink-3' }, about.periodSub)))));
  sec.append(
    h('div', { class: 'about-tl-frame' }, h('div', { class: 'about-tl-stage', 'aria-hidden': 'true' },
      h('div', { class: 'atl-track' }, h('span', { class: 'atl-line' }), h('span', { class: 'atl-tip' }), head, items))),
    h('div', { class: 'sr-only' }, h('h2', {}, 'About'), h('p', {}, about.lead), h('p', {}, about.body),
      h('ol', {}, timeline.map((t) => h('li', {}, `${t.when}, ${t.place}: ${t.title}, ${t.role}. ${t.did}`)))),
  );
  const list = $('#about-list');
  list.append(
    h('h2', { class: 'atl-section-title' }, 'About'),
    h('p', { class: 'atl-lead' }, about.lead),
    h('p', { class: 'atl-body' }, about.body),
    h('p', { class: 'atl-caps atl-period' }, about.period, h('br'), h('span', { class: 'atl-ink-3' }, about.periodSub)),
    h('ol', {}, timeline.map((t) => h('li', {},
      h('p', { class: 'atl-caps atl-ink-2' }, `${t.when} · ${t.place}`.toUpperCase()),
      h('p', { class: 'atl-title' }, t.title),
      h('p', { class: 'atl-caps' }, t.role.toUpperCase()),
      h('p', { class: 'atl-did' }, t.did)))),
  );
}

/* ---------------- Contact ---------------- */
const STAR_SEED = () => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function horizonSky() {
  const r = STAR_SEED();
  const stars = Array.from({ length: 90 }, () => { const e = { x: r() * 100, y: 18 + r() * 70, z: 1 + r() * 1.6, d: r() * 6, o: 0.25 + r() * 0.6 }; e.band = e.z < 1.55 ? 0 : e.z < 2.1 ? 1 : 2; return e; });
  return h('div', { class: 'hz-sky', 'aria-hidden': 'true' },
    h('div', { class: 'hz-layer hz-air' }),
    [0, 1, 2].map((b) => h('div', { class: `hz-layer hz-stars hz-stars--${b}` }, h('div', { class: 'hz-drift' },
      stars.filter((s) => s.band === b).map((s) => h('i', { style: `left:${s.x}%;top:${s.y}%;width:${s.z}px;height:${s.z}px;opacity:${s.o};animation-delay:${-s.d}s` }))))),
    h('div', { class: 'hz-layer hz-near' }, h('div', { class: 'hz-drift' }, h('b', { class: 'hz-glow' }))));
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 1800);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText(person.email); toast('Email copied'); play('success'); }
  catch { location.href = `mailto:${person.email}`; }
}
function buildContact() {
  const f = $('#contact');
  const word = (cls, letters, offset, label) => h('h2', { class: `ct-mail ct-talk ${cls}`, ...(label ? { 'aria-label': label } : { 'aria-hidden': 'true' }) },
    h('span', { class: 'ct-mail-mask' }, h('span', { class: 'ct-mail-line', 'data-fit': letters },
      [...letters].map((c, i) => h('i', { 'data-w': offset + i, 'aria-hidden': 'true' }, c)))));
  const defs = h('svg', { class: 'ct-lcd-defs', width: 0, height: 0, 'aria-hidden': 'true', html:
    '<filter id="ct-lcd" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feFlood flood-color="#000" result="k"/>' +
    '<feImage href="data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="8" height="8" x="1" y="1" fill="white"/></svg>') + '" width="10" height="10" result="cell"/>' +
    '<feTile in="cell" result="grid"/><feComposite in="SourceGraphic" in2="grid" operator="in"/></filter>' });
  const meter = h('div', { class: 'ct-meter', 'aria-hidden': 'true' }, Array.from({ length: 12 }, () => h('b')));
  const frame = h('div', { class: 'ct-frame' },
    defs,
    h('div', { class: 'ct-bg', 'aria-hidden': 'true' }, horizonSky()),
    h('div', { class: 'ct-atmos', 'aria-hidden': 'true' }),
    word('ct-mail--left', "LET'S", 0, "Let's talk"),
    word('ct-mail--right', 'TALK', 5, null),
    h('div', { class: 'ct-stage', 'aria-hidden': 'true', id: 'kb-stage' }),
    h('div', { class: 'ct-hearts', id: 'ct-hearts', 'aria-hidden': 'true' }),
    meter,
    h('p', { class: 'ct-foot ct-foot--copy' }, `© ${person.year} ${person.first} ${person.last}`, ' · ',
      h('button', { type: 'button', onclick: copyEmail }, person.email), h('span', { class: 'ct-foot-more' }, ' · Built with care in ' + person.city)),
    h('p', { class: 'ct-foot ct-foot--clock', id: 'ct-clock' }),
    h('p', { class: 'ct-status', 'aria-live': 'polite' }, h('span', { class: 'ct-status-in', id: 'ct-status' })),
    h('div', { class: 'ct-row' },
      h('div', { class: 'ct-links' }, h('a', { href: '#selected-work', 'data-goto': 'selected-work' }, 'Works'), h('a', { href: person.resume }, 'Résumé'), h('a', { href: person.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn')),
      h('button', { type: 'button', 'data-goto': 'top' }, 'Back to top ↑')),
  );
  f.append(frame);

  const m = $('#mobile-contact');
  m.append(
    h('h2', {}, 'Let’s talk.'),
    h('p', {}, 'For product design roles and collaborations.'),
    h('a', { class: 'mobile-contact-email', href: `mailto:${person.email}` }, person.email, h('span', { 'aria-hidden': 'true' }, '↗')),
    h('nav', { 'aria-label': 'Contact links' },
      h('a', { href: person.resume }, 'Résumé', h('span', { 'aria-hidden': 'true' }, '↗')),
      h('a', { href: person.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn', h('span', { 'aria-hidden': 'true' }, '↗'))),
    h('div', { class: 'mobile-contact-bottom' }, h('span', {}, `${person.first} ${person.last} © ${person.year}`), h('button', { type: 'button', 'data-goto': 'top' }, 'Back to top ↑')),
  );
}
function fitContact() {
  const words = $$('#contact .ct-mail');
  if (!words.length || !isDesktop()) return;
  const lines = words.map((w) => w.querySelector('.ct-mail-line'));
  const W = words[0].clientWidth;
  const ranges = lines.map((l) => sizeRange([l.dataset.fit], W));
  const vh = $('#contact .ct-frame').clientHeight;
  let size = Math.min(Math.max(...ranges.map((r) => r[0])), ...ranges.map((r) => r[1]));
  size = Math.min(size, vh * 0.26);
  applyFit(lines, size, W);
  const capH = size * METRICS.cap;
  const top = vh * 0.5 - capH / 2;
  const off = size * ((0.82 + METRICS.asc - METRICS.desc) / 2 - METRICS.cap);
  words.forEach((w) => { w.style.top = `${top - off}px`; });
  const fr = $('#contact .ct-frame');
  fr.style.setProperty('--ct-mail-top', `${top}px`);
  fr.style.setProperty('--ct-mail-bottom', `${top + capH}px`);
}
function status(msg, keep) {
  const s = $('#ct-status'); if (!s) return;
  const n = s.cloneNode(); n.textContent = msg; s.replaceWith(n);
  clearTimeout(status.t);
  if (!keep) status.t = setTimeout(() => status(KEY_HINT_TEXT, true), 2600);
}
let KEY_HINT_TEXT = 'W · R · L · ↵';
function hearts() {
  const box = $('#ct-hearts'); if (!box) return;
  for (let i = 0; i < 10; i++) {
    const s = h('span', { class: 'ct-heart', html: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.1C.8 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.7 0 5.9 3.9 4.3 7.4C19.5 16.4 12 21 12 21z"/></svg>' });
    s.style.left = '58%'; s.style.top = '52%';
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 420}px`); s.style.setProperty('--dy', `${-120 - Math.random() * 260}px`); s.style.setProperty('--r', `${(Math.random() - 0.5) * 60}deg`);
    s.style.animationDelay = `${i * 40}ms`;
    box.append(s); setTimeout(() => s.remove(), 2200);
  }
}
function typeLetters() {
  const letters = $$('#contact .ct-mail i');
  const meter = $$('#contact .ct-meter b');
  letters.forEach((l) => l.classList.remove('on', 'ct-caret'));
  letters.forEach((l, i) => setTimeout(() => {
    letters.forEach((x) => x.classList.remove('ct-caret'));
    l.classList.add('on', 'ct-caret');
    const word = i < 5 ? i : i - 5;
    play(`type-bubble-${word % 5}`, 0.9);
    meter.forEach((b, k) => b.classList.toggle('on', k < Math.round(((i + 1) / letters.length) * meter.length)));
  }, 260 + i * 110));
  setTimeout(() => status(KEY_HINT_TEXT, true), 260 + letters.length * 110 + 300);
}

/* ---------------- Boot ---------------- */
async function boot() {
  buildHero(); buildWork(); buildAbout(); buildContact();
  $('#chrome-where').textContent = `${person.city}, ${timeString()}`;
  $('#chrome-now').textContent = person.now;
  syncSound(); onChange(syncSound);
  $$('.sound-toggle').forEach((b) => b.addEventListener('click', () => { const on = !isOn(); setOn(on); if (on) { unlock(); play('ui-press'); } }));

  const sigT = await buildSignature();
  await fontsReady();
  fitHero(); drawGuide();
  prime($('#chrome-where')); prime($('#chrome-now'));
  $$('.chrome [data-scramble]').forEach(prime);

  // Lenis smooth scroll
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  if (!initCovers($$('.wr-frame'), { getVelocity: () => lenis.velocity })) $$('.wr-cover').forEach(pixelReveal);
  lenis.stop();
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  const goTo = (id) => {
    if (id === 'top') return lenis.scrollTo(0, { duration: 1.6 });
    const el = document.getElementById(id); if (el) lenis.scrollTo(el, { offset: id === 'selected-work' && innerWidth >= 1280 ? -innerHeight / 3 : 0, duration: 1.6 });
  };
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) { e.preventDefault(); goTo(g.dataset.goto); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) { e.preventDefault(); goTo(a.getAttribute('href').slice(1)); }
  });

  // UI sounds: hover + click
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !finePointer()) return;
    const t = e.target.closest('a, button'); if (!t || t.contains(e.relatedTarget)) return;
    if (t.closest('.entry-loader')) return;
    play('ui-hover', 0.5);
  });
  document.addEventListener('click', (e) => { const t = e.target.closest('a, button'); if (t && !t.closest('.entry-loader') && !t.classList.contains('sound-toggle')) play('ui-chime', 1); });

  // Mobile menu
  const burger = $('.burger'), menu = $('#menu');
  burger.addEventListener('click', () => { const o = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', String(o)); menu.classList.toggle('is-open', o); menu.setAttribute('aria-hidden', String(!o)); o ? lenis.stop() : lenis.start(); });
  menu.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { burger.click(); } });

  // Silk background + heavy 3D (lazy)
  const silk = initSilk($('#silk'));
  let tama = null;
  import('./tama.js').then(({ initTama }) => { tama = initTama($('#tama'), $('#hero-tama')); if (document.body.classList.contains('is-entered')) { $('#hero-tama').classList.remove('is-waiting'); tama.enter(); } }).catch((e) => console.warn('tama', e));
  let tl = false;
  const loadTimeline = () => { if (tl || !isDesktop()) return; tl = true; import('./timeline.js').then(({ initTimeline }) => initTimeline($('#about'), timeline, about)); };
  let kb = null;
  const loadKeyboard = () => {
    if (kb || !isDesktop()) return; kb = 'loading';
    import('./keyboard.js').then(({ KeyboardScene, KEY_HINT }) => {
      KEY_HINT_TEXT = KEY_HINT;
      let typed = '';
      kb = new KeyboardScene($('#kb-stage'), {
        onLand: typeLetters,
        onAction: (id) => {
          if (id === 'works') { status('→ Works'); setTimeout(() => goTo('selected-work'), 350); }
          else if (id === 'resume') { status('Opening résumé ↗'); setTimeout(() => window.open(person.resume, '_blank'), 300); }
          else if (id === 'linkedin') { status('Opening LinkedIn ↗'); setTimeout(() => window.open(person.linkedin, '_blank', 'noopener'), 300); }
          else if (id === 'hire') { copyEmail(); status('Email copied ✓'); }
          else if (id === 'heart') { hearts(); status('♥ Thanks for stopping by'); }
          else {
            const ch = id === 'i' ? 'I' : id === 'x' ? 'X' : 'U';
            typed = (typed + ch).slice(-10);
            const ok = /UIUX$|UXUI$/.test(typed);
            status(ok ? '✓ UI / UX' : `${typed}_`); if (ok) { typed = ''; play('success'); }
          }
        },
      });
      kbObserver.observe($('#contact'));
    });
  };
  const kbObserver = new IntersectionObserver(([e]) => { if (e.intersectionRatio > 0.45 && kb && kb !== 'loading') { kb.arrive(); kbObserver.disconnect(); } }, { threshold: [0, 0.45, 0.6] });

  // Scroll-driven state
  const chrome = $('#chrome'), ind = $('#scroll-ind'), hero = $('.hero');
  const hgt = $('#hgt'), tamaHost = $('#hero-tama');
  let lastTickY = 0, lastTickT = 0, lastY = 0;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    const k = clamp(y / vh, 0, 1);
    document.documentElement.style.setProperty('--silk-o', String(1 - clamp((y - vh * 0.35) / (vh * 0.75), 0, 1)));
    silk.setVisible(y < vh * 1.15);
    tama?.setVisible(y < vh * 1.05);
    hgt.style.opacity = String(1 - 0.55 * k);
    tamaHost.style.opacity = tamaHost.classList.contains('is-waiting') ? '' : String(1 - 0.55 * k);
    chrome.classList.toggle('is-away', y > vh * 0.45);
    chrome.classList.toggle('is-up', y < lastY - 2 || (chrome.classList.contains('is-up') && Math.abs(y - lastY) <= 2));
    lastY = y;
    const max = document.documentElement.scrollHeight - vh;
    ind.style.setProperty('--p', String(clamp(y / Math.max(1, max), 0, 1)));
    ind.classList.toggle('is-on', y > vh * 0.6);
    // grid fades out across the about section and the footer
    const ab = $('#about').getBoundingClientRect();
    const gf = isDesktop() ? clamp(1 - (vh - ab.top) / (vh * 0.8), 0, 1) : 1;
    document.documentElement.style.setProperty('--grid-fade', String(gf));
    const ct = $('#contact').getBoundingClientRect();
    const ground = clamp((vh - ct.top) / vh, 0, 1);
    $('#contact .ct-frame')?.style.setProperty('--ct-ground', ground.toFixed(3));
    $$('#contact .hz-layer').forEach((l) => l.style.setProperty('--hz-rise', `${(1 - ground) * 120}px`));
    trackProject();
    if (ab.top < vh * 2) loadTimeline();
    if (ct.top < vh * 2) loadKeyboard();
    // scroll ticks
    const now = performance.now();
    if (Math.abs(y - lastTickY) > 140 && now - lastTickT > 45) { play(y > lastTickY ? 'scroll-down' : 'scroll-up', 0.35); lastTickY = y; lastTickT = now; }
  };
  lenis.on('scroll', onScroll);
  addEventListener('scroll', onScroll, { passive: true });

  // Resize
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fitHero(); drawGuide(); fitRailTitle(); fitContact(); onScroll(); }, 80); });

  setInterval(() => {
    const t = timeString();
    const w = $('#chrome-where'); if (!w._scr && w.dataset.text) { w.dataset.text = `${person.city}, ${t}`; w.textContent = w.dataset.text; }
    const c = $('#ct-clock'); if (c) c.textContent = `${person.city} ${t}`;
  }, 15000);
  $('#ct-clock').textContent = `${person.city} ${timeString()}`;

  // Entry gate
  const entry = $('#entry'), word = $('#entry-word');
  [...'Enter'].forEach((c, i) => word.append(h('span', { class: 'ai-loader-letter', style: `animation-delay:${i * 0.1}s` }, c)));
  entry.classList.add('is-ready');
  const stage = $('#entry-stage'), btn = $('.entry-loader-enter');
  btn.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    entry.classList.toggle('is-hover', Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width / 2);
  });
  btn.addEventListener('pointerdown', () => entry.classList.add('is-pressing'));
  const enter = () => {
    if (document.body.classList.contains('is-entered')) return;
    unlock(); play('ready');
    entry.classList.remove('is-pressing'); entry.classList.add('is-fading');
    setTimeout(() => entry.classList.add('is-gone'), 300);
    document.body.classList.remove('is-locked'); document.body.classList.add('is-entered');
    lenis.start();
    const sig = $('#signature'); sig.classList.add('is-writing'); setTimeout(() => { sig.classList.remove('is-writing'); sig.classList.add('is-done'); }, (sigT + 0.4) * 1000);
    $$('#hgt [data-hero]').forEach((s, i) => scramble(s, null, { start: 300 + i * 90, step: 40 }));
    [$('#chrome-where'), $('#chrome-now'), ...$$('.chrome [data-scramble]')].forEach((el) => scramble(el, null, { start: 500, step: 40 }));
    autoScramble($('#selected-work'));
    setTimeout(() => play('arrival', 0.7), 250);
    $('#hero-tama').classList.remove('is-waiting');
    tama?.enter();
    setProject(0, { silent: true });
    fitContact();
    onScroll();
  };
  btn.addEventListener('click', enter);
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
  btn.focus({ preventScroll: true });
  if (location.hash || new URLSearchParams(location.search).has('skip')) enter();
  setTimeout(() => { fitContact(); fitRailTitle(); }, 50);
}

boot();
