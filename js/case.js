import Lenis from 'lenis';
import { person, projects } from './data.js';
import { play, unlock, isOn, setOn, onChange, finePointer } from './sound.js';
import { scramble, prime, sizeRange, applyFit, fontsReady } from './text.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) if (k != null) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
};

const slug = new URLSearchParams(location.search).get('p') || projects[0].slug;
const i = Math.max(0, projects.findIndex((p) => p.slug === slug));
const p = projects[i];
document.title = `${p.title} | ${person.first} ${person.last}`;

// Sample chapters — replace with your own story for each project.
const chapters = [
  { id: 'overview', label: 'Overview', title: 'The short version', subs: [
    ['problem', 'Problem', `People arrived with a rough idea and left with a pile of tabs. ${p.client} needed one place to go from “maybe” to “booked” without losing context.`],
    ['goal', 'Goal', 'Make the first useful answer appear sooner, and make every next step obvious from where you already are.'],
    ['role', 'My role', `${p.meta[1][1]}. I led research synthesis, the interaction model, and built the HTML prototypes the team tested with.`],
  ] },
  { id: 'context', label: 'Context', title: 'Where people got stuck', subs: [
    ['signals', 'What we saw', 'Sessions showed people comparing the same three options in different places. Most drop-off happened right after the first result, not at payment.'],
    ['constraints', 'Constraints', 'Two platforms, one design system, and partners who owned half of the data on screen.'],
  ] },
  { id: 'design', label: 'Design', title: 'One card, many jobs', subs: [
    ['card', 'The card', 'We designed a single card that could compare, explain and hand off. Other teams later reused it with their own content.'],
    ['states', 'The awkward states', 'Sold out, price changed, partner timeout. I prototyped each one in HTML so engineers could click through them before writing a line of production code.'],
  ] },
  { id: 'outcome', label: 'Outcome', title: 'What changed', subs: [
    ['results', 'Results', p.meta[3][1] + '.'],
    ['next', 'What I’d do next', 'Measure the second visit, not just the first booking. Repeat use is where this pattern pays off.'],
  ] },
];

function build() {
  const main = $('#case');
  const lines = p.lines;
  main.append(
    h('section', { class: 'cs-wrap cs-head' },
      h('p', { class: 'cs-context' }, h('i'), `${p.client} · ${p.meta[2][1]}`),
      h('h1', { class: 'cs-title', 'aria-label': p.title, id: 'cs-title' }, lines.map((l) => h('span', { 'data-fit': l, 'aria-hidden': 'true' }, h('span', { 'data-t': '' }, l.toUpperCase())))),
      h('span', { class: 'cs-scroll' }, 'Scroll ', h('span', { 'aria-hidden': 'true' }, '↓'))),
    h('div', { class: 'cs-wrap' }, h('div', { class: 'cs-hero' }, h('img', { src: p.cover, alt: `${p.title} cover` }))),
    h('div', { class: 'cs-wrap' }, h('dl', { class: 'cs-meta' }, p.meta.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
    h('div', { class: 'cs-wrap' }, chapters.map((c, n) => h('section', { class: 'cs-section', id: c.id },
      h('p', { class: 'cs-label' }, `${String(n + 1).padStart(2, '0')} — ${c.label}`),
      h('div', { class: 'cs-body' },
        h('h2', {}, c.title),
        c.subs.map(([id, t, body], k) => [
          h('h3', { id: `${c.id}-${id}` }, `${n + 1}.${k + 1} ${t}`),
          h('p', {}, body),
          n === 0 && k === 0 ? h('div', { class: 'cs-stats' }, h('div', { class: 'cs-stat' }, h('b', { 'data-count': '48' }, '0'), h('span', {}, '% before')), h('div', { class: 'cs-stat' }, h('b', { 'data-count': '77' }, '0'), h('span', {}, '% after')), h('div', { class: 'cs-stat' }, h('b', { 'data-count': '3' }, '0'), h('span', {}, 'teams reused it'))) : null,
          n === 1 && k === 0 ? h('figure', { class: 'cs-figure' }, h('img', { src: projects[(i + 1) % projects.length].cover, alt: '', loading: 'lazy' }), h('figcaption', {}, 'Fig. 1 — Early flow map, sample image')) : null,
          n === 2 && k === 0 ? h('div', { class: 'cs-ba', style: '--x:50%' },
            h('img', { src: p.cover, alt: 'Before' }), h('div', { class: 'cs-ba-after', style: 'position:absolute;inset:0' }, h('img', { src: p.cover, alt: 'After' })),
            h('span', { class: 'cs-ba-tag', style: 'left:12px' }, 'Before'), h('span', { class: 'cs-ba-tag', style: 'right:12px' }, 'After'),
            h('span', { class: 'cs-ba-handle' }), h('input', { type: 'range', min: '0', max: '100', value: '50', 'aria-label': 'Compare before and after' })) : null,
          n === 2 && k === 1 ? h('div', { class: 'cs-callout' }, h('span', { class: 'cs-k' }, 'Note'), h('p', {}, 'Every edge case got a clickable state. It cut review rounds roughly in half.')) : null,
        ]))))),
    h('section', { class: 'cs-wrap cs-more' },
      h('p', { class: 'cs-sign' }, `${person.first} ${person.last}`, h('br'), h('span', {}, person.title.join(' '))),
      h('div', { class: 'cs-cards' }, [1, 2, 3].map((d) => { const q = projects[(i + d) % projects.length]; return h('a', { class: 'cs-card', href: `case.html?p=${q.slug}` }, h('div', { class: 'cs-card-img' }, h('img', { src: q.cover, alt: '', loading: 'lazy' })), h('p', {}, h('span', {}, q.title), h('span', { 'aria-hidden': 'true' }, '↗'))); }))),
    h('footer', { class: 'cs-wrap cs-touch', id: 'contact' },
      h('h2', {}, 'Get in touch'),
      h('nav', {}, h('a', { href: `mailto:${person.email}` }, person.email, ' ↗'), h('a', { href: person.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn ↗'), h('a', { href: './' }, '← All work'))),
  );
  $('#toc').append(h('ol', {}, chapters.map((c, n) => h('li', {},
    h('a', { href: `#${c.id}`, 'data-sec': c.id }, h('span', {}, String(n + 1)), c.label),
    h('ol', {}, c.subs.map(([id, t], k) => h('li', {}, h('a', { href: `#${c.id}-${id}` }, h('span', {}, `${n + 1}.${k + 1}`), t))))))));
}

function fitTitle() {
  const t = $('#cs-title'); const spans = $$(':scope > span', t);
  const cs = getComputedStyle(t.parentElement);
  const W = (t.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * (innerWidth >= 1024 ? 0.82 : 1);
  const [lo, hi] = sizeRange(spans.map((s) => s.dataset.fit.toUpperCase()), W);
  const size = Math.min(lo, hi, innerHeight * 0.32 / spans.length);
  applyFit(spans, size, Math.min(W, size * 999));
}

async function boot() {
  build();
  try { $('#signature').innerHTML = await (await fetch('assets/signature.svg')).text(); } catch {}
  await fontsReady();
  fitTitle();
  $$('[data-t]').forEach((s, k) => { prime(s); scramble(s, null, { start: 200 + k * 120, step: 40 }); });

  const lenis = new Lenis({ lerp: 0.1 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);

  // Sound
  const sync = () => $$('.sound-toggle').forEach((b) => { const on = isOn(); b.innerHTML = on ? '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/></svg>'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); });
  sync(); onChange(sync);
  $$('.sound-toggle').forEach((b) => b.addEventListener('click', () => { setOn(!isOn()); unlock(); play('ui-press'); }));
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || !finePointer()) return; const t = e.target.closest('a, button'); if (t && !t.contains(e.relatedTarget)) play('ui-hover', 0.5); });

  // TOC
  const btn = $('#toc-btn'), toc = $('#toc');
  const setOpen = (o) => { btn.setAttribute('aria-expanded', String(o)); toc.hidden = !o; play(o ? 'ui-select' : 'ui-tick'); };
  btn.addEventListener('click', () => setOpen(toc.hidden));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !toc.hidden) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { offset: -90, duration: 1.4 }); if (!toc.hidden) setOpen(false);
  });

  // Before / after
  $$('.cs-ba').forEach((ba) => ba.querySelector('input').addEventListener('input', (e) => ba.style.setProperty('--x', `${e.target.value}%`)));

  // Count-up stats
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach((el) => io.observe(el));

  // Progress + current section
  const pct = $('#cs-pct'), cur = $('#toc-current');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    pct.textContent = `${Math.round((scrollY / Math.max(1, max)) * 100)}%`;
    let name = '';
    for (const c of chapters) { const el = document.getElementById(c.id); if (el.getBoundingClientRect().top < innerHeight * 0.4) name = c.label; }
    if (cur.textContent !== name) { cur.textContent = name; $$('#toc a[data-sec]').forEach((a) => a.toggleAttribute('aria-current', a.textContent.endsWith(name) && !!name)); }
  };
  lenis.on('scroll', onScroll); onScroll();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fitTitle, 80); });
}
boot();
