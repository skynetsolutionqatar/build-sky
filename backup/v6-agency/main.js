// Page behaviour: header, menu, hero slider and the scroll effects. No libraries.
(() => {
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const one = (s, root = document) => root.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // ---------- Menu ----------
  const toggle = one('[data-menu-toggle]');
  const menu = one('#menu');
  const setMenu = (open) => { menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const links = $('.nav a');
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      links.forEach((l) => l.setAttribute('aria-current', String(l.hash === `#${e.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $('main > section').forEach((s) => spy.observe(s));

  // ---------- Hero slider ----------
  const hero = one('.hero');
  const slides = $('.slide', hero);
  const bars = $('.bars i', hero);
  const next = one('[data-next]', hero);
  const pauseBtn = one('[data-pause]', hero);
  const DURATION = 7000;
  let index = 0;
  let elapsed = 0;
  let paused = reduced;
  let visible = true;

  const playActive = () => slides.forEach((slide, i) => {
    const video = one('video', slide);
    if (!video) return;
    if (i === index && visible && !paused) video.play().catch(() => {});
    else video.pause();
  });
  const show = (to) => {
    index = (to + slides.length) % slides.length;
    elapsed = 0;
    slides.forEach((s, i) => s.classList.toggle('on', i === index));
    bars.forEach((b, i) => b.style.setProperty('--p', i < index ? '100%' : '0%'));
    const after = slides[(index + 1) % slides.length];
    one('img', next).src = after.dataset.thumb;
    one('b', next).textContent = after.dataset.label;
    playActive();
  };
  next.addEventListener('click', () => show(index + 1));
  $('.bars button', hero).forEach((b, i) => b.addEventListener('click', () => show(i)));
  const label = () => { pauseBtn.textContent = paused ? 'Play' : 'Pause'; };
  pauseBtn.addEventListener('click', () => { paused = !paused; label(); playActive(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; playActive(); }, { threshold: 0.1 }).observe(hero);
  label();
  show(0);

  let last = performance.now();
  const tick = (now) => {
    const step = Math.min(now - last, 100);
    last = now;
    if (!paused && visible && !document.hidden) {
      elapsed += step;
      bars[index].style.setProperty('--p', `${clamp(elapsed / DURATION) * 100}%`);
      if (elapsed >= DURATION) show(index + 1);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Videos further down play only while on screen
  $('[data-video]').forEach((wrap) => {
    const video = one('video', wrap);
    const btn = one('[data-video-toggle]', wrap);
    let stopped = reduced;
    const text = () => { btn.textContent = video.paused ? 'Play video' : 'Pause video'; };
    video.addEventListener('play', text);
    video.addEventListener('pause', text);
    btn.addEventListener('click', () => { stopped = !video.paused; stopped ? video.pause() : video.play(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.15 }).observe(wrap);
    text();
  });

  // Footer and pillar links apply the matching product filter
  $('[data-jump]').forEach((a) => a.addEventListener('click', () => one(`[data-filter="${a.dataset.jump}"]`).click()));

  // ---------- Reveal on scroll, staggered across a row ----------
  const reveal = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--d', `${Math.min(i, 5) * 0.1}s`);
      e.target.classList.add('in');
      reveal.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $('[data-reveal]').forEach((el) => reveal.observe(el));

  // Figures count up once seen
  const count = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
      count.unobserve(target);
      const end = Number(target.dataset.count);
      const start = performance.now();
      const frame = (now) => {
        const p = clamp((now - start) / 1800);
        target.textContent = Math.round(end * (1 - (1 - p) ** 3));
        if (p < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }, { threshold: 0.6 });
  if (!reduced) $('[data-count]').forEach((el) => { el.textContent = '0'; count.observe(el); });

  // ---------- Scroll-linked effects ----------
  const top = one('.top');
  const dark = $('.dk');
  const statement = one('[data-fill]');
  const showcase = one('.showcase');
  const panels = $('.panel', showcase);
  const drift = $('[data-parallax]');

  if (!reduced) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
    document.documentElement.classList.add('pinned');
    // Keyboard users: bring a focused panel into view
    panels.forEach((panel, i) => panel.addEventListener('focusin', () => {
      const travel = showcase.offsetHeight - innerHeight;
      scrollTo({ top: showcase.offsetTop + travel * ((i + 0.5) / panels.length) });
    }));
  }
  const lit = $('span', statement);

  const update = () => {
    // Header turns solid once past the dark hero
    const under = dark.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; });
    top.classList.toggle('solid', !under);
    if (reduced) return;

    const s = statement.getBoundingClientRect();
    const read = clamp((innerHeight * 0.85 - s.top) / (s.height + innerHeight * 0.3));
    lit.forEach((w, i) => w.classList.toggle('lit', i < read * lit.length));

    // Giant words hand over to each other: the leaving one blurs out as the next sharpens
    const r = showcase.getBoundingClientRect();
    const at = clamp(-r.top / (r.height - innerHeight)) * panels.length;
    panels.forEach((panel, i) => {
      let d = at - (i + 0.5); // 0 when this word is centred
      if (i === 0) d = Math.max(d, 0);
      if (i === panels.length - 1) d = Math.min(d, 0);
      const away = clamp((Math.abs(d) - 0.3) / 0.3);
      const copy = one('.panel-copy', panel);
      panel.style.opacity = 1 - clamp((Math.abs(d) - 0.35) / 0.35);
      panel.style.pointerEvents = away < 0.5 ? 'auto' : 'none';
      copy.style.filter = `blur(${away * 16}px)`;
      copy.style.transform = `translateY(${-d * 120}px)`;
      one('img', panel).style.transform = `scale(${1.08 + d * 0.08})`;
    });

    drift.forEach((img) => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const offset = (box.top + box.height / 2 - innerHeight / 2) / (innerHeight + box.height);
      img.style.transform = `translateY(${offset * -12}%) scale(1.14)`;
    });
  };
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
})();
