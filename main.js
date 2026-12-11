/* ==========================================================================
   Carolina Dzinic — Portfolio · main.js
   --------------------------------------------------------------------------
   Dipendenze (caricate in index.html come script locali):
   - GSAP + ScrollTrigger  → window.gsap, window.ScrollTrigger
   - Lenis (smooth scroll) → window.Lenis

   Indice
   1. Setup & utility
   2. Smooth scroll (Lenis)
   3. Split del testo
   4. Loader + entrata della hero
   5. Hero: particelle di luce, luce che segue il mouse, parallax
   6. Cambio colore per sezione/progetto + indice nell'header
   7. Animazioni allo scroll
   8. Cursore personalizzato & bottoni magnetici
   9. Lightbox
   10. Varie (header che si nasconde, anno nel footer)
   ========================================================================== */

/* 1. SETUP & UTILITY ------------------------------------------------------ */
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const { gsap, ScrollTrigger } = window;

// Se le librerie non si caricano, mostriamo comunque tutto il contenuto.
if (!gsap || !ScrollTrigger) {
  root.classList.remove('anim');
  document.querySelector('.loader')?.remove();
  throw new Error('GSAP non disponibile: animazioni disattivate.');
}
gsap.registerPlugin(ScrollTrigger);
// Su telefono la barra degli indirizzi cambia l'altezza: evitiamo ricalcoli che fanno saltare le animazioni
ScrollTrigger.config({ ignoreMobileResize: true });

const animate = !reduceMotion;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* 2. SMOOTH SCROLL (LENIS) ------------------------------------------------ */
let lenis = null;
if (animate && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // fermo durante il loader
}

// Link interni (#lavori, #contatti…) con scroll morbido
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: id === '#top' ? 0 : -10 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    // Sposta il focus per chi naviga da tastiera
    if (target !== document.body) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
});

/* 3. SPLIT DEL TESTO ------------------------------------------------------ */
// Divide il testo in parole (o lettere) racchiuse in una "maschera" per l'effetto di comparsa dal basso.
function splitWords(el) {
  const words = el.textContent.trim().split(/ +/);
  el.textContent = '';
  words.forEach((w, i) => {
    const mask = document.createElement('span');
    mask.className = 'split-mask';
    const word = document.createElement('span');
    word.className = 'split-word';
    word.textContent = w;
    mask.appendChild(word);
    el.appendChild(mask);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  return $$('.split-word', el);
}
function splitChars(el) {
  const chars = [...el.textContent.trim()];
  el.textContent = '';
  chars.forEach((c) => {
    const span = document.createElement('span');
    span.className = 'split-char';
    span.textContent = c;
    el.appendChild(span);
  });
  return $$('.split-char', el);
}

if (animate) {
  $$('.split-words').forEach(splitWords);
  $$('.split-chars').forEach(splitChars);
}

/* 4. LOADER + ENTRATA DELLA HERO ----------------------------------------- */
function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero__title .split-char', { yPercent: 110, rotate: 6, duration: 1.6, stagger: 0.045 })
    .to('.hero__eyebrow', { opacity: 1, duration: 1.2 }, 0.3)
    .fromTo('.hero__script', { opacity: 0, x: 40, clipPath: 'inset(0 100% 0 0)' },
      { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 2, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.7)
    .set('.hero__tagline', { opacity: 1 }, 0.9)
    .from('.hero__tagline .split-word', { yPercent: 110, duration: 1.2, stagger: 0.05 }, 0.9)
    .to('.hero__scroll', { opacity: 1, duration: 1 }, 1.4)
    .from('.header > *', { yPercent: -160, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.6);
  return tl;
}

function runLoader() {
  const loader = $('.loader');
  if (!animate || !loader) {
    loader?.remove();
    return;
  }
  const num = $('.loader__num');
  const counter = { v: 0 };
  const tl = gsap.timeline({
    onComplete: () => {
      loader.remove();
      lenis?.start();
    },
  });
  tl.to('.loader__mono span', { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut' })
    .to(counter, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: () => { num.textContent = String(Math.round(counter.v)).padStart(2, '0'); },
    }, 0)
    .to('.loader__mono', { yPercent: -40, opacity: 0, duration: 0.8, ease: 'power3.in' }, '+=0.15')
    .to('.loader__count', { opacity: 0, duration: 0.5 }, '<')
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.2')
    .add(heroIntro(), '-=0.55');
}

/* 5. HERO: PARTICELLE, LUCE, PARALLAX ------------------------------------ */
// Polvere sospesa nella luce: piccole particelle che salgono lente e reagiscono al mouse.
function heroCanvas() {
  const canvas = $('.hero__canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = $('.hero');
  let w, h, dpr, particles = [], running = true, mx = 0, my = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(140, (w * h) / 11000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.3,
      vy: -(Math.random() * 0.25 + 0.05),
      vx: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.6 + 0.15,
      z: Math.random() * 0.9 + 0.1, // profondità per il parallax
      t: Math.random() * Math.PI * 2,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const color = getComputedStyle(root).getPropertyValue('--accent').trim() || '#e0cfc0';
    ctx.fillStyle = color;
    for (const p of particles) {
      if (animate) {
        p.t += 0.01;
        p.x += p.vx + Math.sin(p.t) * 0.08;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
      }
      const px = p.x + mx * 30 * p.z;
      const py = p.y + my * 30 * p.z;
      ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.t * 2));
      ctx.beginPath();
      ctx.arc(px, py, p.r * (0.6 + p.z), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const loop = () => {
    if (running) draw();
    requestAnimationFrame(loop);
  };

  resize();
  window.addEventListener('resize', resize);
  if (!animate) { draw(); return; }

  new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(hero);
  requestAnimationFrame(loop);

  // Luce morbida che segue il mouse
  const light = $('.hero__light');
  const lx = gsap.quickTo(light, 'x', { duration: 2.2, ease: 'power3.out' });
  const ly = gsap.quickTo(light, 'y', { duration: 2.2, ease: 'power3.out' });
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
    lx(mx * r.width * 0.5);
    ly(my * r.height * 0.5);
  });

  // Parallax della hero mentre si scorre
  gsap.to('.hero__inner', {
    yPercent: -18, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero__script', {
    xPercent: -8, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* 6. COLORE PER SEZIONE + INDICE NELL'HEADER ----------------------------- */
const DEFAULT_THEME = { bg: '#0f0e0d', fg: '#efe9e1', accent: '#e0cfc0' };
const themeMeta = $('meta[name="theme-color"]');
let currentLabel = '';

function setTheme(el) {
  const t = {
    bg: el.dataset.bg || DEFAULT_THEME.bg,
    fg: el.dataset.fg || DEFAULT_THEME.fg,
    accent: el.dataset.accent || DEFAULT_THEME.accent,
  };
  gsap.to(root, {
    '--bg': t.bg, '--fg': t.fg, '--accent': t.accent,
    duration: animate ? 1.2 : 0, ease: 'power2.out', overwrite: 'auto',
  });
  themeMeta?.setAttribute('content', t.bg);
}

function setIndex(el) {
  const label = el.dataset.label;
  if (!label || label === currentLabel) return;
  currentLabel = label;
  const num = $('.header__index-num');
  const lab = $('.header__index-label');
  if (!animate) { num.textContent = el.dataset.num; lab.textContent = label; return; }
  gsap.timeline()
    .to([num, lab], { yPercent: -100, opacity: 0, duration: 0.3, ease: 'power2.in', stagger: 0.04 })
    .add(() => { num.textContent = el.dataset.num; lab.textContent = label; })
    .fromTo([num, lab], { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 });
}

function sectionWatchers() {
  // Le sezioni senza colori propri usano il tema di default
  const sections = $$('[data-label], .works__head');
  sections.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return;
        setTheme(el);
        setIndex(el);
      },
    });
  });
}

/* 7. ANIMAZIONI ALLO SCROLL ---------------------------------------------- */
function scrollAnimations() {
  // Titoli divisi in parole: salgono dalla maschera
  $$('.split-words').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.from($$('.split-word', el), {
      yPercent: 115, rotate: 3, duration: 1.4, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // Testi e blocchi: dissolvenza dal basso, a cascata
  // [contenitore, elementi da animare (null = tutti i figli diretti)]
  const fadeGroups = [
    ['.work__intro', null],
    ['.work__steps', null],
    ['.values__list', null],
    ['.timeline__list', null],
    ['.skills__disciplines ul', null],
    ['.about__text', '.about__bio'],
  ];
  fadeGroups.forEach(([container, items]) => {
    $$(container).forEach((c) => {
      const els = items ? $$(items, c) : [...c.children];
      gsap.to(els, {
        opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
        startAt: { y: 40 },
        scrollTrigger: { trigger: c, start: 'top 82%' },
      });
    });
  });

  // Immagini principali: si "aprono" dal basso e l'immagine respira (scala) mentre scorri
  $$('.reveal-img').forEach((fig) => {
    const img = $('img', fig);
    gsap.to(fig, {
      clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut',
      scrollTrigger: { trigger: fig, start: 'top 95%' },
    });
    gsap.fromTo(img, { scale: 1.15, yPercent: -4 }, {
      scale: 1, yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Galleria: parallax a velocità diverse
  $$('.work__shot').forEach((shot) => {
    const speed = parseFloat(shot.dataset.speed || 0);
    gsap.to(shot, {
      opacity: 1, duration: 1.4, ease: 'power2.out',
      scrollTrigger: { trigger: shot, start: 'top 98%' },
    });
    gsap.fromTo(shot, { yPercent: speed * 100 }, {
      yPercent: -speed * 100, ease: 'none',
      scrollTrigger: { trigger: shot, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Numero del progetto che scorre più lento del testo
  $$('.work__index').forEach((el) => {
    gsap.fromTo(el, { y: 60 }, {
      y: -60, ease: 'none',
      scrollTrigger: { trigger: el.closest('.work'), start: 'top bottom', end: 'top top', scrub: true },
    });
  });

  // Timeline: la linea si disegna con lo scroll
  const tl = $('.timeline__list');
  if (tl) {
    gsap.fromTo(tl, { '--progress': 0 }, {
      '--progress': 1, ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 85%', end: 'top 35%', scrub: true },
    });
  }

  // Strumenti: gli anelli si riempiono al livello indicato
  $$('.tool').forEach((tool, i) => {
    gsap.fromTo(tool, { '--lvl': 0 }, {
      '--lvl': (parseFloat(tool.dataset.level) || 0) / 100,
      duration: 1.8, ease: 'expo.out', delay: i * 0.06,
      scrollTrigger: { trigger: '.tools', start: 'top 85%' },
    });
  });

  // Foto "chi sono" + scritta "ciao"
  gsap.fromTo('.about__hello', { clipPath: 'inset(0 100% 0 0)' }, {
    clipPath: 'inset(0 0% 0 0)', duration: 2, ease: 'power3.inOut', clearProps: 'clipPath',
    scrollTrigger: { trigger: '.about__visual', start: 'top 60%' },
  });

  // Contatti: lettere che salgono + script che si scrive
  gsap.from('.contact__title .split-char', {
    yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.04,
    scrollTrigger: { trigger: '.contact', start: 'top 65%' },
  });
  gsap.fromTo('.contact__line--script', { clipPath: 'inset(0 100% 0 0)' }, {
    clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power3.inOut', delay: 0.4, clearProps: 'clipPath',
    scrollTrigger: { trigger: '.contact', start: 'top 65%' },
  });
  gsap.from('.contact__cta', {
    scale: 0, rotate: -90, duration: 1.6, ease: 'elastic.out(1, 0.6)',
    scrollTrigger: { trigger: '.contact__cta', start: 'top 90%' },
  });

  // Footer: la firma "dc" si disegna (finale memorabile)
  const path = $('.footer__flourish');
  if (path) {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const sign = gsap.timeline({ scrollTrigger: { trigger: '.footer', start: 'top 92%', end: 'bottom bottom', scrub: 1 } });
    sign.to(path, { strokeDashoffset: 0, ease: 'none' })
      .fromTo('.footer__sign text', { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: 'power2.out' }, 0.2);
  }

  // Marquee dei valori: accelera con la velocità di scroll
  const marquee = $('.values__row')?.getAnimations?.()[0];
  if (marquee && lenis) {
    lenis.on('scroll', ({ velocity }) => {
      marquee.playbackRate = 1 + Math.min(Math.abs(velocity) * 0.25, 6);
    });
  }
}

/* 8. CURSORE & BOTTONI MAGNETICI ----------------------------------------- */
function cursor() {
  if (!finePointer) return;
  const c = $('.cursor');
  const dot = $('.cursor__dot');
  const ring = $('.cursor__ring');
  const label = $('.cursor__label');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });

  gsap.set(c, { opacity: 0 });
  window.addEventListener('pointermove', () => gsap.to(c, { opacity: 1, duration: 0.4 }), { once: true });
  window.addEventListener('pointermove', (e) => {
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  });
  // Il cursore compare solo dopo il primo movimento del mouse (mai fermo nell'angolo)
  let moved = false;
  window.addEventListener('pointermove', () => { moved = true; }, { once: true });
  document.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0, duration: 0.3 }));
  document.addEventListener('pointerenter', () => { if (moved) gsap.to(c, { opacity: 1, duration: 0.3 }); });

  document.addEventListener('pointerover', (e) => {
    const view = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button');
    c.classList.toggle('is-view', !!view);
    c.classList.toggle('is-link', !view && !!link);
    if (view) label.textContent = view.dataset.cursor;
  });
}

function magnetic() {
  if (!finePointer || !animate) return;
  $$('.magnetic').forEach((el) => {
    const strength = parseFloat(el.dataset.strength || 20);
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * strength * 2);
      yTo(((e.clientY - r.top) / r.height - 0.5) * strength * 2);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* 9. LIGHTBOX ------------------------------------------------------------- */
function lightbox() {
  const dialog = $('.lightbox');
  if (!dialog?.showModal) return;
  const big = $('.lightbox__img', dialog);
  let opener = null;

  $$('.work__zoom').forEach((btn) => {
    btn.addEventListener('click', () => {
      const img = $('img', btn);
      opener = btn;
      big.src = img.src; // sempre la versione grande
      big.alt = img.alt;
      dialog.showModal();
      lenis?.stop();
    });
  });
  const close = () => dialog.close();
  $('.lightbox__close', dialog).addEventListener('click', close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    lenis?.start();
    opener?.focus({ preventScroll: true });
  });
}

/* 10. VARIE --------------------------------------------------------------- */
function headerAutoHide() {
  const header = $('.header');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle('is-hidden', y > last && y > 300);
      last = y;
    },
  });
  // Mostra sempre l'header quando riceve il focus da tastiera
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

$('.footer__year').textContent = new Date().getFullYear();

/* Rete di sicurezza per le animazioni ----------------------------------------
   Se per qualsiasi motivo (browser, scroll molto veloce, rete lenta) un elemento
   resta nascosto quando è sullo schermo, dopo poco lo mostriamo comunque. */
function revealSafetyNet() {
  if (!animate || !('IntersectionObserver' in window)) return;
  const sel = '.reveal-img, .work__shot, .work__intro > *, .work__steps > li, .values__list li, .timeline__list li, .skills__disciplines li, .about__bio';
  const timers = new WeakMap();
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      clearTimeout(timers.get(target));
      if (!isIntersecting) return;
      timers.set(target, setTimeout(() => {
        const cs = getComputedStyle(target);
        const hidden = parseFloat(cs.opacity) < 0.05 || (cs.clipPath && cs.clipPath.startsWith('inset(100%'));
        if (hidden) gsap.to(target, { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.8, ease: 'power2.out' });
        io.unobserve(target);
      }, 1800));
    });
  });
  $$(sel).forEach((el) => io.observe(el));
}

/* AVVIO ------------------------------------------------------------------- */
heroCanvas();
sectionWatchers();
cursor();
magnetic();
lightbox();
headerAutoHide();
if (animate) scrollAnimations();
revealSafetyNet();
window.__siteReady = true;

// Aspetta i font prima del loader, così le misure del testo sono corrette
(document.fonts?.ready ?? Promise.resolve()).then(() => {
  runLoader();
  ScrollTrigger.refresh();
});
window.addEventListener('load', () => ScrollTrigger.refresh());
