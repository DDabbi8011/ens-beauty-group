/* =============================================================
   ENS Beauty Group — interactions + bilingual (EN/KO)
   ============================================================= */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const EASE = 'cubic-bezier(0.22,1,0.36,1)';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- i18n ---------- */
  const i18nEls = $$('[data-ko]');
  i18nEls.forEach(el => { el.dataset.en = el.innerHTML; });
  const langBtns = { en: $('#langEn'), ko: $('#langKo') };
  let curLang = 'en';

  function paintHeroWords(animate) {
    const words = $$('.hero__title .word');
    words.forEach((w, i) => {
      if (animate && !reduce) {
        w.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
          { duration: 1000, delay: 150 + i * 130, easing: EASE, fill: 'forwards' });
      } else { w.style.transform = 'none'; }
    });
  }

  function setLang(lang, initial) {
    curLang = lang;
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    i18nEls.forEach(el => { el.innerHTML = lang === 'ko' ? el.dataset.ko : el.dataset.en; });
    langBtns.en.classList.toggle('active', lang === 'en');
    langBtns.ko.classList.toggle('active', lang === 'ko');
    try { localStorage.setItem('ens-lang', lang); } catch (e) {}
    if (!initial) paintHeroWords(false);   // restore visibility without re-animating
    document.dispatchEvent(new CustomEvent('ens:lang', { detail: lang }));
  }

  (function initI18n() {
    let saved = null;
    try { saved = localStorage.getItem('ens-lang'); } catch (e) {}
    // Auto-detect Korean browsers on first visit
    const detected = (navigator.language || navigator.userLanguage || 'en').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
    const lang = saved || detected;
    if (lang === 'ko') setLang('ko', true);
    langBtns.en.classList.toggle('active', lang !== 'ko');
    langBtns.ko.classList.toggle('active', lang === 'ko');
  })();
  langBtns.en.addEventListener('click', () => setLang('en'));
  langBtns.ko.addEventListener('click', () => setLang('ko'));

  /* ---------- Preloader ---------- */
  const preloader = $('#preloader'), preBar = $('#preBar'), prePct = $('#prePct');
  document.body.style.overflow = 'hidden';
  let prog = 0;
  const tick = setInterval(() => {
    prog = Math.min(100, prog + Math.random() * 18 + 7);
    if (preBar) preBar.style.width = prog + '%';
    if (prePct) prePct.textContent = Math.floor(prog);
    if (prog >= 100) { clearInterval(tick); setTimeout(finishLoad, 250); }
  }, reduce ? 40 : 120);

  function finishLoad() {
    preloader && preloader.classList.add('done');
    document.body.style.overflow = '';
    if (curLang === 'en') paintHeroWords(true); else paintHeroWords(false);
    setTimeout(() => { $('#heroSub')?.classList.add('in'); $('#heroCta')?.classList.add('in'); }, 480);
    checkReveal(); checkCounters();
  }

  /* ---------- Hero slideshow ---------- */
  (function slideshow() {
    const slides = $$('.hero__slide');
    const dots = $$('#heroDots button');
    if (slides.length < 2) return;
    let idx = 0, timer;
    function go(n) {
      slides[idx].classList.remove('active'); dots[idx]?.classList.remove('active');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('active'); dots[idx]?.classList.add('active');
    }
    function play() { if (!reduce) timer = setInterval(() => go(idx + 1), 5500); }
    dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(timer); go(i); play(); }));
    play();
  })();

  /* ---------- Custom cursor + magnetic ---------- */
  if (finePointer) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
    (function loop() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    const on = () => ring.classList.add('is-hover'), off = () => ring.classList.remove('is-hover');
    $$('[data-cursor], a, button').forEach(el => { el.addEventListener('mouseenter', on); el.addEventListener('mouseleave', off); });
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.38}px)`; });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Nav ---------- */
  const nav = $('#nav'); let lastY = 0;
  function onScroll() {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    if (y > lastY && y > 500 && !nav.classList.contains('open')) nav.classList.add('hide'); else nav.classList.remove('hide');
    lastY = y;
    const h = document.documentElement.scrollHeight - innerHeight;
    $('#scrollProgress').style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    $('#toTop').classList.toggle('show', y > 700);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = $('#burger');
  burger?.addEventListener('click', () => nav.classList.toggle('open'));
  $$('.nav__link').forEach(l => l.addEventListener('click', () => nav.classList.remove('open')));

  /* ---------- Scroll reveal (scroll-driven) ---------- */
  const revealEls = $$('[data-reveal]');
  function checkReveal() {
    const trigger = innerHeight * 0.9;
    for (const el of revealEls) {
      if (el.classList.contains('in')) continue;
      if (el.getBoundingClientRect().top < trigger) el.classList.add('in');
    }
  }
  addEventListener('scroll', checkReveal, { passive: true });
  addEventListener('resize', checkReveal); checkReveal();

  /* ---------- Counters ---------- */
  const counters = $$('[data-count]');
  function animateCount(el) {
    const target = +el.dataset.count, plain = el.dataset.plain, dur = 1700, t0 = performance.now();
    const fmt = v => plain ? String(v) : v.toLocaleString('en-US');
    if (reduce) { el.textContent = fmt(target); return; }
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
    })(t0);
  }
  function checkCounters() {
    const trigger = innerHeight * 0.85;
    for (const el of counters) {
      if (el.dataset.done) continue;
      if (el.getBoundingClientRect().top < trigger) { el.dataset.done = '1'; animateCount(el); }
    }
  }
  addEventListener('scroll', checkCounters, { passive: true }); checkCounters();

  /* ---------- 3D tilt ---------- */
  if (finePointer && !reduce) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Enquiry form ----------
     Works out of the box via mailto (opens the visitor's mail client,
     pre-filled to sales@ensbeauty.com). To deliver silently instead,
     set FORM_ENDPOINT to a Formspree/Getform URL below. */
  const FORM_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxx'
  const form = $('#enquiryForm'), select = $('#topic');
  select?.addEventListener('change', () => select.classList.toggle('filled', !!select.value));

  function mailtoSend(d) {
    const subject = encodeURIComponent(`[ENS Enquiry] ${d.topic || 'General'} — ${d.name}`);
    const body = encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\nTopic: ${d.topic}\n\n${d.message}`);
    window.location.href = `mailto:sales@ensbeauty.com?subject=${subject}&body=${body}`;
  }

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('input[required], textarea[required], select[required]', form).forEach(f => {
      const valid = f.value.trim() !== '' && (f.type !== 'email' || /.+@.+\..+/.test(f.value));
      f.style.borderColor = valid ? '' : '#c0492e'; if (!valid) ok = false;
    });
    if (!ok) return;
    const data = { name: $('#name').value.trim(), email: $('#email').value.trim(), topic: $('#topic').value, message: $('#message').value.trim() };
    const finish = () => { $('#formFields').style.display = 'none'; $('#formSuccess').classList.add('show'); };
    if (FORM_ENDPOINT) {
      try {
        await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      } catch (err) { mailtoSend(data); }
      finish();
    } else {
      mailtoSend(data);
      finish();
    }
  });

  /* ---------- Misc ---------- */
  $('#year').textContent = new Date().getFullYear();
  $('#toTop')?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 68, behavior: reduce ? 'auto' : 'smooth' });
  }));
})();
