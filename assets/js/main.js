// Animations use Motion (motion.dev), the vanilla-JS successor of Framer Motion.
// The page is fully readable without this file or the CDN: nothing is hidden by CSS.
(() => {
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Highlight the section in view
  const links = $('.nav-link');
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      links.forEach((l) => l.setAttribute('aria-current', String(l.hash === `#${e.target.id || 'top'}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $('main > section[id], main > section:first-child').forEach((s) => spy.observe(s));

  // Videos: play only while visible, with a manual pause button
  $('[data-video]').forEach((wrap) => {
    const video = wrap.querySelector('video');
    const btn = wrap.querySelector('[data-video-toggle]');
    let userPaused = reduced;
    const label = () => {
      btn.querySelector('.material-symbols-outlined').textContent = video.paused ? 'play_arrow' : 'pause';
      btn.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
    };
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    btn.addEventListener('click', () => {
      userPaused = !video.paused;
      userPaused ? video.pause() : video.play();
    });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.15 }).observe(wrap);
    label();
  });

  if (reduced || !window.Motion) return;
  const { animate, inView, scroll, stagger } = window.Motion;
  const ease = [0.22, 1, 0.36, 1];
  const spring = { type: 'spring', stiffness: 320, damping: 24 };

  // Scroll progress bar + parallax
  scroll(animate('.progress', { scaleX: [0, 1] }, { ease: 'linear' }));
  $('[data-parallax]').forEach((el) => {
    scroll(animate(el, { y: ['-5%', '5%'] }, { ease: 'linear' }), {
      target: el.parentElement, offset: ['start end', 'end start'],
    });
  });
  $('[data-drift]').forEach((el) => {
    scroll(animate(el, { x: ['0%', '-25%'] }, { ease: 'linear' }), {
      target: el.parentElement, offset: ['start end', 'end start'],
    });
  });

  // Landing: hero entrance and figures start once the loading screen clears
  const heroItems = $('[data-hero]');
  const counters = $('[data-count]');
  heroItems.forEach((el) => { el.style.opacity = 0; });
  counters.forEach((el) => { el.textContent = '0'; });
  const land = () => {
    animate(heroItems, { opacity: [0, 1], y: [34, 0], filter: ['blur(8px)', 'blur(0px)'] },
      { duration: 0.9, delay: stagger(0.12), ease });
    counters.forEach((el) => {
      inView(el, () => {
        animate(0, Number(el.dataset.count), { duration: 2.2, delay: 0.5, ease: 'easeOut', onUpdate: (v) => { el.textContent = Math.round(v); } });
      }, { amount: 0.6 });
    });
  };
  if (window.skyReady) land();
  else document.addEventListener('sky:ready', land, { once: true });

  // Reveal on scroll (single items)
  $('[data-reveal]').forEach((el) => {
    el.style.opacity = 0;
    inView(el, () => { animate(el, { opacity: [0, 1], y: [32, 0] }, { duration: 0.7, ease }); }, { amount: 0.2 });
  });

  // Reveal on scroll (staggered grids)
  $('[data-stagger]').forEach((grid) => {
    const items = [...grid.children];
    items.forEach((i) => { i.style.opacity = 0; });
    inView(grid, () => {
      animate(items, { opacity: [0, 1], y: [40, 0], scale: [0.96, 1] }, { duration: 0.65, delay: stagger(0.07), ease });
    }, { amount: 0.1 });
  });

  // Mouse effects, fine pointers only
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Cursor: a small pulsing node that follows the pointer
  const dot = document.body.appendChild(document.createElement('div'));
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  addEventListener('pointermove', (e) => {
    dot.classList.add('cursor-on');
    dot.classList.toggle('is-link', Boolean(e.target.closest('a, button, select')));
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('cursor-on'));

  // Position of the pointer inside an element, from -0.5 to 0.5
  const local = (el, e) => {
    const r = el.getBoundingClientRect();
    return { px: e.clientX - r.left, py: e.clientY - r.top, nx: (e.clientX - r.left) / r.width - 0.5, ny: (e.clientY - r.top) / r.height - 0.5 };
  };

  // Spotlight glow
  $('.card, #industries .glass').forEach((el) => {
    el.classList.add('spot');
    el.addEventListener('pointermove', (e) => {
      const { px, py } = local(el, e);
      el.style.setProperty('--mx', `${px}px`);
      el.style.setProperty('--my', `${py}px`);
    });
  });

  // Cards lift and tilt toward the pointer
  $('[data-lift]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const { nx, ny } = local(el, e);
      animate(el, { y: -8, rotateX: -ny * 6, rotateY: nx * 6, transformPerspective: 900 }, spring);
    });
    el.addEventListener('pointerleave', () => animate(el, { y: 0, rotateX: 0, rotateY: 0 }, spring));
  });

  // Magnetic buttons
  $('.btn').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const { nx, ny } = local(el, e);
      animate(el, { x: nx * 10, y: ny * 8 }, spring);
    });
    el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, spring));
  });
})();
