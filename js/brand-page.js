/* =============================================================
   ENS Beauty Group — brand/product page renderer (bilingual)
   ============================================================= */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const BRANDS = window.BRANDS || {};
  const params = new URLSearchParams(location.search);
  let key = params.get('b') || 'whamisa';
  if (!BRANDS[key]) key = 'whamisa';
  const brand = BRANDS[key];
  const lang = () => (document.documentElement.getAttribute('data-lang') === 'ko' ? 'ko' : 'en');
  const T = { en: {}, ko: {} };
  const dict = {
    collection: { en: 'The Collection', ko: '컬렉션' },
    products: { en: 'Products', ko: '제품' },
    all: { en: 'All', ko: '전체' },
    shop: { en: 'Shop Now', ko: '구매하기' },
    enquire: { en: 'Enquire', ko: '문의하기' },
    view: { en: 'View', ko: '보기' },
    story: { en: 'The House', ko: '브랜드 스토리' },
    others: { en: 'The other houses', ko: '다른 하우스들' },
    since: { en: 'Since', ko: 'Since' }
  };
  const tr = o => (o && typeof o === 'object' ? (o[lang()] ?? o.en) : o);

  const leafMotif = `<svg class="pcard__motif" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 86C74 70 84 46 84 22 56 25 32 44 32 76M50 86C40 62 36 34 50 10"/><path d="M50 86V34"/></svg>`;
  const dropMotif = `<svg class="pcard__motif" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 12C64 34 74 50 74 64a24 24 0 0 1-48 0c0-14 10-30 24-52Z"/><path d="M40 60a10 10 0 0 0 10 10"/></svg>`;

  document.title = `${brand.name} — ENS Beauty Group`;
  document.body.style.setProperty('--b', brand.accent);
  document.body.style.setProperty('--b2', brand.accent2);

  function renderStatic() {
    // Hero
    $('#bpHeroImg').src = brand.hero;
    $('#bpHeroImg').alt = brand.name;
    $('#bpLogo').src = brand.logo;
    $('#bpLogo').alt = brand.name;
    $('#bpLogo').onerror = function () { this.style.display = 'none'; };
    $('#bpName').textContent = brand.name;
    $('#bpCrumb').textContent = brand.name;
    // Others (all except current)
    const others = Object.keys(BRANDS).filter(k => k !== key);
    $('#bpOthers').innerHTML = others.map(k => {
      const b = BRANDS[k];
      return `<a class="ocard" href="brand.html?b=${k}" data-cursor>
        <img src="${b.hero}" alt="${b.name}" loading="lazy">
        <div><h4>${b.name}</h4><span>${tr(b.tag)}</span></div></a>`;
    }).join('');
  }

  function renderLang() {
    document.documentElement.setAttribute('lang', lang());
    $('#bpTag').textContent = tr(brand.tag);
    $('#bpIntro').textContent = tr(brand.intro);
    // Real outbound links (official site / store / instagram)
    const linksEl = $('#bpLinks');
    if (linksEl) {
      const ig = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
      const ext = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M7 7h10v10"/></svg>`;
      let html = '';
      if (brand.shop && brand.shop !== '#') html += `<a class="btn btn--gold" href="${brand.shop}" target="_blank" rel="noopener" data-cursor data-magnetic>${lang()==='ko'?'공식 스토어':'Official Store'} ${ext}</a>`;
      if (brand.site && brand.site !== brand.shop) html += `<a class="btn btn--light" href="${brand.site}" target="_blank" rel="noopener" data-cursor data-magnetic>${lang()==='ko'?'브랜드 사이트':'Brand Site'} ${ext}</a>`;
      if (brand.instagram) html += `<a class="btn btn--light" href="${brand.instagram}" target="_blank" rel="noopener" data-cursor data-magnetic aria-label="Instagram">${ig} Instagram</a>`;
      linksEl.innerHTML = html;
    }
    $('#bpStory').textContent = tr(brand.story);
    $('#bpProdEyebrow').textContent = dict.collection[lang()];
    $('#bpProdTitle').textContent = brand.name + (lang() === 'ko' ? ' 제품' : ' Collection');
    $('#bpStoryEyebrow').textContent = dict.story[lang()];
    // Facts
    $('#bpFacts').innerHTML = brand.facts.map(f =>
      `<div class="bp-fact"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 13 4 4L19 7"/></svg>${tr(f)}</div>`).join('');
    // Others taglines
    $$all('.ocard span').forEach((el, i) => {
      const others = Object.keys(BRANDS).filter(k => k !== key);
      if (BRANDS[others[i]]) el.textContent = tr(BRANDS[others[i]].tag);
    });
    renderFilters();
    renderProducts(currentFilter);
  }
  const $$all = (s, c = document) => [...c.querySelectorAll(s)];

  // Filters
  let currentFilter = 'all';
  function categories() {
    const set = [];
    brand.products.forEach(p => { const c = tr(p.cat); if (!set.includes(c)) set.push(c); });
    return set;
  }
  function renderFilters() {
    const cats = categories();
    const chips = [`<button class="bp-filter active" data-f="all" data-cursor>${dict.all[lang()]}</button>`]
      .concat(cats.map(c => `<button class="bp-filter" data-f="${c}" data-cursor>${c}</button>`));
    $('#bpFilters').innerHTML = chips.join('');
    $$all('#bpFilters .bp-filter').forEach(b => b.addEventListener('click', () => {
      currentFilter = b.dataset.f;
      $$all('#bpFilters .bp-filter').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderProducts(currentFilter);
    }));
  }

  function priceLabel(p) {
    return (p.price || p.price === 0) ? `$${p.price}` : `<span class="pcard__price enq">${dict.enquire[lang()]}</span>`;
  }

  function renderProducts(filter) {
    const grid = $('#bpGrid');
    grid.innerHTML = brand.products.map((p, i) => {
      const cat = tr(p.cat);
      const show = filter === 'all' || cat === filter;
      const media = p.img
        ? `<img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.closest('.pcard__media').classList.add('nomedia');this.remove()">`
        : (p.key ? `${leafMotif}<span class="pcard__key">${tr(p.key)}</span>` : leafMotif);
      const priceHTML = (p.price || p.price === 0)
        ? `<span class="pcard__price">$${p.price}</span>`
        : `<span class="pcard__price enq">${dict.enquire[lang()]}</span>`;
      return `<article class="pcard ${show ? '' : 'hide'}" data-i="${i}" data-cursor>
        <div class="pcard__media">${media}<span class="pcard__cat">${cat}</span></div>
        <div class="pcard__body">
          <div class="pcard__name">${lang() === 'ko' && p.ko ? p.ko : p.name}</div>
          <div class="pcard__desc">${tr(p.desc)}</div>
          <div class="pcard__foot">${priceHTML}
            <span class="pcard__view">${dict.view[lang()]} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          </div>
        </div></article>`;
    }).join('');
    $$all('#bpGrid .pcard').forEach(card => card.addEventListener('click', () => openModal(brand.products[+card.dataset.i])));
    requestAnimationFrame(revealCards);
  }

  /* ---------- Staggered card reveal (scroll-driven, cannot get stuck) ---------- */
  function revealCards() {
    const trigger = innerHeight * 0.92;
    $$all('#bpGrid .pcard, .bp-others .ocard').forEach((c, i) => {
      if (c.classList.contains('shown') || c.classList.contains('hide')) return;
      if (c.getBoundingClientRect().top < trigger) {
        c.style.transitionDelay = ((i % 4) * 0.06) + 's';
        c.classList.add('shown');
      }
    });
  }
  addEventListener('scroll', revealCards, { passive: true });
  addEventListener('resize', revealCards);

  // Modal
  const modal = $('#bpModal');
  function openModal(p) {
    const media = $('#mdMedia');
    if (p.img) {
      media.innerHTML = `<img src="${p.img}" alt="${p.name}">`;
      const im = media.querySelector('img');
      im.onerror = () => { media.innerHTML = dropMotif; };
    } else {
      media.innerHTML = leafMotif;
    }
    $('#mdCat').textContent = tr(p.cat);
    $('#mdName').textContent = (lang() === 'ko' && p.ko) ? p.ko : p.name;
    $('#mdDesc').textContent = tr(p.desc);
    $('#mdPrice').innerHTML = (p.price || p.price === 0) ? `$${p.price}` : '';
    const cta = $('#mdCta');
    let buttons = '';
    if (key === 'whamisa' && p.handle) {
      buttons += `<a class="btn btn--gold" href="${brand.shopBase}${p.handle}" target="_blank" rel="noopener" data-cursor>${dict.shop[lang()]}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`;
    } else if (brand.shop && brand.shop !== '#') {
      buttons += `<a class="btn btn--gold" href="${brand.shop}" target="_blank" rel="noopener" data-cursor>${dict.shop[lang()]}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`;
    }
    buttons += `<a class="btn btn--ghost" href="index.html#enquiry" data-cursor>${dict.enquire[lang()]}</a>`;
    cta.innerHTML = buttons;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  $$all('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Init
  renderStatic();
  renderLang();
  requestAnimationFrame(revealCards);   // reveal the "other houses" cards + any in-view products
  document.addEventListener('ens:lang', renderLang);
})();
