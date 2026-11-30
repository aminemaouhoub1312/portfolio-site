
'use strict';

/* ============================================================
   MEDORA — PROJECT DOCUMENTATION
   Same conventions as EXAVIGIL / ShadowScope AM.
   Requires: main.js for theme and mobile navigation.
   Chapters | Reading progress | Deep links | Figures | Viewer
============================================================ */

(() => {
  const page = document.querySelector('.md-page');
  if (!page) return;

  const root = document.documentElement;
  const progressBar = document.getElementById('xp-reading-progress');
  const chapters = [...page.querySelectorAll('.xp-chapter[id]')];
  const railLinks = [...page.querySelectorAll('.xp-rail-link')];
  const topLinks = [...page.querySelectorAll('.md-nav .nav-link')];
  const revealElements = [...page.querySelectorAll('.xp-reveal')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let framePending = false;

  // 01 — READING PROGRESS AND ACTIVE CHAPTER
  function updateReadingProgress() {
    if (!progressBar) return;
    const distance = Math.max(0, root.scrollHeight - root.clientHeight);
    const progress = distance > 0
      ? Math.min(1, Math.max(0, window.scrollY / distance))
      : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }

  function updateCurrentChapter() {
    if (!chapters.length) return;
    const marker = Math.max(110, Math.min(190, window.innerHeight * 0.24));
    let id = chapters[0].id;
    for (const chapter of chapters) {
      if (chapter.getBoundingClientRect().top <= marker) id = chapter.id;
      else break;
    }

    for (const link of [...railLinks, ...topLinks]) {
      const current = link.getAttribute('href') === `#${id}`;
      if (link.classList.contains('xp-rail-link')) {
        link.classList.toggle('is-current', current);
      }
      if (link.classList.contains('nav-link')) {
        link.classList.toggle('active', current);
      }
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function updatePage() {
    framePending = false;
    updateReadingProgress();
    updateCurrentChapter();
  }

  function schedulePageUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updatePage);
  }

  window.addEventListener('scroll', schedulePageUpdate, { passive: true });
  window.addEventListener('resize', schedulePageUpdate);
  window.addEventListener('pageshow', schedulePageUpdate);
  window.addEventListener('load', schedulePageUpdate);

  // 02 — SCROLL REVEAL, RESPECTING ACCESSIBILITY SETTINGS
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    root.classList.add('xp-js');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });
    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
  }

  // 03 — DIRECT CHAPTER LINKS, INCLUDING NESTED DETAILS
  function getHashTarget() {
    const raw = window.location.hash.slice(1);
    if (!raw) return null;
    try { return document.getElementById(decodeURIComponent(raw)); }
    catch (_) { return null; }
  }

  function revealAndOpen(target) {
    target.closest('.xp-chapter')?.classList.add('is-visible');
    if (target.matches('details')) target.open = true;
    let parent = target.parentElement?.closest('details');
    while (parent) {
      parent.open = true;
      parent = parent.parentElement?.closest('details');
    }
  }

  function activateHashTarget(shouldScroll = true) {
    const target = getHashTarget();
    if (!target) return schedulePageUpdate();
    revealAndOpen(target);
    if (shouldScroll) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        schedulePageUpdate();
      });
    } else schedulePageUpdate();
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || !page.contains(link)) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    let id;
    try { id = decodeURIComponent(href.slice(1)); }
    catch (_) { return; }
    const target = document.getElementById(id);
    if (target) revealAndOpen(target);
  });

  document.addEventListener('toggle', event => {
    if (page.contains(event.target) && event.target.matches?.('details')) {
      schedulePageUpdate();
    }
  }, true);

  window.addEventListener('hashchange', () => activateHashTarget());
  window.addEventListener('popstate', () => activateHashTarget());

  // 04 — FIGURE PATH VALIDATION (HERO COVER + REPORT FIGURES)
  const projectImages = [...page.querySelectorAll('.md-image-link img')];

  for (const img of projectImages) {
    function markMissing() {
      if (img.dataset.missing === 'true') return;
      img.dataset.missing = 'true';
      const path = img.getAttribute('src') || '(unknown image)';
      const link = img.closest('a');
      const holder = link || img.parentElement;
      if (!holder) return;
      img.hidden = true;
      img.style.display = 'none';
      if (link) {
        link.removeAttribute('href');
        link.removeAttribute('target');
        link.setAttribute('aria-disabled', 'true');
        link.classList.add('md-image-unavailable');
      }
      const fallback = document.createElement('div');
      fallback.className = 'md-image-error';
      fallback.setAttribute('role', 'status');
      fallback.textContent = `Image unavailable: ${path}. Check the exact filename, .png extension and GitHub path.`;
      holder.appendChild(fallback);
      img.closest('figure')?.querySelectorAll('.xp-figure-open').forEach(fullLink => {
        fullLink.removeAttribute('href');
        fullLink.removeAttribute('target');
        fullLink.setAttribute('aria-disabled', 'true');
        fullLink.classList.add('md-image-unavailable');
      });
      console.warn('[MEDORA] Missing figure:', path);
      schedulePageUpdate();
    }
    img.addEventListener('error', markMissing, { once: true });
    img.addEventListener('load', schedulePageUpdate, { once: true });
    if (img.complete && img.naturalWidth === 0) markMissing();
  }

  // 05 — IMAGE VIEWER: USE EXISTING HTML <dialog>; NO EXTRA LIBRARY
  const dialog = document.getElementById('md-lightbox');
  const viewerImage = document.getElementById('md-lightbox-image');
  const viewerTitle = document.getElementById('md-lightbox-title');
  const closeButton = document.getElementById('md-lightbox-close');
  const toolbar = dialog?.querySelector('.md-lightbox-toolbar');
  const figureLinks = [...page.querySelectorAll('.md-figure .md-image-link')];

  if (dialog && viewerImage && viewerTitle && closeButton && toolbar &&
      typeof dialog.showModal === 'function' && figureLinks.length) {
    let currentIndex = 0;
    let previousFocus = null;

    const actions = document.createElement('div');
    actions.className = 'md-lightbox-actions';

    const makeButton = (symbol, label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.setAttribute('aria-label', label);
      return button;
    };

    const previous = makeButton('‹', 'Previous project figure');
    const next = makeButton('›', 'Next project figure');
    const original = document.createElement('a');
    original.textContent = 'OPEN PNG ↗';
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    original.className = 'md-lightbox-original';
    const download = document.createElement('a');
    download.textContent = 'DOWNLOAD';
    download.className = 'md-lightbox-download';
    actions.append(previous, next, original, download);
    toolbar.insertBefore(actions, closeButton);
    actions.appendChild(closeButton);

    const usable = index => {
      const img = figureLinks[index]?.querySelector('img');
      return img && img.dataset.missing !== 'true';
    };

    function showFigure(index, direction = 1) {
      if (!figureLinks.length) return;
      let position = (index + figureLinks.length) % figureLinks.length;
      let checked = 0;
      while (checked < figureLinks.length && !usable(position)) {
        position = (position + direction + figureLinks.length) % figureLinks.length;
        checked++;
      }
      if (!usable(position)) return;
      currentIndex = position;
      const link = figureLinks[position];
      const img = link.querySelector('img');
      const heading = link.closest('figure')?.querySelector('.xp-figure-heading h3');
      viewerTitle.textContent = heading?.textContent.trim() || 'MEDORA — Engineering Figure';
      viewerImage.src = img.currentSrc || img.src;
      viewerImage.alt = img.alt || viewerTitle.textContent;
      original.href = link.href;
      download.href = link.href;
      download.download = (new URL(link.href, window.location.href)).pathname.split('/').pop() || 'medora-figure.png';
    }

    figureLinks.forEach((link, index) => {
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!usable(index)) return;
        event.preventDefault();
        previousFocus = document.activeElement;
        showFigure(index);
        if (!dialog.open) dialog.showModal();
        document.body.classList.add('md-lightbox-open');
        closeButton.focus();
      });
    });

    previous.addEventListener('click', () => showFigure(currentIndex - 1, -1));
    next.addEventListener('click', () => showFigure(currentIndex + 1, 1));
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showFigure(currentIndex - 1, -1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showFigure(currentIndex + 1, 1);
      }
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('md-lightbox-open');
      viewerImage.removeAttribute('src');
      viewerImage.alt = '';
      previousFocus?.focus?.();
    });
  }

  // 06 — INITIAL PAGE STATE
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  activateHashTarget(true);
  window.addEventListener('load', () => {
    if (window.location.hash) activateHashTarget(true);
    schedulePageUpdate();
  });
  schedulePageUpdate();
})();

/* END — MEDORA */
