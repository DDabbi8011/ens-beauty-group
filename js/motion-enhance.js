/* =============================================================
   ENS Beauty Group — Motion (motion.dev / framer-motion 12) layer
   ES module via import map. Purely additive: if the CDN is
   unreachable, the site's CSS/JS animations still fully work.
   ============================================================= */
import { animate, stagger, inView, scroll } from 'motion';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const EASE = [0.22, 1, 0.36, 1];

/* ---------- 1 · Ambient identity motion ---------- */
const leaf = $('.nav__logo .leaf');
if (leaf && !reduce) animate(leaf, { rotate: [0, -7, 0, 5, 0] }, { duration: 7, repeat: Infinity, ease: 'easeInOut' });

const links = $$('.nav__menu .nav__link');
if (links.length && !reduce) animate(links, { opacity: [0, 1], y: [-8, 0] }, { delay: stagger(0.06, { startDelay: 0.35 }), duration: 0.5, ease: EASE });

const dots = $$('.hero__dots button');
if (dots.length && !reduce) animate(dots, { opacity: [0, 1], scale: [0.4, 1] }, { delay: stagger(0.1, { startDelay: 1.3 }), duration: 0.6, type: 'spring', stiffness: 320, damping: 18 });

/* Opt-in Motion reveal for any [data-motion] element */
inView('[data-motion]', (info) => {
  animate(info.target || info, { opacity: [0, 1], y: [30, 0], scale: [0.98, 1] }, { duration: 0.8, ease: EASE });
}, { amount: 0.25 });

/* ---------- 2 · 3D PRODUCT RING (Signature Collection) ---------- */
(function ring3d() {
  const ringEl = $('#prodRing'), stage = $('#ringStage');
  if (!ringEl || !stage || !window.BRANDS) return;
  const products = (window.BRANDS.whamisa.products || []).filter(p => p.img).slice(0, 10);
  if (!products.length) return;
  const N = products.length, step = 360 / N;
  const radius = () => (innerWidth < 720 ? 230 : 350);

  const isKo = () => document.documentElement.getAttribute('data-lang') === 'ko';
  function build() {
    ringEl.innerHTML = products.map((p, i) => `
      <a class="ring-card" href="brand.html?b=whamisa" data-cursor aria-label="${p.name}"
         style="transform: rotateY(${i * step}deg) translateZ(${radius()}px)">
        <img src="${p.img}" alt="${p.name}" loading="lazy" draggable="false">
        <div class="ring-card__body">
          <div class="ring-card__name">${isKo() && p.ko ? p.ko : p.name}</div>
          <div class="ring-card__price">$${p.price}</div>
        </div>
      </a>`).join('');
  }
  build();
  document.addEventListener('ens:lang', build);
  addEventListener('resize', build);

  /* Idle spin = CSS animation on .ring (GPU, survives rAF throttling).
     Drag = JS rotation on the .ring-drag wrapper; CSS spin pauses while dragging. */
  const dragEl = $('#ringDrag') || ringEl.parentElement;
  let dragY = 0, dragging = false, lastX = 0, moved = 0, vel = 0, lastT = 0;
  const apply = () => { dragEl.style.transform = `rotateX(-6deg) rotateY(${dragY}deg)`; };

  stage.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now();
    ringEl.style.animationPlayState = 'paused';
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, now = performance.now();
    moved += Math.abs(dx);
    dragY += dx * 0.28;
    vel = dx * 0.28 / Math.max(now - lastT, 1) * 16;
    lastX = e.clientX; lastT = now;
    apply();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    // momentum glide via Motion, then hand back to the CSS idle spin
    const glide = Math.max(Math.min(vel * 14, 130), -130);
    animate(dragY, dragY + glide, {
      duration: 0.9, ease: [0.16, 1, 0.3, 1],
      onUpdate: v => { dragY = v; apply(); },
      onComplete: () => { ringEl.style.animationPlayState = 'running'; }
    });
    vel = 0;
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  // suppress accidental navigation after a real drag
  stage.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
})();

/* ---------- 3 · Cursor glare on tilt cards ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('[data-tilt]').forEach(card => {
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    const g = document.createElement('div');
    g.className = 'glare';
    card.appendChild(g);
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      g.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
      g.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });
}

/* ---------- 4 · Drifting petals over the hero (nature theme) ---------- */
(function petals() {
  const hero = $('.hero');
  if (!hero || reduce) return;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;';
  hero.appendChild(cv);
  const ctx = cv.getContext('2d');
  let w, h; const DPR = Math.min(devicePixelRatio || 1, 2);
  const COLORS = ['156,170,128', '198,154,58', '124,139,99', '228,210,162'];
  const N = innerWidth < 720 ? 10 : 18;
  let parts = [];
  const make = (top) => ({
    x: Math.random() * w,
    y: top ? -20 : Math.random() * h,
    s: 5 + Math.random() * 9,           // size
    vy: 0.25 + Math.random() * 0.5,     // fall speed
    vx: -0.15 + Math.random() * 0.3,    // drift
    rot: Math.random() * Math.PI * 2,
    vr: -0.01 + Math.random() * 0.02,
    sway: Math.random() * Math.PI * 2,
    a: 0.18 + Math.random() * 0.3,
    c: COLORS[(Math.random() * COLORS.length) | 0]
  });
  function resize() {
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * DPR; cv.height = h * DPR;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function leafPath(s) {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.3, s * 0.9, s * 0.5, 0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.5, -s * 0.9, -s * 0.3, 0, -s);
    ctx.closePath();
  }
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    parts.forEach(p => {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t / 1600 + p.sway) * 0.35;
      p.rot += p.vr;
      if (p.y - p.s > h) Object.assign(p, make(true));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + Math.sin(t / 1200 + p.sway) * 0.35);
      ctx.fillStyle = `rgba(${p.c},${p.a})`;
      leafPath(p.s);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(frame);
  }
  resize();
  parts = Array.from({ length: N }, () => make(false));
  requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
})();

/* ---------- 5 · Scroll-parallax leaf décor in key sections ---------- */
(function leafDecor() {
  if (reduce) return;
  const LEAF = `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M30 54C44 45 52 31 52 16 35 18 20 29 20 47M30 54C23 41 21 24 30 6"/></svg>`;
  const spots = [
    { sel: '.story',    css: 'right:4%;  top:8%;   width:80px; height:80px;', range: [-50, 70] },
    { sel: '.showcase', css: 'left:3%;   top:14%;  width:64px; height:64px; color:var(--gold);', range: [-40, 60] },
    { sel: '.csr',      css: 'right:6%;  top:6%;   width:70px; height:70px;', range: [-45, 55] },
    { sel: '.heritage', css: 'left:5%;   bottom:10%; width:90px; height:90px; opacity:.3;', range: [-60, 40] }
  ];
  spots.forEach(({ sel, css, range }) => {
    const host = $(sel);
    if (!host) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const el = document.createElement('div');
    el.className = 'leaf-decor';
    el.style.cssText = css;
    el.innerHTML = LEAF;
    host.appendChild(el);
    scroll(animate(el, { y: range, rotate: [-8, 10] }, { ease: 'linear' }), {
      target: host, offset: ['start end', 'end start']
    });
  });
})();

/* ---------- 6 · Eco-tech 1,655 spring pop ---------- */
(function ecoPop() {
  const num = $('.ecotech__num');
  if (!num || reduce) return;
  inView(num, () => {
    animate(num, { scale: [0.72, 1], opacity: [0, 1] }, { type: 'spring', stiffness: 160, damping: 14 });
  }, { amount: 0.6 });
})();

window.__ensMotion = true;
console.log('[ENS] Motion ready — framer-motion / motion 12');
