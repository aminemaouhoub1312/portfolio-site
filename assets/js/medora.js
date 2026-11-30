
'use strict';

/* ============================================================
   MEDORA — PROJECT DOCUMENTATION
   Reading Progress | Navigation | Reveal | Figure Viewer
   Image Validation | Accessible Navigation

   Works with the existing portfolio main.js
============================================================ */

(() => {
  const page = document.querySelector('.md-page');
  if (!page) return;

  const root = document.documentElement;
  const progressBar = document.getElementById('xp-reading-progress');

  const chapters = [
    ...document.querySelectorAll('.md-page .xp-chapter[id]')
  ];

  const chapterLinks = [
    ...document.querySelectorAll(
      '.md-page .xp-rail-link, .md-page .md-nav .nav-link'
    )
  ];

  const revealElements = [
    ...document.querySelectorAll('.md-page .xp-reveal')
  ];

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let framePending = false;

  /* ----------------------------------------------------------
     01 / READING PROGRESS
  ---------------------------------------------------------- */

  function updateReadingProgress() {
    if (!progressBar) return;

    const scrollDistance = Math.max(
      0,
      root.scrollHeight - root.clientHeight
    );

    const progress = scrollDistance > 0
      ? Math.min(1, Math.max(0, window.scrollY / scrollDistance))
      : 0;

    progressBar.style.transform = `scaleX(${progress})`;
  }

  /* ----------------------------------------------------------
     02 / ACTIVE CHAPTER
  ---------------------------------------------------------- */

  function updateActiveChapter() {
    if (!chapters.length) return;

    const marker = Math.max(
      110,
      Math.min(190, window.innerHeight * 0.24)
    );

    let activeId = chapters[0].id;

    chapters.forEach(chapter => {
      if (chapter.getBoundingClientRect().top <= marker) {
        activeId = chapter.id;
      }
    });

    chapterLinks.forEach(link => {
      const current = link.getAttribute('href') === `#${activeId}`;

      if (link.classList.contains('xp-rail-link')) {
        link.classList.toggle('is-current', current);
      }

      if (link.classList.contains('nav-link')) {
        link.classList.toggle('active', current);
      }

      if (current) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ----------------------------------------------------------
     03 / SCHEDULED PAGE UPDATES
  ---------------------------------------------------------- */

  function updatePage() {
    framePending = false;
    updateReadingProgress();
    updateActiveChapter();
  }

  function scheduleUpdate() {
    if (framePending) return;

    framePending = true;
    window.requestAnimationFrame(updatePage);
  }

  window.addEventListener('scroll', scheduleUpdate, {
    passive: true
  });

  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);

  /* ----------------------------------------------------------
     04 / REVEAL ANIMATIONS
  ---------------------------------------------------------- */

  if (
    !reducedMotion.matches &&
    'IntersectionObserver' in window
  ) {
    root.classList.add('xp-js');

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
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

  /* ----------------------------------------------------------
     05 / INTERNAL LINKS AND DEEP LINKS
  ---------------------------------------------------------- */

  function getHashTarget() {
    const hash = window.location.hash.slice(1);
    if (!hash) return null;

    try {
      return document.getElementById(
        decodeURIComponent(hash)
      );
    } catch (_) {
      return null;
    }
  }

  function activateHashTarget() {
    const target = getHashTarget();

    if (target) {
      if (target.matches('details')) {
        target.open = true;
      }

      target.closest('.xp-chapter')
        ?.classList.add('is-visible');
    }

    scheduleUpdate();
  }

  window.addEventListener('hashchange', activateHashTarget);
  window.addEventListener('popstate', activateHashTarget);

  /* ----------------------------------------------------------
     06 / FIGURE IMAGE VALIDATION
  ---------------------------------------------------------- */

  const images = [
    ...document.querySelectorAll(
      '.md-page .md-image-link img'
    )
  ];

  images.forEach(img => {
    const link = img.closest('.md-image-link');

    function handleImageError() {
      if (img.dataset.missing === 'true') return;

      img.dataset.missing = 'true';

      const imagePath = img.getAttribute('src') || 'Unknown path';
      const holder = link || img.parentElement;
      const figure = img.closest('figure');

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
      fallback.textContent =
        `Figure unavailable. Check the image path: ${imagePath}`;

      holder.appendChild(fallback);

      if (figure) {
        figure.querySelectorAll('.xp-figure-open').forEach(fullLink => {
          fullLink.removeAttribute('href');
          fullLink.removeAttribute('target');
          fullLink.setAttribute('aria-disabled', 'true');
          fullLink.classList.add('md-image-unavailable');
        });
      }

      console.warn('[MEDORA] Missing image:', imagePath);
      scheduleUpdate();
    }

    img.addEventListener('error', handleImageError, {
      once: true
    });

    img.addEventListener('load', scheduleUpdate, {
      once: true
    });

    if (img.complete && img.naturalWidth === 0) {
      handleImageError();
    }
  });

  /* ----------------------------------------------------------
     07 / ACCESSIBLE IMAGE VIEWER
  ---------------------------------------------------------- */

  const lightbox = document.getElementById('md-lightbox');
  const lightboxImage = document.getElementById('md-lightbox-image');
  const lightboxTitle = document.getElementById('md-lightbox-title');
  const closeButton = document.getElementById('md-lightbox-close');

  const supportsDialog = Boolean(
    lightbox &&
    lightboxImage &&
    typeof lightbox.showModal === 'function'
  );

  if (supportsDialog) {
    document.querySelectorAll('.md-page .md-image-link')
      .forEach(link => {
        link.addEventListener('click', event => {
          const image = link.querySelector('img');

          if (!image || image.dataset.missing === 'true') {
            return;
          }

          if (!image.naturalWidth) {
            return;
          }

          event.preventDefault();

          const figure = link.closest('figure');
          const figureHeading = figure?.querySelector(
            '.xp-figure-heading h3'
          );

          const title = figureHeading
            ? figureHeading.textContent.trim()
            : 'MEDORA Project Figure';

          lightboxImage.src = image.currentSrc || image.src;
          lightboxImage.alt = image.alt;
          lightboxTitle.textContent = title;

          try {
            if (!lightbox.open) {
              lightbox.showModal();
            }
          } catch (error) {
            console.warn('[MEDORA] Figure viewer unavailable:', error);
            window.open(image.src, '_blank', 'noopener');
          }
        });
      });

    if (closeButton) {
      closeButton.addEventListener('click', () => {
        lightbox.close();
      });
    }

    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    lightbox.addEventListener('close', () => {
      lightboxImage.removeAttribute('src');
      lightboxImage.alt = '';
      lightboxTitle.textContent = 'MEDORA FIGURE';
    });
  }

  /* ----------------------------------------------------------
     08 / INITIAL STATE
  ---------------------------------------------------------- */

  function initialize() {
    activateHashTarget();
    scheduleUpdate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, {
      once: true
    });
  } else {
    initialize();
  }

})();

/* ============================================================
   END — MEDORA PROJECT JAVASCRIPT
============================================================ */

