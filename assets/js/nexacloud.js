
'use strict';

/* ============================================================
   NEXACLOUD — PROJECT DOCUMENTATION
   Theme | Navigation | Reading Progress | Figures | Lightbox
   Standalone behavior; no external JavaScript dependencies.
============================================================ */

(() => {
  const page = document.querySelector('body.nx-page');
  if (!page) return;

  const root = document.documentElement;
  const header = page.querySelector('.nx-header');
  const progressBar = page.querySelector('#xp-reading-progress');
  const chapters = [...page.querySelectorAll('.xp-chapter[id]')];
  const railLinks = [...page.querySelectorAll('.xp-rail-link')];
  const topLinks = [
    ...page.querySelectorAll('.nx-header-nav a[href^="#"]')
  ];
  const revealItems = [...page.querySelectorAll('.xp-reveal')];
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let framePending = false;

  // ----------------------------------------------------------
  // 01 — PORTFOLIO THEME SYNCHRONIZATION
  // ----------------------------------------------------------

  const themeKey = 'amine-portfolio-theme';
  const themeToggle = page.querySelector('#nx-theme-toggle');
  const themeMeta = document.querySelector(
    'meta[name="theme-color"]'
  );

  function setTheme(mode, save = false) {
    root.dataset.theme = mode;

    if (themeToggle) {
      const target = mode === 'dark' ? 'light' : 'dark';

      themeToggle.textContent =
        `${target.toUpperCase()} MODE`;

      themeToggle.setAttribute(
        'aria-label',
        `Switch to ${target} mode`
      );

      themeToggle.setAttribute(
        'aria-pressed',
        String(mode === 'light')
      );
    }

    themeMeta?.setAttribute(
      'content',
      mode === 'dark' ? '#090c0f' : '#f6f8f6'
    );

    if (save) {
      try {
        window.localStorage.setItem(themeKey, mode);
      } catch (_) {
        // Storage can be disabled; theme switching still works.
      }
    }
  }

  let rememberedTheme = null;

  try {
    rememberedTheme = window.localStorage.getItem(themeKey);
  } catch (_) {}

  const initialTheme = ['dark', 'light'].includes(rememberedTheme)
    ? rememberedTheme
    : root.dataset.theme === 'light' ? 'light' : 'dark';

  setTheme(initialTheme);

  themeToggle?.addEventListener('click', () => {
    setTheme(
      root.dataset.theme === 'dark' ? 'light' : 'dark',
      true
    );
  });

  // ----------------------------------------------------------
  // 02 — MOBILE HEADER NAVIGATION
  // ----------------------------------------------------------

  const menuToggle = page.querySelector('#nx-menu-toggle');
  const mobileNav = page.querySelector('#nx-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileNav) return;

    mobileNav.classList.toggle('open', open);

    menuToggle.setAttribute(
      'aria-expanded',
      String(open)
    );

    menuToggle.textContent = open ? 'CLOSE' : 'MENU';
  }

  menuToggle?.addEventListener('click', () => {
    setMenuOpen(
      !mobileNav?.classList.contains('open')
    );
  });

  mobileNav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('click', event => {
    if (
      header &&
      !header.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  // ----------------------------------------------------------
  // 03 — READING PROGRESS AND ACTIVE CHAPTER
  // ----------------------------------------------------------

  function updateReadingProgress() {
    if (!progressBar) return;

    const maximum = Math.max(
      0,
      root.scrollHeight - root.clientHeight
    );

    const percentage = maximum > 0
      ? Math.min(
          1,
          Math.max(0, window.scrollY / maximum)
        )
      : 0;

    progressBar.style.transform =
      `scaleX(${percentage})`;
  }

  function setActiveChapter(id) {
    for (const link of [...railLinks, ...topLinks]) {
      const active =
        link.getAttribute('href') === `#${id}`;

      link.classList.toggle(
        'is-current',
        active
      );

      if (active) {
        link.setAttribute(
          'aria-current',
          'location'
        );
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  function updateActiveChapter() {
    if (!chapters.length) return;

    const headerHeight =
      header?.getBoundingClientRect().height || 85;

    const threshold = Math.max(
      headerHeight + 20,
      window.innerHeight * 0.22
    );

    let id = chapters[0].id;

    for (const chapter of chapters) {
      if (
        chapter.getBoundingClientRect().top <= threshold
      ) {
        id = chapter.id;
      } else {
        break;
      }
    }

    if (
      window.innerHeight + window.scrollY >=
      root.scrollHeight - 3
    ) {
      id = chapters[chapters.length - 1].id;
    }

    setActiveChapter(id);
  }

  function updatePageState() {
    framePending = false;

    updateReadingProgress();
    updateActiveChapter();
  }

  function schedulePageUpdate() {
    if (framePending) return;

    framePending = true;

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

  // ----------------------------------------------------------
  // 04 — SCROLL REVEAL AND DEEP LINKS
  // ----------------------------------------------------------

  let revealObserver = null;

  if (
    !reducedMotion.matches &&
    'IntersectionObserver' in window
  ) {
    root.classList.add('nx-js');

    revealObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          entry.target.classList.add(
            'is-visible'
          );

          revealObserver.unobserve(
            entry.target
          );
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -3% 0px'
      }
    );

    revealItems.forEach(item => {
      revealObserver.observe(item);
    });

  } else {
    revealItems.forEach(item => {
      item.classList.add('is-visible');
    });
  }

  reducedMotion.addEventListener?.(
    'change',
    event => {
      if (!event.matches) return;

      revealObserver?.disconnect();

      root.classList.remove('nx-js');

      revealItems.forEach(item => {
        item.classList.add('is-visible');
      });
    }
  );

  function revealLocationHash() {
    const raw = window.location.hash.slice(1);

    if (!raw) {
      schedulePageUpdate();
      return;
    }

    let target;

    try {
      target = document.getElementById(
        decodeURIComponent(raw)
      );
    } catch (_) {
      return;
    }

    if (target && page.contains(target)) {
      const chapter =
        target.closest('.xp-chapter') || target;

      chapter.classList.add('is-visible');
    }

    schedulePageUpdate();
  }

  page.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');

      if (!href || href === '#') return;

      let target;

      try {
        target = document.getElementById(
          decodeURIComponent(href.slice(1))
        );
      } catch (_) {
        return;
      }

      if (target) {
        const chapter =
          target.closest('.xp-chapter') || target;

        chapter.classList.add('is-visible');
      }
    });
  });

  window.addEventListener(
    'hashchange',
    revealLocationHash
  );

  window.addEventListener(
    'popstate',
    revealLocationHash
  );

  revealLocationHash();

  // ----------------------------------------------------------
  // 05 — PNG LOADING AND MISSING IMAGE HANDLING
  // ----------------------------------------------------------

  const figureLinks = [
    ...page.querySelectorAll(
      '.nx-figure .nx-image-link'
    )
  ];

  figureLinks.forEach(link => {
    const img = link.querySelector('img');

    if (!img) return;

    function markMissing() {
      if (img.dataset.missing === 'true') {
        return;
      }

      img.dataset.missing = 'true';

      const path =
        img.getAttribute('src') || 'Unknown PNG';

      img.hidden = true;
      img.style.display = 'none';

      link.removeAttribute('href');

      link.classList.add(
        'nx-image-unavailable'
      );

      link.setAttribute(
        'aria-disabled',
        'true'
      );

      const fallback =
        document.createElement('div');

      fallback.className =
        'nx-image-fallback';

      fallback.setAttribute(
        'role',
        'status'
      );

      fallback.textContent =
        `Image unavailable: ${path}. ` +
        'Check the exact filename and GitHub path.';

      link.appendChild(fallback);

      console.warn(
        'NEXACLOUD missing PNG:',
        path
      );

      schedulePageUpdate();
    }

    img.addEventListener(
      'error',
      markMissing,
      { once: true }
    );

    img.addEventListener(
      'load',
      schedulePageUpdate
    );

    if (
      img.complete &&
      img.naturalWidth === 0
    ) {
      markMissing();
    }
  });

  // ----------------------------------------------------------
  // 06 — FULL-SIZE IMAGE VIEWER AND PNG DOWNLOAD
  // ----------------------------------------------------------

  const dialog =
    page.querySelector('#nx-lightbox');

  const viewerImage =
    page.querySelector('#nx-lightbox-image');

  const viewerTitle =
    page.querySelector('#nx-lightbox-title');

  const counter =
    page.querySelector('#nx-counter');

  const previous =
    page.querySelector('#nx-prev');

  const next =
    page.querySelector('#nx-next');

  const close =
    page.querySelector('#nx-close');

  const download =
    page.querySelector('#nx-download');

  if (
    dialog &&
    viewerImage &&
    viewerTitle &&
    counter &&
    previous &&
    next &&
    close &&
    download &&
    typeof dialog.showModal === 'function'
  ) {
    let currentIndex = 0;
    let previousFocus = null;

    // --------------------------------------------------------
    // CHECK IF AN IMAGE IS AVAILABLE
    // --------------------------------------------------------

    function imageIsAvailable(position) {
      const img = figureLinks[position]
        ?.querySelector('img');

      return Boolean(
        img &&
        img.dataset.missing !== 'true' &&
        !(img.complete && img.naturalWidth === 0)
      );
    }

    // --------------------------------------------------------
    // DISPLAY SELECTED IMAGE
    // --------------------------------------------------------

    function displayFigure(
      requestedIndex,
      direction = 1
    ) {
      if (!figureLinks.length) return false;

      let position =
        (requestedIndex + figureLinks.length) %
        figureLinks.length;

      let attempts = 0;

      while (
        attempts < figureLinks.length &&
        !imageIsAvailable(position)
      ) {
        position =
          (position + direction + figureLinks.length) %
          figureLinks.length;

        attempts++;
      }

      if (!imageIsAvailable(position)) {
        return false;
      }

      currentIndex = position;

      const link = figureLinks[position];
      const img = link.querySelector('img');

      const caption = link
        .closest('figure')
        ?.querySelector('figcaption');

      const path = link.getAttribute('href');

      if (!path) return false;

      viewerImage.src = path;

      viewerImage.alt =
        img.alt || 'NEXACLOUD technical figure';

      viewerTitle.textContent =
        caption?.textContent.replace(
          /\s+/g,
          ' '
        ).trim() ||
        'NEXACLOUD / Technical figure';

      counter.textContent =
        `${position + 1} / ${figureLinks.length}`;

      download.href = path;

      download.setAttribute(
        'download',
        path.split('/').pop()?.split('?')[0] ||
        'nexacloud-figure.png'
      );

      return true;
    }

    // --------------------------------------------------------
    // OPEN IMAGE VIEWER
    // --------------------------------------------------------

    figureLinks.forEach((link, index) => {
      link.addEventListener('click', event => {

        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey ||
          !imageIsAvailable(index)
        ) {
          return;
        }

        event.preventDefault();

        previousFocus = document.activeElement;

        if (!displayFigure(index)) {
          return;
        }

        if (!dialog.open) {
          dialog.showModal();
        }

        close.focus();
      });
    });

    // --------------------------------------------------------
    // PREVIOUS AND NEXT FIGURES
    // --------------------------------------------------------

    previous.addEventListener('click', () => {
      displayFigure(
        currentIndex - 1,
        -1
      );
    });

    next.addEventListener('click', () => {
      displayFigure(
        currentIndex + 1,
        1
      );
    });

    // --------------------------------------------------------
    // CLOSE VIEWER
    // --------------------------------------------------------

    close.addEventListener('click', () => {
      dialog.close();
    });

    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // --------------------------------------------------------
    // KEYBOARD NAVIGATION
    // --------------------------------------------------------

    dialog.addEventListener('keydown', event => {

      if (event.key === 'ArrowLeft') {
        event.preventDefault();

        displayFigure(
          currentIndex - 1,
          -1
        );
      }

      else if (event.key === 'ArrowRight') {
        event.preventDefault();

        displayFigure(
          currentIndex + 1,
          1
        );
      }
    });

    // --------------------------------------------------------
    // RESTORE FOCUS
    // --------------------------------------------------------

    dialog.addEventListener('close', () => {
      viewerImage.removeAttribute('src');

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    });
  }

  // ----------------------------------------------------------
  // 07 — INITIALIZATION
  // ----------------------------------------------------------

  const year =
    page.querySelector('#nx-year');

  if (year) {
    year.textContent =
      String(new Date().getFullYear());
  }

  window.addEventListener(
    'load',
    revealLocationHash
  );

  schedulePageUpdate();

})();

/* ============================================================
   END — NEXACLOUD JAVASCRIPT
============================================================ */


