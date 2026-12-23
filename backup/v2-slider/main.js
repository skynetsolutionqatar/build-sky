// Page behaviour. Motion (motion.dev) handles the reveals; the page reads fine without it.
(() => {
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const one = (s, root = document) => root.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const top = one('.top');
  const onScroll = () => top.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = one('[data-menu-toggle]');
  const menu = one('#menu');
  const setMenu = (open) => { menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const links = $('.pillnav a');
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      links.forEach((l) => l.setAttribute('aria-current', String(l.hash === `#${e.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $('main > section').forEach((s) => spy.observe(s));

  $('[data-video]').forEach((wrap) => {
    const video = one('video', wrap);
    const btn = one('[data-video-toggle]', wrap);
    let paused = reduced;
    const label = () => { btn.textContent = video.paused ? 'Play video' : 'Pause video'; };
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    btn.addEventListener('click', () => { paused = !video.paused; paused ? video.pause() : video.play(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !paused) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.15 }).observe(wrap);
    label();
  });

  // Sliders with arrows and a position counter
  $('[data-slider]').forEach((box) => {
    const rail = one('.rail', box);
    const [prev, next] = $('.pager button', box);
    const count = one('.pager span', box);
    const update = () => {
      const items = [...rail.children].filter((c) => !c.hidden);
      const step = items.length ? items[0].offsetWidth + 24 : 1;
      const end = rail.scrollWidth - rail.clientWidth - 2;
      const at = rail.scrollLeft >= end && end > 0 ? items.length : Math.round(rail.scrollLeft / step) + 1;
      count.textContent = items.length ? `${Math.min(at, items.length)} / ${items.length}` : '0 / 0';
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= end;
    };
    const move = (dir) => rail.scrollBy({ left: dir * (rail.firstElementChild.offsetWidth || 320) + dir * 24 });
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    // Search and filters live in shop.js; recount after they run
    box.addEventListener('input', () => { rail.scrollLeft = 0; requestAnimationFrame(update); });
    box.addEventListener('click', (e) => { if (e.target.closest('[data-filter]')) { rail.scrollLeft = 0; requestAnimationFrame(update); } });
    rail.style.scrollBehavior = reduced ? 'auto' : 'smooth';
    update();
  });

  // Pillar links apply the matching product filter
  $('[data-jump]').forEach((a) => a.addEventListener('click', () => one(`[data-filter="${a.dataset.jump}"]`).click()));

  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    const dot = document.body.appendChild(document.createElement('div'));
    dot.className = 'dot';
    dot.hidden = true;
    addEventListener('pointermove', (e) => { dot.hidden = false; dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { dot.hidden = true; });
  }

  if (reduced || !window.Motion) return;
  const { animate, inView } = window.Motion;
  const ease = [0.22, 1, 0.36, 1];
  const counters = $('[data-count]');
  counters.forEach((el) => { el.textContent = '0'; });
  const land = () => {
    animate('.hero-copy', { opacity: [0, 1], y: [30, 0] }, { duration: 0.9, ease });
    counters.forEach((el) => {
      inView(el, () => {
        animate(0, Number(el.dataset.count), { duration: 2, ease: 'easeOut', onUpdate: (v) => { el.textContent = Math.round(v); } });
      }, { amount: 0.6 });
    });
  };
  if (window.skyReady) land();
  else document.addEventListener('sky:ready', land, { once: true });
  $('[data-reveal]').forEach((el) => {
    el.style.opacity = 0;
    inView(el, () => { animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.7, ease }); }, { amount: 0.1 });
  });
})();
