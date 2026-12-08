(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // Footer year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Loading screen: hide once the page has loaded (shown for at least ~0.9s) ----------
  const root = document.documentElement;
  const hideLoader = () => {
    const wait = Math.max(0, 900 - performance.now());
    setTimeout(() => root.classList.add('loaded'), wait);
  };
  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', hideLoader, { once: true });
  setTimeout(() => root.classList.add('loaded'), 3500); // safety net for slow fonts/images

  // ---------- Scroll: nav border and scroll-to-top ----------
  const nav = document.getElementById('nav');
  const toTop = document.getElementById('toTop');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 8);
    toTop.classList.toggle('show', y > window.innerHeight * 0.6);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  toTop.addEventListener('click', (e) => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    // Keyboard users (detail === 0) get focus moved to the top so Tab continues from there
    if (e.detail === 0) document.querySelector('.brand').focus({ preventScroll: true });
  });

  // ---------- Mobile menu ----------
  const menuBtn = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // ---------- Reveal on scroll (staggered among siblings) ----------
  const revealEls = document.querySelectorAll('.reveal, .draw');
  if (reduceMotion || !hasIO) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('reveal')) {
          const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
          el.style.transitionDelay = `${Math.max(0, siblings.indexOf(el)) * 90}ms`;
          // Clear the delay afterwards so hover transitions stay snappy
          el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
        }
        el.classList.add('in');
        revealIO.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealIO.observe(el));
  }

  // ---------- Count-up for the 40% and 10% metrics ----------
  const countUp = (el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1600;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!reduceMotion && hasIO) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countIO.unobserve(entry.target);
        countUp(entry.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));
  }

  // ---------- Active nav link ----------
  const navLinks = [...links.querySelectorAll('a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (hasIO) {
    const spyIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spyIO.observe(s));
  }

  // ---------- Mouse effects (desktop only) ----------
  if (finePointer && !reduceMotion) {
    // Ticket card tilts slightly toward the cursor
    const ticket = document.getElementById('ticket');
    if (ticket) {
      ticket.addEventListener('mousemove', (e) => {
        const r = ticket.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        ticket.style.setProperty('--ry', `${x * 8}deg`);
        ticket.style.setProperty('--rx', `${-y * 8}deg`);
      });
      ticket.addEventListener('mouseleave', () => {
        ticket.style.setProperty('--ry', '0deg');
        ticket.style.setProperty('--rx', '0deg');
      });
    }

    // Spotlight follows the cursor on expertise cards
    document.querySelectorAll('.cards .card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    // Custom cursor: a dot that follows the mouse exactly and a ring that trails behind.
    // The ring grows over cards, links and buttons, and hides over text inputs.
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);
    root.classList.add('has-cursor');

    const CARD = '.card, .tags li, .jobs article, .steps li, .metrics > div';
    const LINK = 'a, button, label, [role="button"]';
    const TEXT = 'textarea, input';
    let mx = -100, my = -100, rx = -100, ry = -100, running = false;

    const follow = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(follow);
      else running = false;
    };

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!root.classList.contains('cursor-on')) { rx = mx; ry = my; root.classList.add('cursor-on'); }
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const overText = !!t?.closest(TEXT);
      const overLink = !overText && !!t?.closest(LINK);
      const overCard = !overText && !overLink && !!t?.closest(CARD);
      for (const el of [dot, ring]) {
        el.classList.toggle('is-text', overText);
        el.classList.toggle('is-card', overCard);
      }
      ring.classList.toggle('is-link', overLink);
    });

    document.addEventListener('mousedown', () => ring.classList.add('is-down'));
    document.addEventListener('mouseup', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
    window.addEventListener('blur', () => root.classList.remove('cursor-on'));
  }
})();
