
'use strict';

/* ============================================================
   MEDORA — CYBERSECURITY RISK MANAGEMENT / 2026
   Standalone project interactions (no extra libraries).

   Theme sync | Mobile menu | Reading progress | Chapters
   Deep links | Scroll reveal | Figure loading | PNG viewer
   Keyboard navigation | Original image | PNG download

   Only initializes on .md-page; does not change other projects.
============================================================ */

(() => {
  const page = document.querySelector('.md-page');
  if (!page) return;

  const root = document.documentElement;
  const progressBar = page.querySelector('#xp-reading-progress');
  const chapters = [...page.querySelectorAll('.xp-chapter[id]')];
  const chapterLinks = [...page.querySelectorAll('.xp-rail-link, .md-nav .nav-link')];
  const revealItems = [...page.querySelectorAll('.xp-reveal')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = page.querySelector('.topbar');
  let framePending = false;

  // ----------------------------------------------------------
  // 01 — THEME SYNCHRONIZATION
  // ----------------------------------------------------------

  const themeToggle = page.querySelector('#theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeKey = 'amine-portfolio-theme';

  try {
    const saved = window.localStorage.getItem(themeKey);

    if (saved === 'dark' || saved === 'light') {
      root.dataset.theme = saved;
    }
  } catch (_) {
    // Persistent storage may be unavailable.
  }

  function updateThemeLabel() {
    const isDark = root.dataset.theme !== 'light';

    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );

      themeToggle.setAttribute(
        'title',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }

    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        isDark ? '#090c0f' : '#f3f5ef'
      );
    }
  }

  updateThemeLabel();

  themeToggle?.addEventListener('click', () => {
    root.dataset.theme =
      root.dataset.theme === 'light' ? 'dark' : 'light';

    try {
      window.localStorage.setItem(
        themeKey,
        root.dataset.theme
      );
    } catch (_) {}

    updateThemeLabel();
  });

  // ----------------------------------------------------------
  // 02 — RESPONSIVE HEADER NAVIGATION
  // ----------------------------------------------------------

  const menuToggle = page.querySelector('#menu-toggle');
  const nav = page.querySelector('#nav');

  function setMenuOpen(open) {
    if (!nav || !menuToggle) return;

    nav.classList.toggle('open', open);

    menuToggle.setAttribute(
      'aria-expanded',
      String(open)
    );

    menuToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  menuToggle?.addEventListener('click', () => {
    setMenuOpen(!nav?.classList.contains('open'));
  });

  nav?.querySelectorAll('a[href]')?.forEach(link => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  // ----------------------------------------------------------
  // 03 — READING PROGRESS AND ACTIVE CHAPTER
  // ----------------------------------------------------------

  function getHeaderOffset() {
    return (
      header?.getBoundingClientRect().height || 84
    ) + 24;
  }

  function updateReadingProgress() {
    if (!progressBar) return;

    const distance = Math.max(
      0,
      root.scrollHeight - root.clientHeight
    );

    const progress = distance > 0
      ? Math.min(
          1,
          Math.max(0, window.scrollY / distance)
        )
      : 0;

    progressBar.style.transform =
      `scaleX(${progress})`;
  }

  function updateActiveChapter() {
    if (!chapters.length) return;

    const threshold = Math.max(
      getHeaderOffset(),
      Math.min(190, window.innerHeight * 0.24)
    );

    let activeId = chapters[0].id;

    for (const chapter of chapters) {
      if (
        chapter.getBoundingClientRect().top <= threshold
      ) {
        activeId = chapter.id;
      } else {
        break;
      }
    }

    if (
      window.innerHeight + window.scrollY >=
      root.scrollHeight - 3
    ) {
      activeId = chapters[chapters.length - 1].id;
    }

    for (const link of chapterLinks) {
      const active =
        link.getAttribute('href') === `#${activeId}`;

      if (link.classList.contains('xp-rail-link')) {
        link.classList.toggle('is-current', active);
      }

      if (link.classList.contains('nav-link')) {
        link.classList.toggle('active', active);
      }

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

  function updatePage() {
    framePending = false;

    updateReadingProgress();
    updateActiveChapter();
  }

  function schedulePageUpdate() {
    if (framePending) return;

    framePending = true;

    window.requestAnimationFrame(updatePage);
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
  // 04 — SCROLL REVEAL ANIMATIONS
  // ----------------------------------------------------------

  const hasObserver =
    'IntersectionObserver' in window;

  const animate =
    hasObserver && !reducedMotion.matches;

  let revealObserver = null;

  if (animate) {
    root.classList.add('xp-js');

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

      root.classList.remove('xp-js');

      revealItems.forEach(item => {
        item.classList.add('is-visible');
      });
    }
  );

  // ----------------------------------------------------------
  // 05 — DEEP LINKS AND EXPANDABLE DETAILS
  // ----------------------------------------------------------

  function getHashTarget() {
    const raw = window.location.hash.slice(1);

    if (!raw) return null;

    try {
      return document.getElementById(
        decodeURIComponent(raw)
      );
    } catch (_) {
      return null;
    }
  }

  function revealHashTarget(target) {
    target
      .closest('.xp-chapter')
      ?.classList.add('is-visible');

    let details = target.matches('details')
      ? target
      : target.closest('details');

    while (details) {
      details.open = true;

      details =
        details.parentElement?.closest('details');
    }
  }

  function activateHash(shouldScroll) {
    const target = getHashTarget();

    if (!target || !page.contains(target)) {
      return schedulePageUpdate();
    }

    revealHashTarget(target);

    if (shouldScroll) {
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
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest(
      'a[href^="#"]'
    );

    if (!link || !page.contains(link)) return;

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
      revealHashTarget(target);
    }
  });

  page.addEventListener(
    'toggle',
    event => {
      if (
        event.target instanceof Element &&
        event.target.matches('details')
      ) {
        schedulePageUpdate();
      }
    },
    true
  );

  window.addEventListener(
    'hashchange',
    () => activateHash(true)
  );

  window.addEventListener(
    'popstate',
    () => activateHash(true)
  );

  // ----------------------------------------------------------
  // 06 — VERIFY PNG IMAGE PATHS
  // ----------------------------------------------------------

  const projectImages = [
    ...page.querySelectorAll('.md-image-link img')
  ];

  for (const img of projectImages) {

    function markMissing() {
      if (img.dataset.missing === 'true') return;

      img.dataset.missing = 'true';

      const path =
        img.getAttribute('src') ||
        '(unknown PNG file)';

      const link = img.closest('a');

      const holder =
        link || img.parentElement;

      if (!holder) return;

      img.hidden = true;
      img.style.display = 'none';

      link?.removeAttribute('href');
      link?.removeAttribute('target');

      link?.classList.add(
        'md-image-unavailable'
      );

      link?.setAttribute(
        'aria-disabled',
        'true'
      );

      const message =
        document.createElement('div');

      message.className = 'md-image-error';

      message.setAttribute('role', 'status');

      message.textContent =
        `Figure unavailable: ${path}. ` +
        'Verify its exact PNG filename and repository path.';

      holder.appendChild(message);

      img
        .closest('figure')
        ?.querySelectorAll('.xp-figure-open')
        .forEach(fullLink => {

          fullLink.removeAttribute('href');
          fullLink.removeAttribute('target');

          fullLink.setAttribute(
            'aria-disabled',
            'true'
          );

          fullLink.classList.add(
            'md-image-unavailable'
          );
        });

      console.warn(
        '[MEDORA] Missing image:',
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
  }

  // ----------------------------------------------------------
  // 07 — FULL-SIZE PNG IMAGE VIEWER
  // ----------------------------------------------------------

  const dialog =
    page.querySelector('#md-lightbox');

  const viewerImage =
    page.querySelector('#md-lightbox-image');

  const viewerTitle =
    page.querySelector('#md-lightbox-title');

  const closeButton =
    page.querySelector('#md-lightbox-close');

  const toolbar =
    dialog?.querySelector('.md-lightbox-toolbar');

  const figureLinks = [
    ...page.querySelectorAll(
      '.md-figure .md-image-link'
    )
  ];

  if (
    dialog &&
    viewerImage &&
    viewerTitle &&
    closeButton &&
    toolbar &&
    typeof dialog.showModal === 'function' &&
    figureLinks.length
  ) {

    let index = 0;
    let previousFocus = null;

    const actions =
      document.createElement('div');

    actions.className = 'md-lightbox-actions';

    function makeButton(text, title) {
      const button =
        document.createElement('button');

      button.type = 'button';
      button.textContent = text;

      button.setAttribute(
        'aria-label',
        title
      );

      button.className = 'md-lightbox-nav';

      return button;
    }

    const previous = makeButton(
      '‹',
      'Previous project figure'
    );

    const next = makeButton(
      '›',
      'Next project figure'
    );

    const counter =
      document.createElement('span');

    counter.className = 'md-lightbox-count';

    const original =
      document.createElement('a');

    original.textContent = 'OPEN PNG';
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    original.className = 'md-lightbox-original';

    const download =
      document.createElement('a');

    download.textContent = 'DOWNLOAD PNG';
    download.className = 'md-lightbox-download';

    actions.append(
      previous,
      next,
      counter,
      original,
      download
    );

    toolbar.insertBefore(
      actions,
      closeButton
    );

    // --------------------------------------------------------
    // IMAGE AVAILABILITY
    // --------------------------------------------------------

    function isAvailable(position) {
      const img = figureLinks[position]
        ?.querySelector('img');

      return Boolean(
        img &&
        img.dataset.missing !== 'true' &&
        !(img.complete && img.naturalWidth === 0)
      );
    }

    // --------------------------------------------------------
    // DISPLAY SELECTED FIGURE
    // --------------------------------------------------------

    function showFigure(requested, direction = 1) {
      if (!figureLinks.length) return false;

      let position =
        (requested + figureLinks.length) %
        figureLinks.length;

      let tested = 0;

      while (
        tested < figureLinks.length &&
        !isAvailable(position)
      ) {
        position =
          (position + direction + figureLinks.length) %
          figureLinks.length;

        tested++;
      }

      if (!isAvailable(position)) {
        return false;
      }

      index = position;

      const link = figureLinks[index];

      const img = link.querySelector('img');

      const heading = link
        .closest('figure')
        ?.querySelector('.xp-figure-heading h3');

      viewerTitle.textContent =
        heading?.textContent.trim() ||
        'MEDORA — Engineering Figure';

      viewerImage.src =
        img.currentSrc || img.src;

      viewerImage.alt =
        img.alt || viewerTitle.textContent;

      const src =
        link.href || img.src;

      original.href = src;
      download.href = src;

      const filePath = (
        link.getAttribute('href') ||
        'medora-figure.png'
      ).split(/[?#]/)[0];

      const fileName = filePath.substring(
        filePath.lastIndexOf('/') + 1
      );

      download.download =
        fileName || 'medora-figure.png';

      counter.textContent =
        `${index + 1} / ${figureLinks.length}`;

      return true;
    }

    // --------------------------------------------------------
    // OPEN IMAGE VIEWER
    // --------------------------------------------------------

    figureLinks.forEach((link, linkIndex) => {

      link.addEventListener('click', event => {

        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !isAvailable(linkIndex)
        ) {
          return;
        }

        event.preventDefault();

        previousFocus = document.activeElement;

        if (!showFigure(linkIndex)) return;

        if (!dialog.open) {
          dialog.showModal();
        }

        document.body.classList.add(
          'md-lightbox-open'
        );

        closeButton.focus();
      });
    });

    // --------------------------------------------------------
    // NEXT AND PREVIOUS FIGURES
    // --------------------------------------------------------

    previous.addEventListener('click', () => {
      showFigure(index - 1, -1);
    });

    next.addEventListener('click', () => {
      showFigure(index + 1, 1);
    });

    // --------------------------------------------------------
    // CLOSE VIEWER
    // --------------------------------------------------------

    closeButton.addEventListener('click', () => {
      dialog.close();
    });

    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // --------------------------------------------------------
    // KEYBOARD CONTROLS
    // --------------------------------------------------------

    dialog.addEventListener('keydown', event => {

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showFigure(index - 1, -1);
      }

      else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showFigure(index + 1, 1);
      }
    });

    // --------------------------------------------------------
    // RESTORE PAGE AFTER CLOSING
    // --------------------------------------------------------

    dialog.addEventListener('close', () => {

      document.body.classList.remove(
        'md-lightbox-open'
      );

      viewerImage.removeAttribute('src');
      viewerImage.alt = '';

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    });
  }

  // ----------------------------------------------------------
  // 08 — INITIAL PAGE STATE
  // ----------------------------------------------------------

  const year =
    page.querySelector('#year');

  if (year) {
    year.textContent =
      String(new Date().getFullYear());
  }

  activateHash(false);

  window.addEventListener('load', () => {
    activateHash(
      Boolean(window.location.hash)
    );
  });

  schedulePageUpdate();

})();

/* ============================================================
   END — MEDORA PROJECT JAVASCRIPT
============================================================ */
