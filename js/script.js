/* Skills, out of 100. Font weight on the page follows the number. */
const SKILLS = {
  'Frontend': { HTML5: 80, CSS3: 70, JavaScript: 70, React: 20 },
  'Backend': { FastAPI: 80, Postgres: 71, Flask: 70, Redis: 40 },
  'AI and machine learning': { LangChain: 77, 'Machine learning': 75, TensorFlow: 60, Ollama: 60 },
  'Tools and others': { 'Responsive design': 90, Git: 85, Docker: 70, AWS: 65 },
};
const CATEGORIES = { ai: 'AI', hardware: 'Hardware', simulation: 'Simulation', web: 'Web', mobile: 'Mobile' };
const EMAIL = 'chrisdev0000@gmail.com';
const FRAMES = 64;

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const motion = document.documentElement.classList.contains('motion') && !!window.gsap && !!window.Lenis;
if (!motion) document.documentElement.classList.remove('motion');
if (window.gsap) gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- Content ---------- */
function rollLink(href, label, about) {
  const a = make('a', 'roll rule');
  a.href = href; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', `${label}: ${about}`);
  const s = make('span'); s.dataset.t = label; a.append(s);
  return a;
}

function projectRow(p, i) {
  const row = make('article', 'row');
  row.dataset.category = p.category;
  const button = make('button', 'grid');
  button.type = 'button';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', `more-${i}`);
  button.append(make('h3', '', p.title), make('span', 'stack s', p.stack), make('span', 'plus'));
  const more = make('div', 'more'); more.id = `more-${i}`;
  const inner = make('div'), grid = make('div', 'grid'), links = make('nav', 's');
  links.setAttribute('aria-label', `${p.title} links`);
  if (p.live) links.append(rollLink(p.live, 'Live demo', p.title));
  if (p.code) links.append(rollLink(p.code, 'Source code', p.title));
  grid.append(make('p', '', p.description), links);
  inner.append(grid); more.append(inner); row.append(button, more);

  button.addEventListener('click', () => {
    const open = !row.classList.contains('open');
    for (const r of $$('.row.open')) { r.classList.remove('open'); $('button', r).setAttribute('aria-expanded', 'false'); }
    row.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
  });
  // The blue wipes in from whichever edge the pointer crossed, and leaves the same way.
  const edge = e => { const b = row.getBoundingClientRect(); row.style.setProperty('--from', e.clientY < b.top + b.height / 2 ? '0%' : '100%'); };
  row.addEventListener('pointerenter', edge);
  row.addEventListener('pointerleave', edge);
  return row;
}

async function loadWork() {
  const list = $('#list');
  let projects;
  try {
    const res = await fetch('js/projects.json');
    if (!res.ok) throw new Error(res.status);
    projects = await res.json();
  } catch (err) {
    console.error('Could not load projects:', err);
    const p = make('p', '', 'The project list did not load. ');
    p.style.paddingInline = 'var(--edge)';
    p.append(rollLink('https://github.com/al-chris', 'See the work on GitHub', 'al-chris'));
    list.replaceChildren(p);
    return;
  }
  const rows = projects.map(projectRow);
  list.replaceChildren(...rows);
  const keys = ['all', ...Object.keys(CATEGORIES).filter(k => projects.some(p => p.category === k))];
  const buttons = keys.map(key => {
    const b = make('button', '', key === 'all' ? 'All' : CATEGORIES[key]);
    b.type = 'button';
    b.append(make('sup', '', String(key === 'all' ? projects.length : projects.filter(p => p.category === key).length)));
    b.setAttribute('aria-pressed', key === 'all');
    b.addEventListener('click', () => {
      buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
      rows.forEach(r => { r.hidden = key !== 'all' && r.dataset.category !== key; });
      if (!motion) return;
      const shown = rows.filter(r => !r.hidden);
      gsap.fromTo(shown.map(r => $('h3', r)), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.03, clearProps: 'transform' });
      ScrollTrigger.refresh();
    });
    return b;
  });
  $('#filters').replaceChildren(...buttons);
  if (motion) {
    gsap.set(rows.map(r => $('h3', r)), { yPercent: 115 });
    ScrollTrigger.batch(rows, { start: 'top 94%', once: true, onEnter: b => gsap.to(b.map(r => $('h3', r)), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06, clearProps: 'transform' }) });
    ScrollTrigger.refresh();
  }
}

const weight = level => Math.round(300 + ((level - 20) / 70) * 500);
for (const [group, items] of Object.entries(SKILLS)) {
  const set = make('div', 'set grid'), ul = make('ul');
  set.append(make('h3', '', group), ul);
  for (const [name, level] of Object.entries(items)) {
    const li = make('li', '', name);
    li.style.fontWeight = weight(level);
    li.dataset.weight = weight(level);
    li.append(make('small', '', String(level)));
    ul.append(li);
  }
  $('#sets').append(set);
}

$('#year').textContent = new Date().getFullYear();
const tick = () => { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
tick(); setInterval(tick, 10000);

$('#mail').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); }
  catch { location.href = `mailto:${EMAIL}`; return; }
  b.classList.add('done');
  setTimeout(() => b.classList.toggle('done', false), 1600);
});

/* ---------- Tone, progress and current section ---------- */
const sections = $$('main > section');
const links = $$('.bar nav a');
const themeColor = $('meta[name="theme-color"]');
let current = null;
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress i').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const here = sections.findLast(s => s.getBoundingClientRect().top < innerHeight * 0.55) ?? sections[0];
  if (here === current) return;
  current = here;
  document.body.dataset.tone = here.dataset.to;
  for (const a of links) a.classList.toggle('here', a.hash === `#${here.id}`);
  themeColor.content = getComputedStyle(document.documentElement).getPropertyValue({ aluminium: '--alu-100', paper: '--alu-50', graphite: '--graphite-900', servo: '--servo-600' }[here.dataset.to]).trim();
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Motion ---------- */
if (motion) {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.hash);
    const to = $(a.hash);
    lenis.scrollTo(to, { duration: 1.6, easing: t => 1 - 2 ** (-10 * t), onComplete: () => { to.tabIndex = -1; to.focus({ preventScroll: true }); } });
  });
  startRig();
  document.fonts.ready.then(startType);
}
loadWork();

/* The rig: a rendered image sequence, scrubbed by scroll. */
function startRig() {
  const canvas = $('#rig'), c = canvas.getContext('2d');
  const step = innerWidth < 761 || navigator.connection?.saveData ? 2 : 1;
  const frames = [];
  const view = { f: 0, x: innerWidth < 761 ? 0 : 0.1, y: 0, s: 1, in: 0 };
  let w = 0, h = 0;

  const load = i => new Promise(done => {
    const img = new Image();
    img.onload = () => img.decode().catch(() => {}).then(() => { frames[i] = img; draw(); done(); });
    img.onerror = done;
    img.src = `images/rig/${String(i).padStart(2, '0')}.webp`;
  });
  function nearest(i) {
    for (let d = 0; d < FRAMES; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; }
  }
  function draw() {
    const img = nearest(Math.round(view.f));
    if (!img || !w) return;
    const phone = w < 761;
    const size = (phone ? Math.min(w * 1.45, h * 0.85) : Math.min(w * 0.78, h * 1.36)) * view.s;
    c.clearRect(0, 0, w, h);
    c.globalAlpha = view.in;
    c.drawImage(img, w / 2 - size / 2 + view.x * w, h * (phone ? 0.47 : 0.58) - size * 0.4 + view.y * h, size, size * 0.8);
  }
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }).observe(canvas);

  load(0).then(async () => {
    gsap.fromTo(view, { in: 0, y: 0.12 }, { in: 1, y: 0, duration: 1.5, ease: 'expo.out', onUpdate: draw });
    // Coarse pass first, so scrubbing works at once and then sharpens.
    const order = [...new Set([8, 4, 2, 1].filter(k => k >= step).flatMap(k => Array.from({ length: Math.ceil(FRAMES / k) }, (_, i) => i * k)).concat(FRAMES - 1))].filter(i => i);
    await Promise.all(Array.from({ length: 6 }, async () => { while (order.length) await load(order.shift()); }));
  });

  gsap.matchMedia().add({ wide: '(min-width: 761px)', phone: '(max-width: 760px)' }, ({ conditions: { phone } }) => {
    const notes = $$('.note');
    gsap.set(notes, { yPercent: phone ? 0 : -50 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom bottom', scrub: 0.6 }, onUpdate: draw });
    tl.to(view, { f: FRAMES - 1, duration: 100 }, 0)
      .to('.stage .name', { yPercent: -130, duration: 17, ease: 'power2.in' }, 0)
      .to('.intro', { autoAlpha: 0, y: -40, duration: 8 }, 0)
      .to(view, { x: phone ? 0 : 0.17, s: 1.08, y: phone ? -0.1 : -0.05, duration: 20, ease: 'power2.inOut' }, 6)
      .to(view, { s: phone ? 1.12 : 1.42, duration: 22, ease: 'power2.inOut' }, 38)
      .to(view, { s: 1.1, duration: 20, ease: 'power2.inOut' }, 68);
    [[20, 40], [45, 66], [72, null]].forEach(([a, b], i) => {
      tl.fromTo(notes[i], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 5, ease: 'power3.out' }, a);
      if (b) tl.to(notes[i], { autoAlpha: 0, y: -50, duration: 4, ease: 'power2.in' }, b);
    });
    for (const el of $$('[data-count]')) {
      const end = +el.dataset.count, dp = end % 1 ? 1 : 0;
      tl.fromTo(el, { textContent: 0 }, { textContent: end, duration: 9, ease: 'power2.out', modifiers: { textContent: v => (+v).toFixed(dp) } }, 74);
    }
  });
}

function startType() {
  // Name: letters rise out of a mask, then gain weight near the pointer.
  const name = $('.name');
  const split = SplitText.create(name, { type: 'chars', mask: 'chars', charsClass: 'char' });
  for (const m of split.masks) { m.style.paddingBlock = '0.12em'; m.style.marginBlock = '-0.12em'; m.style.paddingInline = '0.04em'; m.style.marginInline = '-0.04em'; }
  gsap.from(split.chars, { yPercent: 125, duration: 1.3, ease: 'expo.out', stagger: 0.045 });
  const hyphen = split.chars.find(ch => ch.textContent === '-');
  hyphen.parentElement.style.transform = 'scaleX(0.7)'; // the drawn hyphen is dash-long at this size
  nearPointer(split.chars, 500, 300);
  nearPointer(SplitText.create('#address', { type: 'chars' }).chars, 500, 200);

  const lines = (el, vars = {}) => SplitText.create(el, {
    type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
    onSplit: s => gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, ...vars }),
  });
  lines('.intro p', { delay: 0.35 });
  gsap.from('.bar > *:not(.progress)', { autoAlpha: 0, duration: 0.9, stagger: 0.08, delay: 0.3 });

  for (const el of $$('[data-rise]')) {
    SplitText.create(el, { type: 'chars', mask: 'chars', charsClass: 'char', onSplit: s => {
      for (const m of s.masks) { m.style.paddingBlock = '0.15em'; m.style.marginBlock = '-0.15em'; }
      gsap.from(s.chars, { yPercent: 130, duration: 1.1, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: el, start: 'top 88%' } });
    } });
  }

  // Statement: words take on ink as you read.
  const read = $('[data-read]');
  SplitText.create(read, { type: 'words', onSplit: s => gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: read, start: 'top 82%', end: 'bottom 55%', scrub: 0.4 } }) });

  // Skills: every word starts light and settles at its own weight.
  for (const set of $$('.set')) {
    gsap.from($$('li', set), { fontWeight: 300, opacity: 0.25, duration: 1.2, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: set, start: 'top 82%' } });
  }
  gsap.from('.mail', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
  ScrollTrigger.refresh();
}

/* Variable-font weight that follows the pointer across a line of type. */
function nearPointer(chars, base, gain) {
  if (!matchMedia('(hover: hover)').matches) return;
  const set = chars.map(ch => gsap.quickTo(ch, 'fontWeight', { duration: 0.6, ease: 'power3.out' }));
  let onScreen = false;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(chars[0]);
  addEventListener('pointermove', e => {
    if (!onScreen) return;
    const boxes = chars.map(ch => ch.getBoundingClientRect());
    boxes.forEach((b, i) => {
      const d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
      set[i](base + gain * Math.max(0, 1 - d / (innerWidth * 0.2)));
    });
  }, { passive: true });
}
