// Visual effects layer. Loaded after main.js; everything here is decorative and skipped for reduced motion.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktop = matchMedia('(min-width: 901px)').matches;

  /* Scroll progress bar (kept for reduced motion too: it is feedback, not decoration) */
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  if (reduced) return;

  /* Cursor spotlight on the background */
  if (fine) {
    const spot = document.createElement('div'); spot.className = 'spotlight'; spot.setAttribute('aria-hidden', 'true');
    document.body.prepend(spot);
    const sx = gsap.quickTo(spot, 'x', { duration: .9, ease: 'power3' }), sy = gsap.quickTo(spot, 'y', { duration: .9, ease: 'power3' });
    addEventListener('pointermove', e => { sx(e.clientX); sy(e.clientY); });
  }

  /* Hero: synthwave grid floor + particle constellation */
  const hero = $('.hero');
  const floor = document.createElement('div'); floor.className = 'hero__floor'; floor.setAttribute('aria-hidden', 'true');
  hero.prepend(floor);

  const cv = document.createElement('canvas'); cv.className = 'hero__canvas'; cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, pts = [], mouse = { x: -9999, y: -9999 }, running = false, raf = 0;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.round((W * H) / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .4 }));
  };
  const LINK = 130, MOUSE = 190;
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
      if (d < MOUSE) { p.x -= dx * .012; p.y -= dy * .012; } // gently repelled by the cursor
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) { ctx.strokeStyle = `rgba(73,255,31,${(1 - d / LINK) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < MOUSE) { ctx.strokeStyle = `rgba(73,255,31,${(1 - dm / MOUSE) * .55})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = dm < MOUSE ? '#49ff1f' : 'rgba(242,245,239,.55)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  size(); addEventListener('resize', () => { size(); });
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? start() : stop())).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : hero.getBoundingClientRect().bottom > 0 && start()));

  /* Glitch on the hero title: every few seconds and on hover */
  const title = $('.hero__title');
  $$('.word', title).forEach(w => w.setAttribute('data-text', w.textContent));
  const glitch = () => { title.classList.remove('is-glitch'); void title.offsetWidth; title.classList.add('is-glitch'); setTimeout(() => title.classList.remove('is-glitch'), 650); };
  setTimeout(function loop() { if (!document.hidden) glitch(); setTimeout(loop, 3500 + Math.random() * 3000); }, 4500);
  title.addEventListener('pointerenter', glitch);

  /* Nav links: scramble on hover */
  const glyphs = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  $$('.nav__links a, .footer a').forEach(a => {
    const text = a.textContent; let id = 0;
    a.addEventListener('pointerenter', () => {
      let f = 0; clearInterval(id);
      id = setInterval(() => {
        a.textContent = [...text].map((c, i) => (i < f / 2 || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
        if (++f > text.length * 2) { clearInterval(id); a.textContent = text; }
      }, 28);
    });
  });

  /* Chapters: ghost numbers + velocity skew on slides */
  $$('.chapter').forEach((ch, i) => {
    const ghost = document.createElement('div'); ghost.className = 'chapter__ghost'; ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = String(i + 1).padStart(2, '0');
    $('.chapter__pin', ch).prepend(ghost);
    gsap.fromTo(ghost, { xPercent: 20 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  if (desktop) {
    const frames = $$('.slide__frame');
    const setSkew = gsap.quickSetter(frames, 'skewX', 'deg');
    const proxy = { skew: 0 };
    ScrollTrigger.create({
      onUpdate: self => {
        const s = gsap.utils.clamp(-7, 7, self.getVelocity() / -320);
        if (Math.abs(s) > Math.abs(proxy.skew)) {
          proxy.skew = s;
          gsap.to(proxy, { skew: 0, duration: .9, ease: 'power3', overwrite: true, onUpdate: () => setSkew(proxy.skew) });
        }
      }
    });
  }

  /* Section titles: neon flicker when they enter */
  $$('.chapter__title, .about__hello').forEach(t => ScrollTrigger.create({ trigger: t, start: 'top 80%', once: true, onEnter: () => t.classList.add('flicker') }));
})();
