'use strict';

/* ============================================================
   NEXACLOUD — PROJECT PAGE
   Static PNG figures | Theme | Navigation | Lightbox
   The 26 figures are declared directly in nexacloud.html.
   No gallery content depends on JavaScript.
============================================================ */

(() => {
  function init() {
    const page = document.querySelector('body.nc-page');
    if (!page) return;

    const root = document.documentElement;
    const progress = document.getElementById('xp-reading-progress');
    const chapters = [...page.querySelectorAll('.xp-chapter[id]')];
    const railLinks = [...page.querySelectorAll('.xp-rail-link')];
    const topLinks = [...page.querySelectorAll('.nc-nav a[href^="#"]')];
    const menuButton = document.getElementById('menu-toggle');
    const nav = document.getElementById('nav');
    const themeButton = document.getElementById('theme-toggle');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pending = false;

    // 01 — Portfolio theme (same storage key as index.html)
    const themeKey = 'amine-portfolio-theme';
    try {
      const saved = localStorage.getItem(themeKey);
      if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
    } catch (_) { /* Private browsing may disable storage. */ }

    function updateTheme() {
      const dark = root.dataset.theme !== 'light';
      themeButton?.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = dark ? '#090c0f' : '#f3f5ef';
    }
    updateTheme();
    themeButton?.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(themeKey, root.dataset.theme); } catch (_) {}
      updateTheme();
    });

    // 02 — Responsive navigation
    function setMenu(open) {
      if (!nav || !menuButton) return;
      nav.classList.toggle('open', open);
      nav.classList.toggle('is-open', open);
      menuButton.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }
    menuButton?.addEventListener('click', () => setMenu(!nav?.classList.contains('open')));
    nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setMenu(false);
    });

    // 03 — Progress bar and highlighted chapter
    function updatePage() {
      pending = false;
      const doc = document.documentElement;
      const travel = Math.max(0, doc.scrollHeight - doc.clientHeight);
      if (progress) {
        const fraction = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0;
        progress.style.transform = `scaleX(${fraction})`;
      }
      if (!chapters.length) return;
      const limit = Math.max(115, Math.min(190, window.innerHeight * 0.24));
      let id = chapters[0].id;
      for (const chapter of chapters) {
        if (chapter.getBoundingClientRect().top <= limit) id = chapter.id;
        else break;
      }
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 3) {
        id = chapters[chapters.length - 1].id;
      }
      for (const link of [...railLinks, ...topLinks]) {
        const isCurrent = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-current', isCurrent && link.classList.contains('xp-rail-link'));
        link.classList.toggle('active', isCurrent && link.classList.contains('nav-link'));
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    function scheduleUpdate() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(updatePage);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);

    // 04 — Scroll reveal; static figures remain present in the DOM
    const reveals = [...page.querySelectorAll('.xp-reveal')];
    let observer;
    if ('IntersectionObserver' in window && !reduced.matches) {
      root.classList.add('xp-js');
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0, rootMargin: '0px 0px -3% 0px' });
      reveals.forEach(el => observer.observe(el));
    } else {
      reveals.forEach(el => el.classList.add('is-visible'));
    }
    reduced.addEventListener?.('change', event => {
      if (!event.matches) return;
      observer?.disconnect();
      root.classList.remove('xp-js');
      reveals.forEach(el => el.classList.add('is-visible'));
    });

    // 05 — Hash links and navigation inside expandable content
    function hashTarget() {
      const raw = location.hash.slice(1);
      if (!raw) return null;
      try { return document.getElementById(decodeURIComponent(raw)); }
      catch (_) { return null; }
    }
    function revealTarget(target) {
      if (!target) return;
      target.closest('.xp-chapter')?.classList.add('is-visible');
      let disclosure = target.matches('details') ? target : target.closest('details');
      while (disclosure) {
        disclosure.open = true;
        disclosure = disclosure.parentElement?.closest('details');
      }
    }
    function activateHash(scroll = true) {
      const target = hashTarget();
      if (!target) return scheduleUpdate();
      revealTarget(target);
      if (scroll) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
      scheduleUpdate();
    }
    page.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      try { revealTarget(document.getElementById(decodeURIComponent(anchor.hash.slice(1)))); }
      catch (_) {}
    });
    window.addEventListener('hashchange', () => activateHash());
    window.addEventListener('popstate', () => activateHash());

    // 06 — Broken PNG diagnostic (the DOM always contains all figures)
    function onBrokenImage(img) {
      if (img.dataset.missing === 'true') return;
      img.dataset.missing = 'true';
      const anchor = img.closest('a');
      const holder = anchor || img.parentElement;
      if (!holder) return;
      img.hidden = true;
      img.style.display = 'none';
      anchor?.removeAttribute('href');
      anchor?.removeAttribute('target');
      anchor?.setAttribute('aria-disabled', 'true');
      const warning = document.createElement('p');
      warning.className = 'nc-image-error';
      warning.setAttribute('role', 'status');
      warning.textContent = `PNG unavailable: ${img.getAttribute('src')}. Verify its exact GitHub filename and that it is a valid PNG.`;
      holder.appendChild(warning);
      img.closest('figure')?.querySelectorAll('.xp-figure-open').forEach(link => {
        link.removeAttribute('href');
        link.removeAttribute('target');
        link.setAttribute('aria-disabled', 'true');
        link.classList.add('nc-image-unavailable');
      });
      console.error('[NEXACLOUD] Missing or invalid image:', img.src);
      scheduleUpdate();
    }
    page.querySelectorAll('.nc-figure img, .nc-cover img').forEach(img => {
      img.addEventListener('error', () => onBrokenImage(img), { once: true });
      img.addEventListener('load', scheduleUpdate);
      if (img.complete && img.naturalWidth === 0) onBrokenImage(img);
    });

    // 07 — Accessible full-size lightbox
    const dialog = document.getElementById('nc-lightbox');
    const largeImage = document.getElementById('nc-lightbox-image');
    const title = document.getElementById('nc-lightbox-title');
    const count = document.getElementById('nc-lightbox-count');
    const original = document.getElementById('nc-open-original');
    const download = document.getElementById('nc-download');
    const figures = [...page.querySelectorAll('.nc-figure')];
    let selected = 0;
    let priorFocus;

    function available() {
      return figures.filter(fig => {
        const img = fig.querySelector('.nc-image-link img');
        return img && img.dataset.missing !== 'true' && !(img.complete && img.naturalWidth === 0);
      });
    }
    function show(index) {
      const items = available();
      if (!items.length || !largeImage || !title) return;
      selected = (index % items.length + items.length) % items.length;
      const figure = items[selected];
      const img = figure.querySelector('img');
      const src = img.currentSrc || img.src;
      largeImage.src = src;
      largeImage.alt = img.alt;
      title.textContent = `FIGURE ${figure.dataset.figureId} — ${figure.dataset.figureTitle}`;
      if (count) count.textContent = `${selected + 1} / ${items.length}`;
      if (original) original.href = src;
      if (download) {
        download.href = src;
        download.download = figure.dataset.figureFilename || 'nexacloud-figure.png';
      }
    }
    page.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('.nc-figure .nc-image-link');
      if (!link || !dialog || typeof dialog.showModal !== 'function') return;
      const figure = link.closest('.nc-figure');
      const index = available().indexOf(figure);
      if (index < 0) return;
      event.preventDefault();
      priorFocus = document.activeElement;
      show(index);
      if (!dialog.open) dialog.showModal();
      document.body.classList.add('nc-lightbox-open');
      document.getElementById('nc-lightbox-close')?.focus();
    });
    document.getElementById('nc-previous')?.addEventListener('click', () => show(selected - 1));
    document.getElementById('nc-next')?.addEventListener('click', () => show(selected + 1));
    document.getElementById('nc-lightbox-close')?.addEventListener('click', () => dialog?.close());
    dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog?.addEventListener('close', () => {
      document.body.classList.remove('nc-lightbox-open');
      largeImage?.removeAttribute('src');
      priorFocus?.focus?.();
    });
    window.addEventListener('keydown', event => {
      if (!dialog?.open) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(selected - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(selected + 1); }
    });

    // 08 — Initial state
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
    page.addEventListener('toggle', scheduleUpdate, true);
    activateHash(false);
    scheduleUpdate();
    window.addEventListener('load', () => activateHash(true), { once: true });
    console.info(`[NEXACLOUD] Documentation loaded: ${figures.length} static figures.`);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
