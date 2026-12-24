/* ==========================================================================
   ph.vorotnikova — interactions (vanilla JS, no dependencies)
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = (n) => String(n).padStart(2, '0');

  const html = document.documentElement;
  window.__phv = true; // tells the inline fallback in <head> that this script loaded
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const DESK = matchMedia('(min-width: 901px)');
  const VT = typeof document.startViewTransition === 'function' && !RM;
  if (VT) html.classList.add('vt');

  /* ------------------------------------------------------------------------
     Photos. Each one lives in assets/img in three widths: <id>-xs.jpg (640 px),
     <id>-s.jpg (1280 px) and <id>-m.jpg (1920 px). A horizontal photo is marked
     `wide` and its files are 960, 1920 and 2880 px wide. The first twelve
     photos also have <id>-l.jpg (2520 px, marked `l`) for full-width backgrounds.

     To add a photo, put its three files there and add a line to its genre
     below. The order inside a genre is the order on the portfolio page; the
     "All" view blends the genres evenly (see buildPortfolio).
     ------------------------------------------------------------------------ */
  const IMG = 'assets/img/';

  const CATS = { portrait: 'Portrait', love: 'Love Story', wedding: 'Wedding', art: 'ART', family: 'Family' };

  const PHOTOS = {
    // ART
    fire: { cat: 'art', alt: 'Портрет рудоволосої дівчини крізь полум’я', l: true },
    a8940: { cat: 'art', alt: 'Дівчина в короні з червоною трояндою в губах' },
    a0954: { cat: 'art', alt: 'Дівчина у вінку й зеленому плащі піднімає ліхтар' },
    a7639: { cat: 'art', alt: 'Постать у короні під мереживною вуаллю в червоному світлі' },
    a8804: { cat: 'art', alt: 'Дівчина в чорній сукні на сходах перед кам’яною аркою' },
    g0491: { cat: 'art', alt: 'Дівчина у вінку з ліхтарем', l: true },
    a9401: { cat: 'art', alt: 'Наречена під фатою з ножем у теплому світлі' },
    a7248: { cat: 'art', alt: 'Рудоволоса дівчина зі свічками в темряві' },
    a0997: { cat: 'art', alt: 'Крупний портрет дівчини у вінку у світлі ліхтаря' },
    a8914: { cat: 'art', alt: 'Рудоволоса дівчина в чорній сукні на кам’яних сходах, поруч свічки' },
    a9639: { cat: 'art', alt: 'Дівчина в гримі для горор-зйомки крізь полум’я' },
    a0267: { cat: 'art', alt: 'Дівчина у вінку з ліхтарем у тумані' },
    a7315: { cat: 'art', alt: 'Постать у чорній вуалі й короні з канделябром' },
    a8635: { cat: 'art', alt: 'Маленька постать у чорній сукні на стежці серед темних пагорбів' },
    a1017: { cat: 'art', alt: 'Дівчина у вінку дивиться вгору у світлі ліхтаря' },
    a9735: { cat: 'art', alt: 'Дівчина в білому корсеті з ножем біля вогню, горор-зйомка' },
    a0844: { cat: 'art', alt: 'Дівчина у вінку з ліхтарем у синіх сутінках' },
    a7762: { cat: 'art', alt: 'Темний натюрморт: червона свічка, ніж і дим' },
    a9163: { cat: 'art', alt: 'Постать у чорному з ножем над нареченою — постановна горор-зйомка' },
    a1007: { cat: 'art', alt: 'Обличчя дівчини у вінку в червоному світлі ліхтаря' },
    a9697: { cat: 'art', alt: 'Дівчина в білому корсеті біля вогню, горор-грим' },
    a9351: { cat: 'art', alt: 'Наречена у сукні зі слідами бутафорської крові — постановна горор-зйомка' },
    a9605: { cat: 'art', alt: 'Рудоволоса дівчина в білому корсеті сидить у темряві, горор-грим' },
    a9338: { cat: 'art', alt: 'Рудоволоса дівчина з ножем у гримі для горор-зйомки' },
    a9608: { cat: 'art', alt: 'Крупний план рудоволосої дівчини з горор-гримом' },

    // Portrait
    g6972: { cat: 'portrait', alt: 'Рудоволоса дівчина у білому светрі в лісі', l: true },
    p2174: { cat: 'portrait', alt: 'Відображення дівчини в овальному дзеркалі' },
    g2883: { cat: 'portrait', alt: 'Дівчина в ковбойському капелюсі пригорнулася до коня', l: true },
    g1896: { cat: 'portrait', alt: 'Ніжний портрет дівчини біля вікна', l: true },
    p7086: { cat: 'portrait', alt: 'Рудоволоса дівчина лежить серед осіннього листя' },
    a6463: { cat: 'portrait', alt: 'Дівчина серед неонових вогнів атракціонів', l: true },
    p8466: { cat: 'portrait', alt: 'Чорно-білий портрет дівчини в ковбойському капелюсі біля огорожі' },
    p1864: { cat: 'portrait', alt: 'Чорно-біле фото: дівчина в корсеті сидить на ліжку біля вікна' },
    g6990: { cat: 'portrait', alt: 'Крупний портрет рудоволосої дівчини з веснянками', l: true },
    h2754: { cat: 'portrait', alt: 'Дівчина в ковбойському капелюсі та замшевій куртці', l: true },
    p2078: { cat: 'portrait', alt: 'Чорно-біле фото: дівчина лежить із трояндою' },
    p6646: { cat: 'portrait', alt: 'Рудоволоса дівчина у светрі з газетами в лісі' },
    p8451: { cat: 'portrait', alt: 'Дівчина в ковбойському вбранні біля загону, на передньому плані кінь' },

    // Love Story
    h7489: { cat: 'love', alt: 'Пара цілується на заході сонця біля моря', l: true },
    l9920: { cat: 'love', alt: 'Пара в пальтах обіймається на березі моря серед чайок' },
    l7499: { cat: 'love', alt: 'Пара цілується у морі серед каміння' },
    l7245: { cat: 'love', alt: 'Освідчення на терасі з видом на море' },
    p7578: { cat: 'love', alt: 'Пара гуляє вздовж моря', l: true },
    l9914: { cat: 'love', alt: 'Чорно-біле фото: хлопець підхопив дівчину на руки на пляжі, навколо чайки' },
    l7483: { cat: 'love', alt: 'Пара обіймається на камені й дивиться на сонце над морем' },
    l7239: { cat: 'love', alt: 'Каблучка в червоній коробочці біля букета троянд' },
    l7551: { cat: 'love', alt: 'Пара цілується на березі моря на тлі сонця над обрієм' },
    l7389: { cat: 'love', alt: 'Пара цілується серед скель' },

    // Wedding
    // lift: the subject stands low in the frame, so on phones the hero moves this photo up (see .is-lifted)
    h7961: { cat: 'wedding', alt: 'Наречені в арці старовинної будівлі', lift: true, l: true },
    w4110: { cat: 'wedding', alt: 'Наречена з розвіяною фатою і наречений біля старовинної будівлі' },
    w8443: { cat: 'wedding', alt: 'Чорно-біле фото: наречені під фатою' },
    w8503: { cat: 'wedding', alt: 'Наречені біля фонтана на тлі старовинної будівлі' },
    w4132: { cat: 'wedding', alt: 'Чорно-біле фото: поцілунок наречених під фатою' },
    w7964: { cat: 'wedding', alt: 'Наречений цілує наречену в щоку на темному тлі' },
    w3976: { cat: 'wedding', alt: 'Наречена з букетом і наречений у міському сквері' },
    w8215: { cat: 'wedding', alt: 'Чорно-біле фото: наречена з букетом на сходах старовинної будівлі' },
    w8030: { cat: 'wedding', alt: 'Наречена обіймає нареченого в осінньому парку' },
    w4503: { cat: 'wedding', alt: 'Чорно-біле фото: наречена пригорнулася до нареченого' },
    w4099: { cat: 'wedding', alt: 'Наречена з букетом озирається через плече, позаду наречений' },
    w7925: { cat: 'wedding', alt: 'Чорно-біле фото: наречені дивляться одне на одного, на передньому плані букет' },
    w4127: { cat: 'wedding', alt: 'Чорно-біле фото: наречена обіймає нареченого, тримаючи букет' },
    w8184: { cat: 'wedding', alt: 'Наречені обіймаються на сходах, вид згори', wide: true },

    // Family
    h2879: { cat: 'family', alt: 'Сімейна фотосесія в осінньому парку', l: true },
    f2803: { cat: 'family', alt: 'Малюк на руках у батьків тягнеться до жовтого листка' },
    f7436: { cat: 'family', alt: 'Сімейний пікнік на березі моря на світанку' },
    f7977: { cat: 'family', alt: 'Мама пригортає малюка' },
    f2894: { cat: 'family', alt: 'Малюк на плечах у тата, мама поруч, осінній парк' },
    f7900: { cat: 'family', alt: 'Руки пари тримають дитячі пінетки на тлі моря' },
    f7733: { cat: 'family', alt: 'Сім’я з трьома дітьми на березі моря' },
    f2755: { cat: 'family', alt: 'Усміхнена дитина у в’язаній шапці серед осіннього листя' },
    f7894: { cat: 'family', alt: 'Пара в очікуванні дитини на пляжі на заході сонця' },
    f2976: { cat: 'family', alt: 'Малюк грається з опалим листям' },
    f7906: { cat: 'family', alt: 'Жінка обіймає чоловіка, тримаючи пінетки та знімок УЗД' },
    f2831: { cat: 'family', alt: 'Батьки граються з дитиною в осінньому парку' },
    f7737: { cat: 'family', alt: 'Хлопчик на березі моря' },
    f2504: { cat: 'family', alt: 'Малюк задуває свічку «2» на шоколадному пончику' },
    f7903: { cat: 'family', alt: 'Пінетки та знімок УЗД на піску, пара на тлі моря' },
  };

  const url = (id, size = 's') => IMG + id + '-' + size + '.jpg';
  const srcset = (id) => {
    const p = PHOTOS[id];
    const w = p.wide ? [960, 1920, 2880] : [640, 1280, 1920];
    return `${url(id, 'xs')} ${w[0]}w, ${url(id, 's')} ${w[1]}w, ${url(id, 'm')} ${w[2]}w` + (p.l ? `, ${url(id, 'l')} 2520w` : '');
  };

  function hydrate(root = document) {
    $$('img[data-photo]', root).forEach((img) => {
      const id = img.dataset.photo;
      if (!PHOTOS[id] || img.dataset.done) return;
      img.dataset.done = '1';
      img.decoding = 'async';
      img.sizes = img.dataset.sizes || '(max-width: 900px) 100vw, 50vw';
      img.srcset = srcset(id);
      img.src = url(id, 's');
      if (!img.hasAttribute('alt')) img.alt = PHOTOS[id].alt;
    });
  }

  /* Same-document view transition (filter, lightbox). Falls back to an instant change. */
  function transition(fn) {
    if (!VT) { fn(); return { finished: Promise.resolve() }; }
    html.classList.add('vt-same');
    const t = document.startViewTransition(fn);
    t.finished.finally(() => html.classList.remove('vt-same'));
    return t;
  }

  /* ---------- one rAF loop for everything scroll/pointer driven ---------- */
  const ticks = [];
  let lastY = window.scrollY;
  let vel = 0;
  function frame(t) {
    const y = window.scrollY;
    vel = lerp(vel, y - lastY, 0.12);
    lastY = y;
    for (const f of ticks) f(t, y, vel);
    requestAnimationFrame(frame);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  const observe = (root = document) => $$('[data-reveal], [data-split]', root).forEach((el) => io.observe(el));

  /* ---------- text splitting ---------- */
  function splitWords(el) {
    const label = el.textContent.trim().replace(/\s+/g, ' ');
    const frag = document.createDocumentFragment();
    let i = 0;
    el.childNodes.forEach((n) => {
      if (n.nodeType === 1 && n.tagName === 'BR') { frag.appendChild(document.createElement('br')); return; }
      const cls = n.nodeType === 1 && n.tagName === 'EM' ? ' em' : '';
      n.textContent.split(/\s+/).filter(Boolean).forEach((word) => {
        const w = document.createElement('span');
        w.className = 'w' + cls;
        const s = document.createElement('span');
        s.style.setProperty('--i', i++);
        s.textContent = word;
        w.appendChild(s);
        frag.appendChild(w);
        frag.appendChild(document.createTextNode(' '));
      });
    });
    el.textContent = '';
    el.appendChild(frag);
    el.setAttribute('aria-label', label);
  }

  function splitChars(el, offset = 0) {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'c';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i + offset);
      s.textContent = ch;
      el.appendChild(s);
    });
    return text.length;
  }

  /* ---------- fit a line of text to the width of its box ----------
     [data-fit] sets the element's font-size so that its [data-fit-probe] child is exactly
     as wide as the element. data-fit="mobile" only does it below 901px. Keeps the big
     wordmarks edge to edge whatever typeface is loaded. */
  function fitText() {
    $$('[data-fit]').forEach((el) => {
      if (el.dataset.fit === 'mobile' && DESK.matches) { el.style.fontSize = ''; return; }
      const probe = $('[data-fit-probe]', el);
      if (!probe) return;
      el.style.fontSize = '100px';
      const w = probe.offsetWidth;
      const k = parseFloat(el.dataset.fitK) || 1;
      const max = parseFloat(el.dataset.fitMax) || Infinity;
      el.style.fontSize = w ? Math.min(max, (100 * el.clientWidth * k) / w).toFixed(2) + 'px' : '';
    });
  }

  /* ---------- intro ---------- */
  function initIntro(done) {
    const el = $('.intro');
    // A timer (not rAF) so the page still wakes up if it was opened in a background tab.
    if (!el || html.classList.contains('no-intro') || RM) { if (el) el.remove(); setTimeout(done, 60); return; }
    const num = $('.intro__count', el);
    const line = $('.intro__line', el);
    const D = 1600;
    const t0 = performance.now();
    (function step(now) {
      const p = clamp((now - t0) / D, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(e * 100);
      line.style.transform = `scaleX(${e})`;
      if (p < 1) { requestAnimationFrame(step); return; }
      el.classList.add('is-done');
      try { sessionStorage.setItem('intro', '1'); } catch (_) { /* private mode */ }
      setTimeout(done, 380);
      setTimeout(() => el.remove(), 1500);
    })(t0);
  }

  /* ---------- header, menu, progress ---------- */
  function initHeader() {
    const hdr = $('#hdr');
    if (!hdr) return;
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('.hdr__nav a, .menu__links a').forEach((a) => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

    const burger = $('#burger');
    const menu = $('#menu');
    let open = false;
    const setMenu = (v) => {
      open = v;
      menu.classList.toggle('is-open', v);
      menu.setAttribute('aria-hidden', String(!v));
      burger.setAttribute('aria-expanded', String(v));
      html.classList.toggle('is-locked', v);
    };
    if (burger && menu) {
      $$('.menu__links a span', menu).forEach((s, i) => s.style.setProperty('--i', i));
      burger.addEventListener('click', () => setMenu(!open));
      $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setMenu(false); });
      DESK.addEventListener('change', () => setMenu(false));
    }

    const bar = document.createElement('div');
    bar.className = 'progress';
    document.body.appendChild(bar);

    let anchor = window.scrollY;
    ticks.push((t, y) => {
      hdr.classList.toggle('is-solid', y > 40);
      if (Math.abs(y - anchor) > 8) {
        hdr.classList.toggle('is-hidden', y > anchor && y > 320 && !open);
        anchor = y;
      }
      const max = html.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    });

    $$('[data-top]').forEach((b) => b.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })));
    $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });
  }

  /* ---------- hero slider ---------- */
  // Tells the CSS where the hero text starts, so a "lifted" photo can end right above it.
  let heroLayout = () => {};

  function initHero() {
    const hero = $('#hero');
    if (!hero) return () => {};
    const content = $('.hero__content', hero);
    heroLayout = () => hero.style.setProperty('--lift', content.offsetTop + 28 + 'px');
    const ids = ['fire', 'h7489', 'h2754', 'h2879', 'h7961'];
    const amb = $('.hero__amb', hero);
    const frameEl = $('.hero__frame', hero);
    const numEl = $('.hero__num', hero);
    const totalEl = $('.hero__total', hero);
    const bar = $('.hero__bar i', hero);
    const DUR = 6000;

    ids.forEach((id, i) => {
      const a = new Image();
      a.alt = '';
      a.src = url(id, 's');
      amb.appendChild(a);
      const slide = document.createElement('div');
      slide.className = 'hero__slide' + (PHOTOS[id].lift ? ' is-lifted' : '');
      const im = new Image();
      im.alt = PHOTOS[id].alt;
      im.sizes = '(max-width: 900px) 100vw, 40vw';
      im.srcset = srcset(id);
      im.src = url(id, 's');
      if (i === 0) im.fetchPriority = 'high';
      slide.appendChild(im);
      frameEl.appendChild(slide);
    });
    const slides = $$('.hero__slide', frameEl);
    const ambs = $$('img', amb);
    totalEl.textContent = pad2(ids.length);

    let cur = -1;
    let timer = 0;
    let inView = true;

    function schedule() {
      clearTimeout(timer);
      bar.style.animation = 'none';
      void bar.offsetWidth;
      if (RM) return;
      bar.style.animation = `heroBar ${DUR}ms linear forwards`;
      timer = setTimeout(() => { if (inView && !document.hidden) go(cur + 1, 1); else schedule(); }, DUR);
    }

    function go(n, dir = 1) {
      n = (n + ids.length) % ids.length;
      if (n === cur) return;
      const prev = slides[cur];
      slides.forEach((s) => s.classList.remove('is-prev'));
      if (prev) { prev.classList.remove('is-active'); prev.classList.add('is-prev'); }
      hero.dataset.dir = String(dir);
      const next = slides[n];
      next.classList.remove('is-active');
      void next.offsetWidth; // commit the clipped start state before animating in
      next.classList.add('is-active');
      ambs.forEach((a, i) => a.classList.toggle('is-active', i === n));
      cur = n;
      numEl.textContent = pad2(n + 1);
      schedule();
    }

    $('.hero__arrow--prev', hero).addEventListener('click', () => go(cur - 1, -1));
    $('.hero__arrow--next', hero).addEventListener('click', () => go(cur + 1, 1));
    addEventListener('keydown', (e) => {
      if (!inView || html.classList.contains('is-locked')) return;
      if (e.key === 'ArrowRight') go(cur + 1, 1);
      if (e.key === 'ArrowLeft') go(cur - 1, -1);
    });

    // swipe
    let sx = null;
    hero.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    hero.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });

    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.2 }).observe(hero);

    // pointer tilt on the framed photo
    if (FINE && !RM) {
      let tx = 0, ty = 0, x = 0, y = 0;
      hero.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
      ticks.push(() => {
        if (!inView || !DESK.matches) return;
        x = lerp(x, tx, 0.06);
        y = lerp(y, ty, 0.06);
        frameEl.style.setProperty('--ry', (x * 7).toFixed(3) + 'deg');
        frameEl.style.setProperty('--rx', (y * -6).toFixed(3) + 'deg');
        frameEl.style.setProperty('--fx', (x * -22).toFixed(2) + 'px');
        frameEl.style.setProperty('--fy', (y * -14).toFixed(2) + 'px');
      });
    }

    return () => go(0, 1);
  }

  /* ---------- marquee ---------- */
  function initMarquee() {
    $$('.marquee').forEach((m) => {
      const track = $('.marquee__track', m);
      const base = track.innerHTML;
      let guard = 0;
      while (track.scrollWidth < innerWidth * 1.6 && guard++ < 12) track.insertAdjacentHTML('beforeend', base);
      track.insertAdjacentHTML('beforeend', track.innerHTML);
      let half = track.scrollWidth / 2;
      addEventListener('resize', () => { half = track.scrollWidth / 2; });
      if (RM) return;
      let x = 0;
      let dir = 1;
      ticks.push((t, y, v) => {
        if (Math.abs(v) > 0.4) dir = v > 0 ? 1 : -1;
        x -= (0.9 + Math.abs(v) * 0.32) * dir;
        if (-x >= half) x += half;
        if (x > 0) x -= half;
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${clamp(v * -0.22, -7, 7).toFixed(2)}deg)`;
      });
    });
  }

  /* ---------- word-by-word scroll reading ---------- */
  function initScrub() {
    if (RM) return;
    const blocks = $$('[data-scrub]').map((el) => {
      const words = [];
      $$('p', el).forEach((p) => {
        const parts = p.textContent.trim().split(/\s+/);
        p.textContent = '';
        parts.forEach((w, i) => {
          const s = document.createElement('span');
          s.className = 'sw';
          s.textContent = w;
          p.appendChild(s);
          if (i < parts.length - 1) p.appendChild(document.createTextNode(' '));
          words.push(s);
        });
      });
      return { el, words, last: -1 };
    });
    if (!blocks.length) return;
    ticks.push(() => {
      const vh = innerHeight;
      for (const b of blocks) {
        const r = b.el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3), 0, 1);
        const n = Math.round(p * (b.words.length + 6) * 10) / 10;
        if (n === b.last) continue;
        b.last = n;
        b.words.forEach((w, i) => { w.style.opacity = clamp((n - i) / 6, 0.16, 1).toFixed(2); });
      }
    });
  }

  /* ---------- parallax ---------- */
  function initParallax() {
    if (RM) return;
    const items = $$('[data-parallax]').map((el) => {
      const k = parseFloat(el.dataset.parallax) || 0.1;
      el.style.setProperty('--ps', (1 + 2 * k + 0.03).toFixed(3));
      return { el, k, host: el.closest('.media, .cta__bg') || el.parentElement };
    });
    if (!items.length) return;
    ticks.push(() => {
      const vh = innerHeight;
      for (const it of items) {
        const r = it.host.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) continue;
        const c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
        it.el.style.setProperty('--py', (c * it.k * -100).toFixed(2) + '%');
      }
    });
  }

  /* ---------- selected works: vertical scroll drives a horizontal track ---------- */
  function buildWorks() {
    const track = $('.works__track');
    if (!track) return;
    const ids = ['fire', 'g6972', 'h7489', 'g0491', 'h7961', 'a6463', 'p7578', 'g2883'];
    const frag = document.createDocumentFragment();
    ids.forEach((id, i) => {
      const fig = document.createElement('figure');
      fig.className = 'work';
      fig.innerHTML = `<a href="portfolio.html" data-cursor="Дивитись"><div class="work__img"><img data-photo="${id}" data-sizes="(max-width: 900px) 68vw, 26vw"></div></a><figcaption><span>${pad2(i + 1)}</span><span>${CATS[PHOTOS[id].cat]}</span></figcaption>`;
      frag.appendChild(fig);
    });
    const more = document.createElement('div');
    more.className = 'work work--more';
    more.innerHTML = `<a href="portfolio.html"><small>${Object.keys(PHOTOS).length} робіт</small><span>Усе портфоліо →</span></a>`;
    frag.appendChild(more);
    track.appendChild(frag);
  }

  function initWorks() {
    const sec = $('.works');
    if (!sec) return;
    const track = $('.works__track', sec);
    const items = $$('.work:not(.work--more)', track);
    const numEl = $('.works__meter b', sec);
    const fill = $('.works__meter i', sec);
    let max = 0;
    let pinned = false;

    const measure = () => {
      pinned = DESK.matches && !RM;
      sec.classList.toggle('is-pinned', pinned);
      if (!pinned) { sec.style.height = ''; track.style.transform = ''; return; }
      max = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.height = innerHeight + max + 'px';
    };
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);

    // phones: the track is a native swipe carousel, the meter follows its scroll position
    track.addEventListener('scroll', () => {
      if (pinned) return;
      const m = track.scrollWidth - track.clientWidth;
      const p = m > 0 ? clamp(track.scrollLeft / m, 0, 1) : 0;
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      numEl.textContent = pad2(clamp(Math.round(p * items.length) + 1, 1, items.length));
    }, { passive: true });

    let x = 0;
    ticks.push(() => {
      if (!pinned) return;
      const top = sec.getBoundingClientRect().top;
      if (top > innerHeight || top < -(max + innerHeight)) return;
      const target = clamp(-top, 0, max);
      x = Math.abs(target - x) < 0.1 ? target : lerp(x, target, 0.1);
      track.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`;
      const p = max ? x / max : 0;
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      numEl.textContent = pad2(clamp(Math.round(p * (items.length - 1)) + 1, 1, items.length));
      for (const it of items) {
        const r = it.getBoundingClientRect();
        if (r.right < -100 || r.left > innerWidth + 100) continue;
        const c = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
        it.style.setProperty('--px', (c * -9).toFixed(2) + '%');
      }
    });
  }

  /* ---------- services: photo preview that follows the cursor ---------- */
  function initServices() {
    const list = $('.svc');
    if (!list || !FINE || RM) return;
    const pv = document.createElement('div');
    pv.className = 'svc-preview';
    pv.setAttribute('aria-hidden', 'true');
    const links = $$('a[data-preview]', list);
    const imgs = links.map((a) => {
      const im = new Image();
      im.alt = '';
      im.loading = 'lazy';
      im.src = url(a.dataset.preview, 's');
      pv.appendChild(im);
      return im;
    });
    links.forEach((a, i) => a.addEventListener('pointerenter', () => {
      imgs.forEach((m, j) => m.classList.toggle('is-active', i === j));
      pv.classList.add('is-on');
    }));
    list.addEventListener('pointerleave', () => pv.classList.remove('is-on'));
    document.body.appendChild(pv);

    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    ticks.push(() => {
      const px = x;
      x = lerp(x, tx, 0.12);
      y = lerp(y, ty, 0.12);
      const w = pv.offsetWidth;
      const left = clamp(x + 28, 8, innerWidth - w - 8);
      pv.style.transform = `translate3d(${left.toFixed(1)}px, ${(y - w * 0.9).toFixed(1)}px, 0) rotate(${clamp((x - px) * 0.5, -14, 14).toFixed(2)}deg)`;
    });
  }

  /* ---------- magnetic buttons ---------- */
  function initMagnetic() {
    if (!FINE || RM) return;
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${(dx * 0.32).toFixed(1)}px, ${(dy * 0.32).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- custom cursor ---------- */
  function initCursor() {
    if (!FINE || RM) return;
    const c = document.createElement('div');
    c.className = 'cursor';
    c.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    c.appendChild(label);
    document.body.appendChild(c);
    let tx = -100, ty = -100, x = tx, y = ty;
    addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      c.classList.add('is-on');
      const t = e.target.closest ? e.target.closest('[data-cursor], a, button, summary') : null;
      const view = !!(t && t.dataset.cursor);
      c.classList.toggle('is-view', view);
      c.classList.toggle('is-link', !!t && !view);
      if (view) label.textContent = t.dataset.cursor;
    }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
    ticks.push(() => {
      x = lerp(x, tx, 0.24);
      y = lerp(y, ty, 0.24);
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  }

  /* ---------- number count-up ---------- */
  function initCount() {
    const els = $$('[data-count]');
    if (!els.length || RM) return;
    const cio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        cio.unobserve(e.target);
        const el = e.target;
        const to = parseFloat(el.dataset.count);
        const t0 = performance.now();
        const D = 1400;
        (function step(now) {
          const p = clamp((now - t0) / D, 0, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      }
    }, { threshold: 0.6 });
    els.forEach((el) => cio.observe(el));
  }

  /* ---------- portfolio: filter + lightbox ---------- */
  function buildPortfolio() {
    const grid = $('#grid');
    if (!grid) return;
    // Each genre keeps its own order from PHOTOS; the genres are spread evenly over the page,
    // so a genre with many photos does not push the others to the bottom.
    const sets = {};
    Object.keys(PHOTOS).forEach((id) => { (sets[PHOTOS[id].cat] = sets[PHOTOS[id].cat] || []).push(id); });
    const order = Object.values(sets)
      .flatMap((ids) => ids.map((id, i) => [(i + 0.5) / ids.length, id]))
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]);
    order.forEach((id, i) => {
      const fig = document.createElement('figure');
      fig.className = 'ph';
      fig.dataset.cat = PHOTOS[id].cat;
      fig.dataset.id = id;
      fig.setAttribute('data-reveal', '');
      fig.style.setProperty('--d', (i % 3) * 0.12 + 's');
      // a tile is 2:3 and crops a horizontal photo to its height, so that photo is shown 2.25 times wider than the tile
      const sizes = PHOTOS[id].wide ? '(max-width: 900px) 113vw, 75vw' : '(max-width: 900px) 50vw, 33vw';
      fig.innerHTML = `<button class="ph__btn" type="button" data-cursor="Відкрити" aria-label="Відкрити фото: ${PHOTOS[id].alt}"><img data-photo="${id}" data-sizes="${sizes}" loading="lazy"></button><figcaption><span>${pad2(i + 1)}</span><span>${CATS[PHOTOS[id].cat]}</span></figcaption>`;
      grid.appendChild(fig);
    });
    // counters on the chips
    $$('.chip').forEach((ch) => {
      const cat = ch.dataset.cat;
      const n = cat === 'all' ? order.length : order.filter((id) => PHOTOS[id].cat === cat).length;
      const sup = document.createElement('sup');
      sup.textContent = n;
      ch.appendChild(sup);
    });
  }

  function initPortfolio() {
    const grid = $('#grid');
    if (!grid) return;
    const figs = $$('.ph', grid);
    const chips = $$('.chip');
    const visible = () => figs.filter((f) => !f.hidden);

    chips.forEach((ch) => ch.addEventListener('click', () => {
      if (ch.getAttribute('aria-pressed') === 'true') return;
      const cat = ch.dataset.cat;
      // only the tiles on screen (or close to it) take part in the animation: naming all of them is slow on phones
      const near = (f) => { if (f.hidden) return false; const r = f.getBoundingClientRect(); return r.bottom > -innerHeight * 0.5 && r.top < innerHeight * 1.5; };
      figs.forEach((f) => { f.classList.add('is-in'); f.style.setProperty('--d', '0s'); f.style.viewTransitionName = near(f) ? 'ph-' + f.dataset.id : ''; });
      const t = transition(() => {
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === ch)));
        figs.forEach((f) => { f.hidden = !(cat === 'all' || f.dataset.cat === cat); });
      });
      t.finished.finally(() => figs.forEach((f) => { f.style.viewTransitionName = ''; }));
    }));

    // lightbox
    const lb = $('#lb');
    const lbImg = $('#lbImg');
    const lbCap = $('#lbCap');
    let list = [];
    let idx = 0;
    let isOpen = false;

    const fill = (i, quick) => {
      idx = (i + list.length) % list.length;
      const fig = list[idx];
      const id = fig.dataset.id;
      const thumb = $('img', fig);
      lbImg.removeAttribute('srcset');
      lbImg.src = quick && thumb.currentSrc ? thumb.currentSrc : url(id, 's');
      lbImg.alt = PHOTOS[id].alt;
      lbCap.textContent = `${pad2(idx + 1)} / ${pad2(list.length)} — ${CATS[PHOTOS[id].cat]}`;
      return id;
    };
    // The photo fits a 92vw × 84svh box (see .lb__fig img), so its real width is told to the browser:
    // a vertical photo on a wide screen is much narrower than 92vw and needs a smaller file.
    const upgrade = (id) => {
      const ratio = PHOTOS[id].wide ? 3 / 2 : 2 / 3;
      lbImg.sizes = Math.round(Math.min(innerWidth * 0.92, innerHeight * 0.84 * ratio)) + 'px';
      lbImg.srcset = srcset(id);
    };

    function open(fig) {
      list = visible();
      const thumb = $('img', fig);
      thumb.style.viewTransitionName = 'lb';
      let id;
      const t = transition(async () => {
        thumb.style.viewTransitionName = '';
        id = fill(list.indexOf(fig), true);
        lbImg.style.viewTransitionName = 'lb';
        lb.classList.add('is-open');
        lb.setAttribute('aria-hidden', 'false');
        html.classList.add('is-locked');
        isOpen = true;
        try { await lbImg.decode(); } catch (_) { /* not decodable yet — fine */ }
      });
      t.finished.finally(() => { lbImg.style.viewTransitionName = ''; if (isOpen && id) upgrade(id); $('.lb__close', lb).focus({ preventScroll: true }); });
    }

    function close() {
      if (!isOpen) return;
      const fig = list[idx];
      const thumb = fig && $('img', fig);
      lbImg.style.viewTransitionName = 'lb';
      const t = transition(() => {
        lbImg.style.viewTransitionName = '';
        lb.classList.remove('is-open');
        lb.setAttribute('aria-hidden', 'true');
        html.classList.remove('is-locked');
        isOpen = false;
        if (thumb) { fig.scrollIntoView({ block: 'nearest' }); thumb.style.viewTransitionName = 'lb'; }
      });
      t.finished.finally(() => { if (thumb) thumb.style.viewTransitionName = ''; const b = fig && $('.ph__btn', fig); if (b) b.focus({ preventScroll: true }); });
    }

    function step(d) {
      if (!isOpen || list.length < 2) return;
      lbImg.classList.add('is-swap');
      setTimeout(() => {
        const id = fill(idx + d, false);
        upgrade(id);
        const show = () => lbImg.classList.remove('is-swap');
        lbImg.decode().then(show, show);
      }, 220);
    }

    grid.addEventListener('click', (e) => { const b = e.target.closest('.ph__btn'); if (b) open(b.closest('.ph')); });
    $('.lb__close', lb).addEventListener('click', close);
    $('.lb__nav--prev', lb).addEventListener('click', () => step(-1));
    $('.lb__nav--next', lb).addEventListener('click', () => step(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  }

  /* ---------- price: sticky photo that changes with the package in view ---------- */
  function buildPrice() {
    const stage = $('.price__stage');
    if (!stage) return;
    $$('.pkg').forEach((p) => {
      const im = document.createElement('img');
      im.dataset.photo = p.dataset.photo;
      im.dataset.sizes = '40vw';
      im.alt = '';
      stage.appendChild(im);
    });
  }

  function initPrice() {
    const wrap = $('.price');
    if (!wrap) return;
    const pkgs = $$('.pkg', wrap);
    const imgs = $$('.price__stage img', wrap);
    const meter = $('.price__meter', wrap);
    const setLive = () => wrap.classList.toggle('is-live', DESK.matches);
    setLive();
    DESK.addEventListener('change', setLive);
    const activate = (i) => {
      imgs.forEach((m, j) => m.classList.toggle('is-active', i === j));
      pkgs.forEach((p, j) => p.classList.toggle('is-current', i === j));
      if (meter) meter.innerHTML = `<span>${pad2(i + 1)} / ${pad2(pkgs.length)}</span><span>${$('.pkg__name', pkgs[i]).textContent}</span>`;
    };
    activate(0);
    const pio = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) activate(pkgs.indexOf(e.target));
    }, { rootMargin: '-45% 0px -45% 0px' });
    pkgs.forEach((p) => pio.observe(p));
  }

  /* ---------- floating "write in Direct" button (phones) ----------
     Appears once the first screen is scrolled away; steps aside while a big
     call-to-action or the footer is on screen, so two buttons never compete. */
  function initFab() {
    const fab = $('.fab');
    if (!fab) return;
    const busy = new Set();
    const fio = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) busy.add(e.target); else busy.delete(e.target); }
    }, { threshold: 0.25 });
    $$('.cta, .ftr, .pkg__cta').forEach((el) => fio.observe(el));
    ticks.push((t, y) => {
      fab.classList.toggle('is-on', y > innerHeight * 0.55 && !busy.size && !html.classList.contains('is-locked'));
    });
  }

  // Re-measure everything that depends on glyph widths (fitted wordmarks, marquee, pinned gallery).
  const refresh = () => dispatchEvent(new Event('resize'));

  /* ---------- boot ---------- */
  buildWorks();
  buildPortfolio();
  buildPrice();
  hydrate();

  $$('[data-split]').forEach(splitWords);
  let off = 0;
  $$('[data-chars]').forEach((el) => { off += splitChars(el, off); });

  initHeader();
  const startHero = initHero();
  initMarquee();
  initScrub();
  initParallax();
  initWorks();
  initServices();
  initMagnetic();
  initCursor();
  initCount();
  initPortfolio();
  initPrice();
  initFab();

  const relayout = () => { fitText(); heroLayout(); };
  relayout();
  addEventListener('resize', relayout);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refresh);

  requestAnimationFrame(frame);
  observe();

  initIntro(() => {
    document.body.classList.add('is-ready');
    startHero();
  });
})();
