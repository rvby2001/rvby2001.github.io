(() => {
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Render content ---------- */
  $('#year').textContent = new Date().getFullYear();
  $('#intro').textContent = D.intro;
  // Contact: mailto alone does nothing on PCs without a mail app, so show the address with copy / Gmail fallbacks.
  const mailto = 'mailto:' + D.email;
  $('#mailAddr').textContent = D.email; $('#mailAddr').href = mailto; $('#mailApp').href = mailto;
  $('#mailGmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(D.email);
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2600); };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(D.email); }
    catch (e) { const r = document.createRange(); r.selectNodeContents($('#mailAddr')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); }
    toast('Email copied: ' + D.email);
  };
  $('#mailBtn').addEventListener('click', () => {
    const p = $('#mailPanel'), opening = p.hidden;
    p.hidden = !opening; $('#mailBtn').setAttribute('aria-expanded', String(opening));
    if (opening) { copyEmail(); gsap.fromTo(p, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' }); }
  });
  $('#mailCopy').addEventListener('click', copyEmail);
  $('#linkedinBtn').href = D.linkedin;
  $('#marquee').innerHTML = [...D.skills, ...D.skills].map(s => `<span>${esc(s)}</span>`).join('');
  $('#experience').innerHTML = D.experience.map(e =>
    `<li><span class="yr">${esc(e.years)}</span><div><div class="co">${esc(e.company)}</div><div class="ti">${esc(e.title)}</div></div></li>`).join('');
  $('#software').innerHTML = D.software.map(s => `<li>${esc(s)}</li>`).join('');
  $('#languages').innerHTML = D.languages.map(([l, v]) => `<li><span>${esc(l)}</span><span class="bar"><i data-level="${v}"></i></span></li>`).join('');
  $('#education').innerHTML = `<strong>${esc(D.education.school)}</strong>${esc(D.education.fields)}`;

  const all = []; // flat list for the lightbox
  $('#index').innerHTML = D.chapters.map((c, i) =>
    `<li><a href="#${c.id}" data-preview="assets/slides/sm/${pad(c.slides[0][0])}.jpg">
      <span class="n">${pad(i + 1)}</span><span class="ti">${esc(c.title)}</span>
      <span class="t">${esc(c.tag)}</span><span class="c">${pad(c.slides.length)}</span></a></li>`).join('');

  $('#chapters').innerHTML = D.chapters.map((c, i) => {
    const slides = c.slides.map(([n, cap], j) => {
      const idx = all.push({ n, cap, chapter: c.title }) - 1;
      return `<figure class="slide" data-idx="${idx}" data-cursor="View" tabindex="0" role="button" aria-label="Open ${esc(c.title + ' — ' + cap)}">
        <div class="slide__frame"><img src="assets/slides/sm/${pad(n)}.jpg"
          srcset="assets/slides/sm/${pad(n)}.jpg 800w, assets/slides/lg/${pad(n)}.jpg 1920w"
          sizes="(max-width: 900px) 92vw, 52vw" alt="${esc(c.title + ' — ' + cap)}" loading="lazy" decoding="async"></div>
        <figcaption class="slide__cap"><span>${esc(cap)}</span><b>${pad(j + 1)}/${pad(c.slides.length)}</b></figcaption>
      </figure>`;
    }).join('');
    return `<section class="chapter" id="${c.id}">
      <div class="chapter__pin">
        <div class="chapter__head">
          <div><div class="chapter__num">CH.${pad(i + 1)} — ${pad(c.slides.length)} WORKS</div>
            <h2 class="chapter__title">${esc(c.title)}</h2><span class="chapter__tag">${esc(c.tag)}</span></div>
          <p class="chapter__blurb">${esc(c.blurb)}</p>
        </div>
        <div class="chapter__track">${slides}</div>
        <div class="chapter__progress"><i></i></div>
      </div>
    </section>`;
  }).join('');

  // Split helpers
  $$('[data-split]').forEach(el => {
    const walk = node => [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...ch.textContent].forEach(t => {
          const s = document.createElement('span'); s.className = 'char';
          s.textContent = t === ' ' ? ' ' : t; frag.appendChild(s);
        });
        ch.replaceWith(frag);
      } else walk(ch);
    });
    walk(el);
  });
  const intro = $('#intro');
  intro.innerHTML = intro.textContent.split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');

  /* ---------- Clock ---------- */
  const clock = $('#clock');
  const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }) + ' ICT'; };
  tick(); setInterval(tick, 1000);

  /* ---------- Smooth scroll ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6 }); else (target === 0 ? scrollTo({ top: 0 }) : target.scrollIntoView());
  }));

  /* ---------- Loader ---------- */
  const preload = ['assets/slides/lg/01.jpg', 'assets/slides/lg/02.jpg', ...D.chapters.map(c => `assets/slides/sm/${pad(c.slides[0][0])}.jpg`)];
  let done = 0; const prog = { v: 0 };
  const countEl = $('#loadCount'), barEl = $('#loadBar');
  const render = () => { countEl.textContent = String(Math.round(prog.v)).padStart(3, '0'); barEl.style.transform = `scaleX(${prog.v / 100})`; };
  let finished = false;
  const reveal = () => { document.body.classList.remove('is-loading'); const l = $('.loader'); l && l.remove(); lenis && lenis.start(); ScrollTrigger.refresh(); };
  const bump = () => {
    done++;
    gsap.to(prog, { v: (done / preload.length) * 100, duration: .4, ease: 'power2.out', overwrite: true, onUpdate: render });
    if (done >= preload.length) setTimeout(finish, 450);
  };
  if (reduced) reveal();
  else {
    preload.forEach(src => { const im = new Image(); im.onload = im.onerror = bump; im.src = src; });
    setTimeout(finish, 4000);                       // slow network: go anyway
    setTimeout(() => { if ($('.loader')) reveal(); }, 6500); // hard failsafe, never block the page
  }
  function finish() {
    if (finished) return; finished = true;
    prog.v = 100; render();
    const tl = gsap.timeline({ onComplete: reveal });
    tl.to('.loader__count, .loader__label, .loader__bar', { y: -30, opacity: 0, duration: .5, stagger: .06, ease: 'power3.in' })
      .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.1')
      .add(heroIntro(), '-=.55');
  }

  /* ---------- Hero ---------- */
  function heroIntro() {
    const tl = gsap.timeline();
    if (reduced) return tl;
    tl.from('.hero__title .char', { yPercent: 115, rotate: 8, duration: 1.2, stagger: .045, ease: 'expo.out' })
      .from('.hero__card', { opacity: 0, scale: .85, rotateY: -25, duration: 1.4, ease: 'expo.out' }, '<.15')
      .from('.hero__sub > *', { y: 24, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' }, '<.4')
      .from('.nav > *, .hero__meta, .hero__scroll', { y: -16, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' }, '<')
      .add(() => scramble($('[data-scramble]')), '<.2');
    return tl;
  }
  function scramble(el) {
    const final = el.textContent, glyphs = '█▓▒░<>/\\_-=+*#ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let f = 0;
    const id = setInterval(() => {
      el.textContent = final.split('').map((c, i) => (i < f / 2 ? c : c === ' ' ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      if (++f > final.length * 2) { clearInterval(id); el.textContent = final; }
    }, 35);
  }

  if (!reduced) {
    // Hero parallax on scroll
    gsap.to('.hero__title', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__card', { yPercent: 18, rotate: -3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // Marquee: endless + scroll-velocity boost
    const track = $('#marquee');
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: self => { const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300); gsap.to(loop, { timeScale: 1 + Math.abs(v), duration: .3, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.2, delay: .3 }); } });

    // About
    gsap.to('.about__photo img', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.about__photo', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.about__photo', start: 'top 80%' } });
    gsap.from('.about__hello', { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.about__hello', start: 'top 85%' } });
    gsap.to('.about__intro .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.about__intro', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    gsap.from('.timeline li, .chips li', { y: 30, opacity: 0, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '.about__cols', start: 'top 80%' } });
    $$('.langs i').forEach(i => gsap.to(i, { scaleX: +i.dataset.level, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: i, start: 'top 90%' } }));

    // Section tags & index rows
    $$('.section-tag').forEach(t => gsap.from(t, { opacity: 0, x: -40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 90%' } }));
    gsap.from('.index li', { yPercent: 60, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.index', start: 'top 80%' } });

    // Contact
    gsap.from('.contact__title .char', { yPercent: 115, duration: 1.1, stagger: .025, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 80%' } });
    gsap.from('.contact__actions > *', { y: 30, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.contact__actions', start: 'top 90%' } });
  } else {
    $$('.langs i').forEach(i => { i.style.transform = `scaleX(${i.dataset.level})`; });
  }

  /* ---------- Chapters: pinned horizontal galleries ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    $$('.chapter').forEach(ch => {
      const track = $('.chapter__track', ch), bar = $('.chapter__progress i', ch);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: 'top top', end: () => '+=' + dist(), pin: $('.chapter__pin', ch), scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      tl.to(track, { x: () => -dist(), ease: 'none' }, 0).to(bar, { scaleX: 1, ease: 'none' }, 0);
      gsap.from($$('.chapter__title, .chapter__num, .chapter__tag, .chapter__blurb', ch), { y: 50, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: ch, start: 'top 70%' } });
      gsap.from($$('.slide', ch).slice(0, 3), { x: 200, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: ch, start: 'top 60%' } });
    });
  });
  mm.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    $$('.slide').forEach(s => gsap.from(s, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 90%' } }));
  });

  /* ---------- Cursor, magnetic, tilt, index preview ---------- */
  if (finePointer) {
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: .1 }), dy = gsap.quickTo(dot, 'y', { duration: .1 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('pointerover', e => {
      const lab = e.target.closest('[data-cursor]'), hov = e.target.closest('a, button');
      cur.classList.toggle('is-label', !!lab); label.textContent = lab ? lab.dataset.cursor : '';
      cur.classList.toggle('is-hover', !lab && !!hov);
    });

    $$('[data-magnetic]').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' }), yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .35); yTo((e.clientY - r.top - r.height / 2) * .35); });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    const card = $('.hero__card-frame');
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      gsap.to(card, { rotateY: x * 16, rotateX: -y * 12, duration: .8, ease: 'power3.out' });
      gsap.to('.hero__glow', { x: x * 120, y: y * 120, duration: 1.2, ease: 'power3.out' });
    });

    const pv = $('.index__preview'), pvImg = $('img', pv);
    const px = gsap.quickTo(pv, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(pv, 'y', { duration: .5, ease: 'power3' });
    $$('.index a').forEach(a => {
      a.addEventListener('pointerenter', () => { pvImg.src = a.dataset.preview; gsap.to(pv, { opacity: 1, scale: 1, duration: .4, ease: 'power3.out' }); });
      a.addEventListener('pointerleave', () => gsap.to(pv, { opacity: 0, scale: .6, duration: .3 }));
      a.addEventListener('pointermove', e => { px(e.clientX + 24); py(e.clientY - 100); });
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let cur = 0;
  const show = i => {
    cur = (i + all.length) % all.length; const s = all[cur];
    lbImg.src = `assets/slides/lg/${pad(s.n)}.jpg`; lbImg.alt = `${s.chapter} — ${s.cap}`;
    lbCap.innerHTML = `<b>${esc(s.chapter.toUpperCase())}</b>${esc(s.cap)}`;
    gsap.fromTo(lbImg, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out' });
  };
  let opener = null;
  const open = i => { opener = document.activeElement; lb.hidden = false; lenis && lenis.stop(); show(i); gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .3 }); $('.lightbox__close').focus(); };
  const close = () => gsap.to(lb, { opacity: 0, duration: .25, onComplete: () => { lb.hidden = true; lenis && lenis.start(); opener && opener.focus && opener.focus({ preventScroll: true }); } });
  $('#chapters').addEventListener('click', e => { const s = e.target.closest('.slide'); if (s) open(+s.dataset.idx); });
  $('#chapters').addEventListener('keydown', e => { const s = e.target.closest('.slide'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+s.dataset.idx); } });
  // keep Tab inside the lightbox while it is open
  lb.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button', lb), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $('.lightbox__close').addEventListener('click', close);
  $('.lightbox__prev').addEventListener('click', () => show(cur - 1));
  $('.lightbox__next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
  });
})();
