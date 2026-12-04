
'use strict';

// ============================================================
// AGENTSHIELD — PROJECT DOCUMENTATION
// Theme | Navigation | Reading Progress | Figures | Reveal
// ============================================================

(() => {

  function initialize() {

    const page = document.querySelector('.as-page');
    if (!page) return;

    const root = document.documentElement;

    const header = page.querySelector('.topbar');

    const progressBar = page.querySelector(
      '#xp-reading-progress'
    );

    const chapters = [
      ...page.querySelectorAll('.xp-chapter[id]')
    ];

    const chapterLinks = [
      ...page.querySelectorAll(
        '.xp-rail-link, .as-nav .nav-link'
      )
    ];

    const revealElements = [
      ...page.querySelectorAll('.xp-reveal')
    ];

    const nav = page.querySelector('#nav');
    const menuButton = page.querySelector('#menu-toggle');
    const themeButton = page.querySelector('#theme-toggle');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let updateScheduled = false;
    let revealObserver = null;

    // ========================================================
    // 1. SHARED PORTFOLIO THEME
    // ========================================================

    const themeStorageKey = 'amine-portfolio-theme';

    try {
      const savedTheme = localStorage.getItem(themeStorageKey);

      if (savedTheme === 'dark' || savedTheme === 'light') {
        root.dataset.theme = savedTheme;
      }
    } catch (_) {
      // Local storage may be unavailable.
    }

    function updateThemeInterface() {

      const dark = root.dataset.theme !== 'light';

      themeButton?.setAttribute(
        'aria-label',
        dark ? 'Switch to light mode' : 'Switch to dark mode'
      );

      const themeMeta = document.querySelector(
        'meta[name="theme-color"]'
      );

      if (themeMeta) {
        themeMeta.content = dark ? '#090c0f' : '#f3f5ef';
      }

    }

    themeButton?.addEventListener('click', () => {

      const nextTheme =
        root.dataset.theme === 'light' ? 'dark' : 'light';

      root.dataset.theme = nextTheme;

      try {
        localStorage.setItem(themeStorageKey, nextTheme);
      } catch (_) {}

      updateThemeInterface();

    });

    window.addEventListener('storage', event => {

      if (
        event.key === themeStorageKey &&
        (event.newValue === 'dark' || event.newValue === 'light')
      ) {
        root.dataset.theme = event.newValue;
        updateThemeInterface();
      }

    });

    updateThemeInterface();

    // ========================================================
    // 2. MOBILE NAVIGATION
    // ========================================================

    function setMenuOpen(open) {

      if (!nav) return;

      nav.classList.toggle('open', open);

      menuButton?.setAttribute(
        'aria-expanded',
        String(open)
      );

      menuButton?.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );

    }

    menuButton?.addEventListener('click', () => {
      setMenuOpen(!nav?.classList.contains('open'));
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

    // ========================================================
    // 3. READING PROGRESS
    // ========================================================

    function updateReadingProgress() {

      if (!progressBar) return;

      const scrollableDistance = Math.max(
        0,
        root.scrollHeight - root.clientHeight
      );

      const fraction = scrollableDistance > 0
        ? Math.min(
            1,
            Math.max(0, window.scrollY / scrollableDistance)
          )
        : 0;

      progressBar.style.transform =
        `scaleX(${fraction})`;

    }

    // ========================================================
    // 4. ACTIVE CHAPTER
    // ========================================================

    function updateActiveChapter() {

      if (!chapters.length) return;

      const threshold = Math.max(
        (header?.offsetHeight || 84) + 22,
        Math.min(195, window.innerHeight * 0.24)
      );

      let activeId = chapters[0].id;

      for (const chapter of chapters) {

        if (chapter.getBoundingClientRect().top <= threshold) {
          activeId = chapter.id;
        } else {
          break;
        }

      }

      // Mark the final chapter when the page bottom is reached.
      if (
        window.innerHeight + window.scrollY >=
        root.scrollHeight - 3
      ) {
        activeId = chapters[chapters.length - 1].id;
      }

      for (const link of chapterLinks) {

        const isCurrent =
          link.getAttribute('href') === `#${activeId}`;

        if (link.classList.contains('xp-rail-link')) {
          link.classList.toggle('is-current', isCurrent);
        }

        if (link.classList.contains('nav-link')) {
          link.classList.toggle('active', isCurrent);
        }

        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }

      }

    }

    // ========================================================
    // 5. SCHEDULED VIEWPORT UPDATES
    // ========================================================

    function updatePageState() {

      updateScheduled = false;

      updateReadingProgress();
      updateActiveChapter();

    }

    function schedulePageUpdate() {

      if (updateScheduled) return;

      updateScheduled = true;

      window.requestAnimationFrame(updatePageState);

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

    // ========================================================
    // 6. SCROLL REVEAL
    // ========================================================

    const canAnimate =
      !reducedMotion.matches &&
      'IntersectionObserver' in window;

    if (canAnimate) {

      revealObserver = new IntersectionObserver(
        entries => {

          for (const entry of entries) {

            if (!entry.isIntersecting) continue;

            entry.target.classList.add('is-visible');

            revealObserver.unobserve(entry.target);

          }

        },
        {
          threshold: 0,
          rootMargin: '0px 0px -4% 0px'
        }
      );

      // Keep above-the-fold content visible on initialization.
      for (const element of revealElements) {

        const rectangle = element.getBoundingClientRect();

        if (rectangle.top < window.innerHeight) {
          element.classList.add('is-visible');
        }

        revealObserver.observe(element);

      }

      root.classList.add('xp-js');

    } else {

      for (const element of revealElements) {
        element.classList.add('is-visible');
      }

    }

    // Accessibility when the OS setting changes.
    reducedMotion.addEventListener?.('change', event => {

      if (!event.matches) return;

      revealObserver?.disconnect();

      for (const element of revealElements) {
        element.classList.add('is-visible');
      }

      root.classList.remove('xp-js');

    });

    // ========================================================
    // 7. DEEP LINKS
    // ========================================================

    function getHashTarget() {

      const rawHash = window.location.hash.slice(1);

      if (!rawHash) return null;

      try {

        const id = decodeURIComponent(rawHash);

        return document.getElementById(id);

      } catch (_) {
        return null;
      }

    }

    function revealHashTarget(target) {

      if (!target || !page.contains(target)) return;

      const chapter = target.closest('.xp-chapter');

      if (chapter) {
        chapter.classList.add('is-visible');
      }

      // Support expandable evidence sections if added later.
      let ancestor = target;

      while (ancestor && ancestor !== page) {

        if (ancestor.matches?.('details')) {
          ancestor.open = true;
        }

        ancestor = ancestor.parentElement;

      }

    }

    function activateHash(scroll = false) {

      const target = getHashTarget();

      if (!target) {
        schedulePageUpdate();
        return;
      }

      revealHashTarget(target);

      if (scroll) {

        window.requestAnimationFrame(() => {

          target.scrollIntoView({
            behavior: 'auto',
            block: 'start'
          });

          schedulePageUpdate();

        });

      } else {
        schedulePageUpdate();
      }

    }

    page.addEventListener('click', event => {

      const link = event.target instanceof Element
        ? event.target.closest('a[href^="#"]')
        : null;

      if (!link) return;

      const rawHash = link.getAttribute('href')?.slice(1);

      if (!rawHash) return;

      let target = null;

      try {
        target = document.getElementById(
          decodeURIComponent(rawHash)
        );
      } catch (_) {
        return;
      }

      if (!target) return;

      revealHashTarget(target);

      // Preserve the browser's normal anchor behavior,
      // URL history and keyboard accessibility.
      schedulePageUpdate();

    });

    window.addEventListener(
      'hashchange',
      () => activateHash(true)
    );

    window.addEventListener(
      'popstate',
      () => activateHash(true)
    );

    activateHash(false);

    // ========================================================
    // 8. FIGURE AND COVER VALIDATION
    // ========================================================

    const images = [
      ...page.querySelectorAll(
        '.as-cover img, .as-figure img'
      )
    ];

    for (const img of images) {

      function handleImageError() {

        if (img.dataset.failed === 'true') {
          return;
        }

        img.dataset.failed = 'true';

        const source = img.getAttribute('src') || 'Unknown path';

        const imageLink = img.closest('a');

        const holder = imageLink || img.parentElement;

        if (!holder) return;

        img.hidden = true;
        img.style.display = 'none';

        if (imageLink) {

          imageLink.removeAttribute('href');
          imageLink.removeAttribute('target');

          imageLink.setAttribute(
            'aria-disabled',
            'true'
          );

          imageLink.setAttribute('tabindex', '-1');

          imageLink.classList.add(
            'as-media-unavailable'
          );

        }

        const fallback = document.createElement('div');

        fallback.className =
          'as-image-fallback as-image-error';

        fallback.setAttribute('role', 'status');

        fallback.textContent =
          `Image unavailable — verify repository path: ${source}`;

        holder.appendChild(fallback);

        console.warn(
          'AGENTSHIELD — Missing project image:',
          source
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

      // Catch files that failed before this listener attached.
      if (img.complete && img.naturalWidth === 0) {
        handleImageError();
      }

    }

    // ========================================================
    // 9. CONTENT RESIZING
    // ========================================================

    page.addEventListener(
      'toggle',
      event => {

        if (event.target instanceof HTMLDetailsElement) {
          schedulePageUpdate();
        }

      },
      true
    );

    // ========================================================
    // 10. INITIAL STATE
    // ========================================================

    window.addEventListener('load', () => {
      activateHash(false);
      schedulePageUpdate();
    });

    schedulePageUpdate();

  }

  // ==========================================================
  // START
  // ==========================================================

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

// ============================================================
// END — AGENTSHIELD PROJECT JAVASCRIPT
// ============================================================

