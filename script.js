/* =========================================================
   DECORSTYLE · script.js
   Vanilla JS + anime.js 3.2.1 (opcional). Todo degrada con gracia.
   ========================================================= */
(function () {
  'use strict';

  /* ---- Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos) ---- */
  const WHATSAPP_NUMBER = '522223548198';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;
  const hasAnime = () => typeof window.anime === 'function';
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  /* =========================================================
     WhatsApp
     ========================================================= */
  function setupWhatsApp() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      if (a.classList.contains('link-arrow')) return; // este enlace solo navega
      const msg = a.getAttribute('data-wa') || 'Hola Decorstyle, quiero cotizar.';
      a.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const bubble = $('#waBubble');
    if (bubble) {
      setTimeout(() => {
        bubble.classList.add('show');
        setTimeout(() => bubble.classList.remove('show'), 6000);
      }, 6000);
    }
  }

  /* =========================================================
     Cargador
     ========================================================= */
  const hero = $('#inicio');
  let heroOpened = false;
  function openHero() {
    if (heroOpened) return;
    heroOpened = true;
    root.classList.remove('is-loading');
    if (hero) hero.classList.add('is-open');
  }

  function runLoader() {
    const loader = $('#loader');
    if (!loader) { openHero(); return; }
    const countEl = $('#loaderCount');
    const bars = $$('.loader__bar i', loader);
    $$('.loader__panel', loader).forEach((p, i) => p.style.setProperty('--k', i));
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      loader.classList.add('is-cover');
      setTimeout(() => {
        loader.classList.add('is-open');
        openHero();
        setTimeout(() => loader.classList.add('is-done'), 760);
      }, reduced ? 80 : 520);
    };

    const paint = n => {
      n = Math.round(clamp(n, 0, 100));
      if (countEl) countEl.textContent = String(n).padStart(3, '0');
      bars.forEach((b, i) => b.classList.toggle('on', n >= (i + 1) * 12.5));
    };

    const dur = reduced ? 350 : 900;
    if (hasAnime() && !reduced) {
      const o = { v: 0 };
      window.anime({ targets: o, v: 100, duration: dur, easing: 'easeInOutQuad', update: () => paint(o.v), complete: finish });
    } else {
      const t0 = performance.now();
      (function step(now) {
        const t = clamp((now - t0) / dur);
        paint(t * 100);
        if (t < 1) requestAnimationFrame(step); else finish();
      })(t0);
    }
    // Respaldos: el cargador nunca se queda
    setTimeout(finish, 1700);
    setTimeout(() => { loader.classList.add('is-done'); openHero(); }, 2450);
  }

  /* =========================================================
     Partículas de polvo dorado (canvas del hero)
     ========================================================= */
  const dust = (function () {
    const cv = $('#dust');
    if (!cv || reduced) return { draw() {}, resize() {} };
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = vw() < 640 ? 28 : 60;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.9,
        vy: .12 + Math.random() * .4, ph: Math.random() * 6.28, sp: .4 + Math.random() * .9, a: .25 + Math.random() * .6
      }));
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const s = t / 1000;
      for (const p of parts) {
        p.y -= p.vy;
        if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
        const x = p.x + Math.sin(s * p.sp + p.ph) * 22;
        const tw = .5 + .5 * Math.sin(s * 1.6 * p.sp + p.ph);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,' + (200 + Math.round(30 * tw)) + ',40,' + (p.a * (.35 + .65 * tw)).toFixed(3) + ')';
        ctx.shadowColor = 'rgba(255,214,0,.8)'; ctx.shadowBlur = 8;
        ctx.arc(x, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    resize();
    return { draw, resize };
  })();

  /* =========================================================
     Textos divididos (titulares con máscara y manifiesto)
     ========================================================= */
  function splitWords(el, withInner, startIdx) {
    let i = startIdx || 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            if (withInner) {
              const wi = document.createElement('span');
              wi.className = 'wi';
              wi.style.setProperty('--d', Math.min(i * .05, .6).toFixed(2) + 's');
              wi.textContent = p;
              w.appendChild(wi);
            } else { w.textContent = p; }
            i++;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }

  const manifesto = $('[data-scrub]');
  let mWords = [], mMarks = [];
  function setupSplits() {
    $$('.split').forEach(el => { el.setAttribute('aria-label', el.textContent.trim()); splitWords(el, true); });
    if (manifesto) {
      splitWords(manifesto, false);
      mWords = $$('.w', manifesto);
      mMarks = $$('mark', manifesto).map(m => ({ el: m, last: $$('.w', m).pop() }));
      root.classList.add('js-ready');
    }
  }

  /* =========================================================
     Reveals: IntersectionObserver + respaldo por geometría
     ========================================================= */
  const REVEAL_SEL = '[data-reveal], .split, .bento__i, #sky';
  let revealTargets = [];
  function revealEl(el) { el.classList.add('is-in'); }
  function geometryReveal() {
    const h = vh();
    revealTargets.forEach(el => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * .94 && r.bottom > 0) revealEl(el);
    });
    // los <li> de las rejillas con icono comparten la clase
    revealTargets = revealTargets.filter(el => !el.classList.contains('is-in'));
  }
  function setupReveals() {
    revealTargets = $$(REVEAL_SEL);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { revealEl(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .01 });
      revealTargets.forEach(el => io.observe(el));
    }
    geometryReveal();
    setTimeout(geometryReveal, 2000);
    setTimeout(geometryReveal, 4000);
  }

  /* =========================================================
     Galería horizontal anclada (Servicios)
     ========================================================= */
  const services = $('#servicios'), pin = $('#pin'), track = $('#track');
  let pinOn = false, pinDist = 0;
  function setupPin() {
    if (!pin || !track) return;
    const want = vw() >= 1024;
    if (want) {
      services.classList.add('hpin-on');
      pinDist = Math.max(0, track.scrollWidth - vw());
      pin.style.setProperty('--pin-h', (vh() + pinDist) + 'px');
      pinOn = true;
    } else {
      services.classList.remove('hpin-on');
      pin.style.removeProperty('--pin-h');
      track.style.removeProperty('--tx');
      $$('.panel__img img', track).forEach(i => { i.style.removeProperty('--px'); i.style.removeProperty('--sc'); });
      pinOn = false;
    }
  }
  function updatePin() {
    if (!pinOn) return;
    const r = pin.getBoundingClientRect();
    const total = pin.offsetHeight - vh();
    if (total <= 0) return;
    const p = clamp(-r.top / total);
    track.style.setProperty('--tx', (-p * pinDist).toFixed(1) + 'px');
    const bar = $('#pinBar'), now = $('#pinNow');
    if (bar) bar.style.setProperty('--pp', p.toFixed(3));
    if (now) now.textContent = '0' + Math.min(3, Math.floor(p * 3) + 1);
    if (r.bottom > -200 && r.top < vh() + 200) {
      $$('.panel', track).forEach(pn => {
        const img = $('.panel__img img', pn);
        if (!img) return;
        const pr = pn.getBoundingClientRect();
        const c = (pr.left + pr.width / 2 - vw() / 2) / vw();
        img.style.setProperty('--px', (-c * 40).toFixed(1) + 'px');
        img.style.setProperty('--sc', (1.08 + .06 * clamp(Math.abs(c))).toFixed(3));
      });
    }
  }

  /* =========================================================
     Imagen que se abre (#ventana)
     ========================================================= */
  const expand = $('#ventana');
  function updateExpand() {
    if (!expand || !root.classList.contains('js-ready')) return;
    const r = expand.getBoundingClientRect();
    const total = expand.offsetHeight - vh();
    if (total <= 0) return;
    const p = clamp(-r.top / total);
    const o = ease(clamp(p / .7));
    const small = vw() < 640;
    expand.style.setProperty('--ix', lerp(small ? 10 : 30, 0, o).toFixed(2) + '%');
    expand.style.setProperty('--iy', lerp(small ? 26 : 22, 0, o).toFixed(2) + '%');
    expand.style.setProperty('--r', lerp(40, 0, o).toFixed(1) + 'px');
    expand.style.setProperty('--is', lerp(1.25, 1, o).toFixed(3));
    expand.style.setProperty('--to', (1 - clamp(o / .4)).toFixed(3));
    const eo = clamp((p - .72) / .18);
    expand.style.setProperty('--eo', eo.toFixed(3));
    expand.classList.toggle('is-end', eo > .35);
    const end = $('.expand__end', expand);
    if (end) end.style.pointerEvents = eo > .4 ? 'auto' : 'none';
  }

  /* =========================================================
     Manifiesto (palabra por palabra)
     ========================================================= */
  function updateManifesto() {
    if (!manifesto || !mWords.length) return;
    const r = manifesto.getBoundingClientRect();
    const h = vh();
    const start = h * .85, end = h * .42;
    const p = clamp((start - r.top) / (r.height + start - end));
    const n = mWords.length;
    mWords.forEach((w, i) => w.classList.toggle('on', i < p * n + (p >= .98 ? 1 : 0)));
    mMarks.forEach(m => m.el.classList.toggle('lit', !!m.last && m.last.classList.contains('on')));
  }

  /* =========================================================
     Proceso
     ========================================================= */
  const steps = $$('.step'), procImgs = $$('#procImgs img'), stepsBox = $('#steps');
  let activeStep = 0;
  function updateProcess() {
    if (!stepsBox || !steps.length) return;
    const r = stepsBox.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh() + 100) return;
    stepsBox.style.setProperty('--sp', clamp((vh() * .55 - r.top) / r.height).toFixed(3));
    let best = 0, bd = Infinity;
    steps.forEach((s, i) => {
      const sr = s.getBoundingClientRect();
      const d = Math.abs(sr.top + sr.height / 2 - vh() / 2);
      if (d < bd) { bd = d; best = i; }
    });
    if (best !== activeStep || !steps[best].classList.contains('is-active')) {
      activeStep = best;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === best));
      procImgs.forEach((im, i) => im.classList.toggle('is-active', i === best));
    }
  }

  /* =========================================================
     Parallax interno de ambientes
     ========================================================= */
  const roomImgs = $$('.bento__i img[data-speed]');
  function updateRooms() {
    const h = vh();
    roomImgs.forEach(img => {
      const f = img.closest('.bento__i');
      const r = f.getBoundingClientRect();
      if (r.bottom < -50 || r.top > h + 50) return;
      const c = r.top + r.height / 2 - h / 2;
      const lim = r.height * .08;
      const y = clamp(-c * parseFloat(img.dataset.speed), -lim, lim);
      img.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }

  /* =========================================================
     Barra de progreso, header y hero (scroll)
     ========================================================= */
  const header = $('#header'), progress = $('.progress span');
  let lastY = window.scrollY;
  function updateGlobal() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - vh();
    if (progress) progress.style.setProperty('--p', max > 0 ? clamp(y / max).toFixed(4) : 0);
    if (header && !document.body.classList.contains('menu-open')) {
      if (y > lastY + 6 && y > 240) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 120) header.classList.remove('is-hidden');
    }
    lastY = y;
    if (hero) {
      const hh = hero.offsetHeight;
      if (y < hh * 1.2) {
        hero.style.setProperty('--close', clamp(y / (hh * .85)).toFixed(3));
        hero.style.setProperty('--py', (y * .18).toFixed(1) + 'px');
      }
    }
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateGlobal(); updateManifesto(); updatePin(); updateExpand(); updateProcess(); updateRooms(); geometryReveal();
    });
  }
  function onResize() {
    setupPin(); dust.resize();
    onScroll();
  }

  /* =========================================================
     Simulador de luz
     ========================================================= */
  const sim = (function () {
    const frame = $('.sim__frame'), lamasBox = $('#simLamas'), range = $('#simRange');
    if (!frame || !lamasBox || !range) return { tick() {} };
    for (let i = 0; i < 18; i++) { const l = document.createElement('i'); l.style.setProperty('--i', i); lamasBox.appendChild(l); }
    const btns = $$('.seg button');
    const MODES = {
      soft: { lc: 'rgba(255,255,255,.55)', v: 60 },
      filter: { lc: 'rgba(203,191,166,.8)', v: 45 },
      dark: { lc: 'rgba(0,0,0,1)', v: 0 }
    };
    let mode = 'soft', auto = false, started = false, t0 = 0, cur = 0;
    function apply(v) {
      cur = v;
      frame.style.setProperty('--sa', (v * .82).toFixed(1) + 'deg');
      const br = mode === 'dark' ? .25 : .45 + .55 * (v / 100);
      frame.style.setProperty('--br', br.toFixed(2));
      frame.style.setProperty('--g', (mode === 'dark' ? 0 : v / 100 * .8).toFixed(2));
      range.value = Math.round(v);
      range.style.setProperty('--fill', Math.round(v) + '%');
    }
    function stopAuto() { auto = false; lamasBox.classList.remove('intro'); }
    function setMode(m) {
      mode = m; stopAuto();
      frame.style.setProperty('--lc', MODES[m].lc);
      btns.forEach(b => { const on = b.dataset.mode === m; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      lamasBox.classList.add('intro');
      apply(MODES[m].v);
      setTimeout(() => lamasBox.classList.remove('intro'), 1500);
    }
    btns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    range.addEventListener('input', () => { stopAuto(); apply(+range.value); });
    frame.addEventListener('pointerdown', stopAuto);
    frame.style.setProperty('--lc', MODES.soft.lc);
    btns[0] && btns[0].classList.add('is-on');
    apply(0);
    function start() {
      if (started) return;
      started = true;
      lamasBox.classList.add('intro');
      apply(55);
      setTimeout(() => { lamasBox.classList.remove('intro'); auto = true; t0 = performance.now(); }, 1500);
    }
    function tick(t) {
      const r = frame.getBoundingClientRect();
      const inV = r.top < vh() * .9 && r.bottom > vh() * .1;
      if (inV) start();
      if (auto && inV && !reduced) apply(55 + 28 * Math.sin((t - t0) / 1600));
    }
    return { tick };
  })();

  /* =========================================================
     Mayoreo / Menudeo
     ========================================================= */
  function setupTabs() {
    const sw = $('.switch');
    if (!sw) return;
    const tabs = $$('[role=tab]', sw);
    const panels = $$('.mpanel');
    const words = $$('.bigword span');
    function select(i) {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      words.forEach((w, k) => w.classList.toggle('is-active', k === i));
      sw.style.setProperty('--tx', (i * 100) + '%');
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = e.key === 'ArrowRight' ? Math.min(i + 1, tabs.length - 1) : Math.max(i - 1, 0);
          select(n); tabs[n].focus();
        }
      });
    });
    select(0);
  }

  /* =========================================================
     Comparador antes / después
     ========================================================= */
  const cmp = (function () {
    const box = $('#compare'), input = $('#cmpRange');
    if (!box || !input) return { tick() {} };
    let auto = true, t0 = performance.now();
    const set = v => { box.style.setProperty('--pos', v.toFixed(1) + '%'); input.value = Math.round(v); };
    const stop = () => { auto = false; };
    input.addEventListener('input', () => { stop(); set(+input.value); });
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => input.addEventListener(ev, stop, { passive: true }));
    set(25);
    return {
      tick(t) {
        if (!auto || reduced) return;
        const r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh()) return;
        set(50 + 25 * Math.sin((t - t0) / 1500));
      }
    };
  })();

  /* =========================================================
     Spotlight y tilt 3D
     ========================================================= */
  function setupCards() {
    $$('.spot').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        if (canHover && !reduced && card.classList.contains('tilt')) {
          card.style.setProperty('--ry', ((x / r.width - .5) * 12).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((.5 - y / r.height) * 12).toFixed(2) + 'deg');
        }
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }

  /* =========================================================
     SVG decorativos (anillo de lamas, rayos de la Estrella)
     ========================================================= */
  function setupSvg() {
    const NS = 'http://www.w3.org/2000/svg';
    const ring = $('#ringLamas');
    if (ring) {
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI * 2 / 36, l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', (62 * Math.cos(a)).toFixed(2)); l.setAttribute('y1', (62 * Math.sin(a)).toFixed(2));
        l.setAttribute('x2', (94 * Math.cos(a)).toFixed(2)); l.setAttribute('y2', (94 * Math.sin(a)).toFixed(2));
        ring.appendChild(l);
      }
    }
    const sp = $('#skySpokes');
    if (sp) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI * 2 / 16, l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', 720); l.setAttribute('y1', 120);
        l.setAttribute('x2', (720 + 56 * Math.cos(a)).toFixed(2)); l.setAttribute('y2', (120 + 56 * Math.sin(a)).toFixed(2));
        sp.appendChild(l);
      }
    }
    const st = $('#skyStroke');
    if (st) st.setAttribute('pathLength', '1');
  }

  /* =========================================================
     Formulario → WhatsApp
     ========================================================= */
  function setupForm() {
    const form = $('#form');
    if (!form) return;
    if (!WHATSAPP_NUMBER) { const b = $('#formBtn'); if (b) b.hidden = true; const n = $('.form__note'); if (n) n.textContent = 'Por ahora escríbenos al teléfono 222 354 8198.'; }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = form.nombre.value.trim();
      const field = form.nombre.closest('.field');
      const err = $('#err-nombre');
      if (!nombre) {
        field.classList.add('has-err'); err.textContent = 'Dinos tu nombre para poder atenderte.'; form.nombre.focus(); return;
      }
      field.classList.remove('has-err'); err.textContent = '';
      if (!WHATSAPP_NUMBER) return;
      const detalle = form.detalle.value.trim() || 'Aún no tengo medidas exactas';
      const text = 'Hola Decorstyle, soy ' + nombre + '. Me interesa: ' + form.interes.value + '. Detalles: ' + detalle + '. ¿Me ayudan con una cotización?';
      const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
      const w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
    form.nombre.addEventListener('input', () => { form.nombre.closest('.field').classList.remove('has-err'); $('#err-nombre').textContent = ''; });
  }

  /* =========================================================
     Menú móvil
     ========================================================= */
  function setupMenu() {
    const burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    const set = open => {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', !open);
      if (open && header) header.classList.remove('is-hidden');
    };
    burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (vw() >= 1024) set(false); });
  }

  /* =========================================================
     Bucle continuo (polvo, simulador, comparador)
     ========================================================= */
  function loop(t) {
    if (!document.hidden) {
      if (hero && hero.getBoundingClientRect().bottom > 0) dust.draw(t);
      sim.tick(t);
      cmp.tick(t);
    }
    requestAnimationFrame(loop);
  }

  /* =========================================================
     Init
     ========================================================= */
  function init() {
    root.classList.remove('no-js');
    setupWhatsApp();
    setupSplits();
    setupSvg();
    setupReveals();
    setupTabs();
    setupCards();
    setupForm();
    setupMenu();
    setupPin();
    runLoader();
    onScroll();
    updateManifesto(); updateExpand(); updateProcess(); updateRooms(); updateGlobal();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', () => { setupPin(); onScroll(); setTimeout(onScroll, 2000); });
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
