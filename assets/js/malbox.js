
'use strict';

/* ============================================================
   MALBOX — PROJECT DOCUMENTATION
   Portfolio Theme | Navigation | Reading Progress
   Scroll Reveal | Image Validation
============================================================ */

(() => {

  function initialize() {

    const page = document.querySelector('.mb-page');
    if (!page) return;

    const root = document.documentElement;

    const header = page.querySelector('.topbar');

    const progressBar =
      page.querySelector('#xp-reading-progress');

    const chapters = [
      ...page.querySelectorAll('.xp-chapter[id]')
    ];

    const navLinks = [
      ...page.querySelectorAll(
        '.xp-rail-link, .mb-nav .nav-link'
      )
    ];

    const nav = page.querySelector('#nav');

    const menuToggle =
      page.querySelector('#menu-toggle');

    const themeToggle =
      page.querySelector('#theme-toggle');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let updateScheduled = false;

    /* ========================================================
       01 — PORTFOLIO THEME SYNCHRONIZATION
    ======================================================== */

    const themeKey = 'amine-portfolio-theme';

    try {

      const savedTheme =
        localStorage.getItem(themeKey);

      if (
        savedTheme === 'light' ||
        savedTheme === 'dark'
      ) {
        root.dataset.theme = savedTheme;
      }

    } catch (_) {}

    function updateThemeLabel() {

      const dark =
        root.dataset.theme !== 'light';

      themeToggle?.setAttribute(
        'aria-label',
        dark
          ? 'Switch to light mode'
          : 'Switch to dark mode'
      );

      const meta = document.querySelector(
        'meta[name="theme-color"]'
      );

      if (meta) {
        meta.content = dark
          ? '#090c0f'
          : '#f3f5ef';
      }

    }

    updateThemeLabel();

    themeToggle?.addEventListener('click', () => {

      root.dataset.theme =
        root.dataset.theme === 'light'
          ? 'dark'
          : 'light';

      try {

        localStorage.setItem(
          themeKey,
          root.dataset.theme
        );

      } catch (_) {}

      updateThemeLabel();

    });

    /* ========================================================
       02 — MOBILE NAVIGATION
    ======================================================== */

    function setMenuOpen(open) {

      nav?.classList.toggle('open', open);

      menuToggle?.setAttribute(
        'aria-expanded',
        String(open)
      );

      menuToggle?.setAttribute(
        'aria-label',
        open
          ? 'Close navigation menu'
          : 'Open navigation menu'
      );

    }

    menuToggle?.addEventListener('click', () => {

      setMenuOpen(
        !nav?.classList.contains('open')
      );

    });

    nav?.querySelectorAll('a[href]').forEach(link => {

      link.addEventListener('click', () => {
        setMenuOpen(false);
      });

    });

    document.addEventListener('keydown', event => {

      if (event.key === 'Escape') {
        setMenuOpen(false);
      }

    });

    /* ========================================================
       03 — READING PROGRESS & ACTIVE CHAPTER
    ======================================================== */

    function updatePageState() {

      updateScheduled = false;

      const scrollDistance = Math.max(
        0,
        root.scrollHeight - root.clientHeight
      );

      const fraction = scrollDistance > 0
        ? Math.min(
            1,
            Math.max(
              0,
              window.scrollY / scrollDistance
            )
          )
        : 0;

      if (progressBar) {

        progressBar.style.transform =
          `scaleX(${fraction})`;

      }

      const threshold = Math.max(
        (header?.offsetHeight || 84) + 22,
        Math.min(
          195,
          window.innerHeight * 0.24
        )
      );

      let activeId = chapters[0]?.id;

      for (const chapter of chapters) {

        const rect =
          chapter.getBoundingClientRect();

        if (rect.top <= threshold) {
          activeId = chapter.id;
        } else {
          break;
        }

      }

      const pageBottomReached =
        window.innerHeight + window.scrollY >=
        root.scrollHeight - 3;

      if (pageBottomReached && chapters.length) {

        activeId =
          chapters[chapters.length - 1].id;

      }

      for (const link of navLinks) {

        const current =
          link.getAttribute('href') ===
          `#${activeId}`;

        if (link.classList.contains('xp-rail-link')) {

          link.classList.toggle(
            'is-current',
            current
          );

        }

        if (link.classList.contains('nav-link')) {

          link.classList.toggle(
            'active',
            current
          );

        }

        if (current) {

          link.setAttribute(
            'aria-current',
            'location'
          );

        } else {

          link.removeAttribute('aria-current');

        }

      }

    }

    function schedulePageUpdate() {

      if (updateScheduled) return;

      updateScheduled = true;

      window.requestAnimationFrame(
        updatePageState
      );

    }

    window.addEventListener(
      'scroll',
      schedulePageUpdate,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      schedulePageUpdate
    );

    window.addEventListener(
      'pageshow',
      schedulePageUpdate
    );

    window.addEventListener(
      'load',
      schedulePageUpdate
    );

    /* ========================================================
       04 — SCROLL REVEAL
    ======================================================== */

    const revealElements = [
      ...page.querySelectorAll('.xp-reveal')
    ];

    let observer;

    if (
      'IntersectionObserver' in window &&
      !reducedMotion.matches
    ) {

      root.classList.add('xp-js');

      observer = new IntersectionObserver(

        entries => {

          for (const entry of entries) {

            if (!entry.isIntersecting) continue;

            entry.target.classList.add(
              'is-visible'
            );

            observer.unobserve(
              entry.target
            );

          }

        },

        {
          threshold: 0,
          rootMargin: '0px 0px -4% 0px'
        }

      );

      revealElements.forEach(element => {
        observer.observe(element);
      });

    } else {

      revealElements.forEach(element => {
        element.classList.add('is-visible');
      });

    }

    reducedMotion.addEventListener?.(
      'change',
      event => {

        if (!event.matches) return;

        observer?.disconnect();

        root.classList.remove('xp-js');

        revealElements.forEach(element => {
          element.classList.add('is-visible');
        });

      }
    );

    /* ========================================================
       05 — DEEP LINKS
    ======================================================== */

    function getCurrentHashTarget() {

      const rawHash =
        window.location.hash.slice(1);

      if (!rawHash) return null;

      try {

        return document.getElementById(
          decodeURIComponent(rawHash)
        );

      } catch (_) {

        return null;

      }

    }

    function activateHash(shouldScroll = false) {

      const target = getCurrentHashTarget();

      if (
        target &&
        page.contains(target)
      ) {

        target
          .closest('.xp-chapter')
          ?.classList.add('is-visible');

        if (shouldScroll) {

          window.requestAnimationFrame(() => {

            target.scrollIntoView({
              behavior: 'auto',
              block: 'start'
            });

          });

        }

      }

      schedulePageUpdate();

    }

    page.addEventListener('click', event => {

      if (!(event.target instanceof Element)) {
        return;
      }

      const link = event.target.closest(
        'a[href^="#"]'
      );

      if (!link) return;

      let target = null;

      try {

        target = document.getElementById(
          decodeURIComponent(
            link.hash.slice(1)
          )
        );

      } catch (_) {}

      target
        ?.closest('.xp-chapter')
        ?.classList.add('is-visible');

    });

    window.addEventListener(
      'hashchange',
      () => activateHash(true)
    );

    window.addEventListener(
      'popstate',
      () => activateHash(true)
    );

    activateHash();

    /* ========================================================
       06 — IMAGE LOADING VALIDATION
    ======================================================== */

    const images = [
      ...page.querySelectorAll(
        '.mb-cover img, .mb-figure img'
      )
    ];

    images.forEach(img => {

      function handleImageError() {

        if (img.dataset.failed === 'true') {
          return;
        }

        img.dataset.failed = 'true';

        const link = img.closest('a');

        const holder =
          link || img.parentElement;

        if (!holder) return;

        const path =
          img.getAttribute('src');

        img.hidden = true;

        if (link) {

          link.removeAttribute('href');
          link.removeAttribute('target');

          link.setAttribute(
            'aria-disabled',
            'true'
          );

        }

        const fallback =
          document.createElement('div');

        fallback.className =
          'mb-image-fallback';

        fallback.setAttribute(
          'role',
          'status'
        );

        fallback.textContent =
          `Image unavailable — verify path: ${path}`;

        holder.appendChild(fallback);

        console.warn(
          '[MALBOX] Missing image:',
          path
        );

        schedulePageUpdate();

      }

      img.addEventListener(
        'error',
        handleImageError,
        { once: true }
      );

      img.addEventListener(
        'load',
        schedulePageUpdate,
        { once: true }
      );

      if (
        img.complete &&
        img.naturalWidth === 0
      ) {

        handleImageError();

      }

    });

    schedulePageUpdate();

  }

  /* ==========================================================
     INITIALIZATION
  ========================================================== */

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initialize,
      { once: true }
    );

  } else {

    initialize();

  }

})();

/* ============================================================
   END — MALBOX PROJECT JAVASCRIPT
============================================================ */

