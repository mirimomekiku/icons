/* Retro 95 site: smooth scroll and stepped, pixel-feeling motion with GSAP (served from ./vendor, no network).
   Everything works without it: content is visible by default and animation only starts when GSAP loads and the
   visitor has not asked for reduced motion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap && !!window.ScrollTrigger && !!window.ScrollSmoother;
  const still = /[?&]still\b/.test(location.search);
  const animate = hasGsap && !reduced && !still;
  document.documentElement.classList.add('js');
  const yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();

  // ---------------------------------------------------------------- gallery search (works without GSAP)
  const q = $('#q');
  if (q) {
    const tiles = $$('#tiles figure');
    const out = $('#shown');
    const none = $('#none');
    const run = () => {
      const v = q.value.trim().toLowerCase();
      let n = 0;
      tiles.forEach((t) => {
        const hit = !v || t.dataset.n.includes(v);
        t.hidden = !hit;
        if (hit) n++;
      });
      if (out) out.textContent = v ? `${n} match${n === 1 ? '' : 'es'}` : `showing ${tiles.length} of ${out.dataset.total}`;
      if (none) none.hidden = n > 0;
      if (animate) ScrollTrigger.refresh();
    };
    q.addEventListener('input', run);
    run();
  }

  // ---------------------------------------------------------------- colour demo (works without GSAP)
  const COLS = [['#008080', 'Teal'], ['#000080', 'Navy'], ['#800080', 'Purple'], ['#800000', 'Maroon'], ['#008000', 'Green'], ['#808000', 'Olive'], ['#c0c0c0', 'Silver']];
  const demo = $('#demo');
  let manual = false;
  const setBox = (i, fromUser) => {
    if (!demo) return;
    const [hex, name] = COLS[i];
    document.documentElement.style.setProperty('--box', hex);
    const h = $('#hex');
    if (h) h.textContent = `${hex.toUpperCase()}  ${name}`;
    $$('#swatches button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (fromUser) manual = true;
  };
  if (demo) {
    const sw = $('#swatches');
    COLS.forEach(([hex, name], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.background = hex;
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => setBox(i, true));
      sw.append(b);
    });
    setBox(0, false);
  }

  // ---------------------------------------------------------------- anchors
  const toTarget = (hash, smoother) => {
    const el = hash && $(hash);
    if (!el) return false;
    if (smoother) smoother.scrollTo(el, true, 'top 96px');
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', hash);
    return true;
  };

  if (!animate) {
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => toTarget(a.getAttribute('href'), null) && e.preventDefault()));
    return;
  }

  // ---------------------------------------------------------------- GSAP
  document.documentElement.classList.add('smooth');
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
  const smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.15, smoothTouch: 0.1 });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => toTarget(a.getAttribute('href'), smoother) && e.preventDefault()));
  const steps = (n) => `steps(${n})`;

  const nav = $('.nav');
  if (nav) ScrollTrigger.create({ start: 80, end: 'max', toggleClass: { targets: nav, className: 'small' } });

  // hero: stepped entrance, floating tiles, pointer parallax
  const tiles = $$('.stage .tile');
  if (tiles.length) {
    const tl = gsap.timeline({ defaults: { ease: steps(7) } });
    tl.from('.hero h1 .pt', { x: -80, opacity: 0, duration: 0.7, stagger: 0.15 })
      .from('.hero .lead, .hero .cta', { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 }, '-=0.3')
      .from(tiles, { scale: 0, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.2);
    tiles.forEach((t, i) => gsap.to(t, { y: i % 2 ? 12 : -12, duration: 1.1 + (i % 3) * 0.35, repeat: -1, yoyo: true, ease: steps(5), delay: i * 0.1 }));
    const stage = $('.stage');
    if (stage && matchMedia('(pointer: fine)').matches) {
      const movers = tiles.map((t, i) => ({ qx: gsap.quickTo(t, 'x', { duration: 0.6, ease: steps(6) }), d: (i % 4) * 8 + 6 }));
      addEventListener('pointermove', (e) => {
        const nx = e.clientX / innerWidth - 0.5;
        movers.forEach((m) => m.qx(nx * m.d * 2));
      });
    }
  }

  // marquee rows
  $$('.marq .row').forEach((row, i) => {
    row.append(...row.cloneNode(true).children);
    gsap.fromTo(row, { x: i % 2 ? '-50%' : '0%' }, { x: i % 2 ? '0%' : '-50%', duration: 46, ease: 'none', repeat: -1 });
  });

  // section titles draw in by clipping, in steps
  $$('.sec-head .pt, .doc-hero .pt').forEach((t) => {
    gsap.fromTo(t, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -2% 0 0)', duration: 0.8, ease: steps(12), scrollTrigger: { trigger: t, start: 'top 90%', once: true } });
  });

  // reveals
  $$('[data-reveal]').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 0.7, ease: steps(7), scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  $$('[data-stagger]').forEach((g) => gsap.from(g.children, { y: 44, opacity: 0, duration: 0.6, ease: steps(6), stagger: 0.09, scrollTrigger: { trigger: g, start: 'top 85%', once: true } }));

  // counters
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', snap: { v: 1 }, scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('en-US')) });
  });

  // colour section: scrolling steps the box colour until the visitor picks one
  if (demo) {
    ScrollTrigger.create({
      trigger: '.colour', start: 'top 55%', end: 'bottom 45%',
      onUpdate: (self) => {
        if (!manual) setBox(Math.min(COLS.length - 1, Math.floor(self.progress * COLS.length)), false);
      },
    });
    gsap.from('.demo .tile', { scale: 0.4, opacity: 0, duration: 0.6, ease: steps(6), scrollTrigger: { trigger: '.demo', start: 'top 80%', once: true } });
  }

  // apps: pinned horizontal scroller on wide screens
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const track = $('.track');
    if (!track) return;
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 32);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.apps', start: 'top top', end: () => `+=${dist()}`, pin: '.apps .pin', scrub: 0.6, invalidateOnRefresh: true } });
  });

  // deep links such as index.html#icons
  if (location.hash && $(location.hash)) addEventListener('load', () => setTimeout(() => smoother.scrollTo($(location.hash), false, 'top 96px'), 50));

  // document pages: the table of contents stays pinned (position: sticky does not work inside ScrollSmoother)
  mm.add('(min-width: 861px)', () => {
    if ($('.toc') && $('.doc .wrap > article')) ScrollTrigger.create({ trigger: '.toc', start: 'top 96px', endTrigger: '.doc .wrap > article', end: 'bottom bottom', pin: true, pinSpacing: false });
  });

  // document pages: table of contents follows the reading position
  const links = $$('.toc a');
  if (links.length) {
    $$('.paper h2[id]').forEach((h) => {
      ScrollTrigger.create({
        trigger: h, start: 'top 40%', end: 'bottom top',
        onToggle: (self) => {
          if (self.isActive) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${h.id}`));
        },
      });
    });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
