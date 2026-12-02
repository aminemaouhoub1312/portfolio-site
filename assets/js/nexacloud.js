'use strict';

/* ============================================================
   NEXACLOUD — PROJECT DOCUMENTATION
   Amine Maouhoub
============================================================ */

(() => {

  const initialize = () => {

    const page = document.querySelector('.nc-page');
    if (!page) return;

    const root = document.documentElement;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const progressBar = page.querySelector(
      '#xp-reading-progress'
    );

    const header = page.querySelector('.topbar');

    const chapters = [
      ...page.querySelectorAll('.xp-chapter[id]')
    ];

    const navLinks = [
      ...page.querySelectorAll(
        '.xp-rail-link, .nc-nav .nav-link'
      )
    ];

    const themeToggle = page.querySelector('#theme-toggle');
    const menuToggle = page.querySelector('#menu-toggle');
    const nav = page.querySelector('#nav');

    let updateScheduled = false;

    /* ========================================================
       01 — IMAGE DIRECTORY
    ======================================================== */

    const figureDirectory =
      '../assets/img/projects/nexacloud/';

    function figurePath(filename) {
      return figureDirectory + encodeURIComponent(filename);
    }

    /* ========================================================
       02 — TECHNICAL FIGURE MANIFEST
    ======================================================== */

    const FIGURES = {

      /* ----------------------------------------------------
         CHAPTER 02 — SECURE AWS CLOUD ARCHITECTURE
      ---------------------------------------------------- */

      '02': [

        {
          id: '02-A',
          title: 'Unified AWS Cloud Architecture',
          file: 'Arcitecteur.png',
          caption:
            'AWS reference architecture illustrating network segmentation, cloud workloads, identity, security monitoring and supporting services.'
        }

      ],

      /* ----------------------------------------------------
         CHAPTER 03 — CLOUD IDENTITY AND ACCESS SECURITY
      ---------------------------------------------------- */

      '03': [

        {
          id: '03-A',
          title: 'IAM Roles and Permissions',
          file: 'Console AWS IAM – Détails du rôle AppEC2Role.png',
          caption:
            'IAM role configuration view illustrating workload identity and attached permission boundaries.'
        },

        {
          id: '03-B',
          title: 'Multi-Factor Authentication',
          file: 'Console AWS _ MFA configurée pour Nexacloud.png',
          caption:
            'AWS authentication configuration illustration showing an MFA enrollment view.'
        },

        {
          id: '03-C',
          title: 'IAM Identity Center Permission Sets',
          file: 'Ensembles d’autorisations NEXACLOUD IAM.png',
          caption:
            'Permission-set configuration illustrating centralized workforce access management.'
        },

        {
          id: '03-D',
          title: 'Service Control Policy',
          file: 'Éditeur de stratégie SCP AWS annoté.png',
          caption:
            'Annotated AWS Organizations policy editor illustrating organizational permission guardrails.'
        },

        {
          id: '03-E',
          title: 'IAM Access Analyzer and Unused Access',
          file: 'Tableau AWS des accès inutilisés.png',
          caption:
            'Access analysis view supporting the review of unused permissions and least-privilege opportunities.'
        }

      ],

      /* ----------------------------------------------------
         CHAPTER 04 — DEVSECOPS AND INFRASTRUCTURE AS CODE
      ---------------------------------------------------- */

      '04': [

        {
          id: '04-A',
          title: 'Terraform Infrastructure Deployment',
          file: 'Déploiement Terraform NEXACLOUD réussi.png',
          caption:
            'Terraform deployment illustration showing configuration and command-line execution context.'
        },

        {
          id: '04-B',
          title: 'GitHub Actions Terraform Pipeline',
          file: 'Exécution réussie du pipeline Terraform AWS.png',
          caption:
            'CI/CD pipeline execution view illustrating Terraform workflow stages and job outcomes.'
        },

        {
          id: '04-C',
          title: 'Checkov Infrastructure Security Analysis',
          file: 'Analyse Checkov Terraform NEXACLOUD.png',
          caption:
            'Checkov command-line assessment illustrating Infrastructure as Code security policy checks.'
        },

        {
          id: '04-D',
          title: 'Terraform Security Assessment Overview',
          file: 'Tableau de sécurité Terraform NEXACLOUD.png',
          caption:
            'Security assessment overview showing infrastructure policy findings and review information.'
        },

        {
          id: '04-E',
          title: 'Controlled Deployment Workflow',
          file: 'Flux d’automatisation et déploiement sécurisé.png',
          caption:
            'Engineering workflow showing source control, security scanning, deployment review and blocked execution paths.'
        }

      ],

      /* ----------------------------------------------------
         CHAPTER 05 — CSPM AND WORKLOAD PROTECTION
      ---------------------------------------------------- */

      '05': [

        {
          id: '05-A',
          title: 'Prowler Cloud Security Assessment',
          file: 'Tableau de bord Prowler Cloud NEXACLOUD.png',
          caption:
            'Prowler dashboard illustration for cloud configuration checks and security assessment findings.'
        },

        {
          id: '05-B',
          title: 'AWS Security Hub CSPM',
          file: 'Tableau de bord AWS Security Hub NEXACLOUD.png',
          caption:
            'AWS Security Hub CSPM findings overview illustrating cloud security posture visibility.'
        },

        {
          id: '05-C',
          title: 'Amazon Inspector Vulnerability Findings',
          file: 'Vulnérabilités AWS Inspector de NEXACLOUD.png',
          caption:
            'Amazon Inspector findings view illustrating vulnerability identification and workload assessment.'
        },

        {
          id: '05-D',
          title: 'AWS Config Resource Assessment',
          file: 'Chronologie AWS Config du bucket S3.png',
          caption:
            'AWS Config resource timeline illustrating changes and configuration assessment for an S3 bucket.'
        }

      ],

      /* ----------------------------------------------------
         CHAPTER 06 — CLOUD DATA SECURITY
      ---------------------------------------------------- */

      '06': [

        {
          id: '06-A',
          title: 'AWS KMS Key Management',
          file: 'Console AWS KMS – Rotation de clé NEXACLOUD.png',
          caption:
            'AWS KMS console illustration showing key configuration and rotation settings.'
        },

        {
          id: '06-B',
          title: 'Amazon S3 Data Protection',
          file: 'Tableau de bord S3 NEXACLOUD sécurisé.png',
          caption:
            'S3 storage configuration illustrating encryption, storage security and access protection settings.'
        },

        {
          id: '06-C',
          title: 'AWS Secrets Manager',
          file: 'Configuration de rotation automatique du secret AWS.png',
          caption:
            'Secrets Manager configuration view illustrating a proposed or configured secret rotation mechanism.'
        },

        {
          id: '06-D',
          title: 'Amazon Macie Sensitive Data Discovery',
          file: 'Console Amazon Macie _ buckets S3 sensibles.png',
          caption:
            'Amazon Macie findings view illustrating sensitive-data assessment for S3 resources.'
        },

        {
          id: '06-E',
          title: 'AWS Backup and Recovery',
          file: 'Console AWS Backup _ tâches de sauvegarde.png',
          caption:
            'AWS Backup job overview illustrating backup execution records and recovery-related information.'
        }

      ],

      /* ----------------------------------------------------
         CHAPTER 07 — CLOUD THREAT DETECTION AND RESPONSE
      ---------------------------------------------------- */

      '07': [

        {
          id: '07-A',
          title: 'Amazon GuardDuty Threat Detection',
          file: 'Tableau GuardDuty _ Détection de menaces.png',
          caption:
            'GuardDuty findings overview illustrating threat detection and prioritization.'
        },

        {
          id: '07-B',
          title: 'Security Finding Investigation',
          file: 'Investigation d’une menace GuardDuty critique.png',
          caption:
            'GuardDuty finding details supporting resource-level analysis and incident triage.'
        },

        {
          id: '07-C',
          title: 'EventBridge Security Event Routing',
          file: 'Routage sécurisé des événements EventBridge.png',
          caption:
            'Amazon EventBridge rule configuration illustrating security-event matching and target routing.'
        },

        {
          id: '07-D',
          title: 'AWS Lambda Automated Remediation',
          file: 'Remédiation GuardDuty avec AWS Lambda.png',
          caption:
            'Lambda remediation workflow illustration showing response function logic and execution context.'
        },

        {
          id: '07-E',
          title: 'CloudWatch Incident Response Logs',
          file: 'Journal CloudWatch de remédiation Lambda.png',
          caption:
            'CloudWatch log illustration supporting analysis of Lambda response activity.'
        },

        {
          id: '07-F',
          title: 'Integrated Cloud Security Response Workflow',
          file: 'Flux de sécurité AWS automatisé.png',
          caption:
            'Engineering workflow connecting AWS security telemetry, findings, event routing and controlled remediation.'
        }

      ]

    };

    /* ========================================================
       03 — HTML ESCAPING
    ======================================================== */

    function escapeHTML(value) {

      return String(value).replace(
        /[&<>"']/g,
        character => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[character]
      );

    }

    /* ========================================================
       04 — RENDER TECHNICAL FIGURES
    ======================================================== */

    function renderFigures() {

      for (const [chapter, items] of Object.entries(FIGURES)) {

        const gallery = page.querySelector(
          `#nc-gallery-${chapter}`
        );

        if (!gallery) {

          console.warn(
            '[NEXACLOUD] Missing gallery:',
            chapter
          );

          continue;

        }

        const fragment = document.createDocumentFragment();

        for (const item of items) {

          const source = escapeHTML(figurePath(item.file));

          const figure = document.createElement('figure');

          figure.className =
            'xp-overview-figure nc-figure';

          figure.id =
            'nc-figure-' + item.id.toLowerCase();

          figure.dataset.figureId = item.id;
          figure.dataset.figureTitle = item.title;
          figure.dataset.figureFilename = item.file;

          figure.innerHTML = `

            <div class="xp-figure-heading">

              <div>

                <span>
                  FIGURE ${escapeHTML(item.id)}
                  / TECHNICAL DOCUMENTATION
                </span>

                <h3>
                  ${escapeHTML(item.title)}
                </h3>

              </div>

              <a
                class="xp-figure-open"
                href="${source}"
                target="_blank"
                rel="noopener noreferrer">

                VIEW FULL SIZE ↗

              </a>

            </div>

            <a
              class="xp-figure-image-link nc-image-link"
              href="${source}"
              aria-label="View ${escapeHTML(item.title)} in full size">

              <img
                src="${source}"
                alt="${escapeHTML(item.title)}"
                loading="lazy"
                decoding="async">

            </a>

            <figcaption>

              Figure ${escapeHTML(item.id)}.
              ${escapeHTML(item.caption)}

            </figcaption>

          `;

          fragment.appendChild(figure);

        }

        gallery.appendChild(fragment);

      }

    }

    renderFigures();

    /* ========================================================
       05 — PORTFOLIO THEME SYNCHRONIZATION
    ======================================================== */

    const themeKey = 'amine-portfolio-theme';

    const themeMeta = document.querySelector(
      'meta[name="theme-color"]'
    );

    try {

      const savedTheme =
        window.localStorage.getItem(themeKey);

      if (
        savedTheme === 'dark' ||
        savedTheme === 'light'
      ) {

        root.dataset.theme = savedTheme;

      }

    } catch (_) {}

    function updateThemeLabel() {

      const dark = root.dataset.theme !== 'light';

      if (themeToggle) {

        themeToggle.setAttribute(
          'aria-label',
          dark
            ? 'Switch to light mode'
            : 'Switch to dark mode'
        );

        themeToggle.title =
          dark
            ? 'Switch to light mode'
            : 'Switch to dark mode';

      }

      if (themeMeta) {

        themeMeta.setAttribute(
          'content',
          dark ? '#090c0f' : '#f3f5ef'
        );

      }

    }

    updateThemeLabel();

    themeToggle?.addEventListener('click', () => {

      root.dataset.theme =
        root.dataset.theme === 'light'
          ? 'dark'
          : 'light';

      try {

        window.localStorage.setItem(
          themeKey,
          root.dataset.theme
        );

      } catch (_) {}

      updateThemeLabel();

    });

    /* ========================================================
       06 — MOBILE NAVIGATION
    ======================================================== */

    function setMenuOpen(open) {

      if (!nav || !menuToggle) return;

      nav.classList.toggle('open', open);

      menuToggle.setAttribute(
        'aria-expanded',
        String(open)
      );

      menuToggle.setAttribute(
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

      link.addEventListener(
        'click',
        () => setMenuOpen(false)
      );

    });

    window.addEventListener('keydown', event => {

      if (event.key === 'Escape') {
        setMenuOpen(false);
      }

    });

    /* ========================================================
       07 — READING PROGRESS
    ======================================================== */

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

    /* ========================================================
       08 — ACTIVE DOCUMENTATION CHAPTER
    ======================================================== */

    function updateActiveChapter() {

      if (!chapters.length) return;

      const headerOffset =
        (header?.getBoundingClientRect().height || 84)
        + 24;

      const threshold = Math.max(
        headerOffset,
        Math.min(
          190,
          window.innerHeight * 0.24
        )
      );

      let activeId = chapters[0].id;

      for (const chapter of chapters) {

        const position =
          chapter.getBoundingClientRect();

        if (position.top <= threshold) {

          activeId = chapter.id;

        } else {

          break;

        }

      }

      if (
        window.innerHeight + window.scrollY >=
        root.scrollHeight - 3
      ) {

        activeId =
          chapters[chapters.length - 1].id;

      }

      for (const link of navLinks) {

        const active =
          link.getAttribute('href') ===
          `#${activeId}`;

        if (link.classList.contains('xp-rail-link')) {

          link.classList.toggle(
            'is-current',
            active
          );

        }

        if (link.classList.contains('nav-link')) {

          link.classList.toggle(
            'active',
            active
          );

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

    /* ========================================================
       09 — ACCESSIBLE SCROLL REVEAL
    ======================================================== */

    const revealElements = [
      ...page.querySelectorAll('.xp-reveal')
    ];

    let observer = null;

    if (
      !reducedMotion.matches &&
      'IntersectionObserver' in window
    ) {

      root.classList.add('xp-js');

      observer = new IntersectionObserver(

        entries => {

          for (const entry of entries) {

            if (!entry.isIntersecting) continue;

            entry.target.classList.add('is-visible');

            observer.unobserve(entry.target);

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
       10 — DEEP LINK NAVIGATION
    ======================================================== */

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

      const chapter = target.closest('.xp-chapter');

      chapter?.classList.add('is-visible');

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

        schedulePageUpdate();
        return;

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

      const link =
        event.target.closest('a[href^="#"]');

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

    window.addEventListener(
      'hashchange',
      () => activateHash(true)
    );

    window.addEventListener(
      'popstate',
      () => activateHash(true)
    );

    /* ========================================================
       11 — TECHNICAL IMAGE VALIDATION
    ======================================================== */

    const projectImages = [

      ...page.querySelectorAll(
        '.nc-figure img, .nc-cover img'
      )

    ];

    function markImageMissing(img) {

      if (img.dataset.missing === 'true') return;

      img.dataset.missing = 'true';

      const path =
        img.getAttribute('src') ||
        'Unknown PNG image';

      const link = img.closest('a');

      const holder = link || img.parentElement;

      if (!holder) return;

      img.hidden = true;
      img.style.display = 'none';

      if (link) {

        link.removeAttribute('href');
        link.removeAttribute('target');

        link.classList.add(
          'nc-image-unavailable'
        );

        link.setAttribute(
          'aria-disabled',
          'true'
        );

      }

      const message =
        document.createElement('div');

      message.className = 'nc-image-error';

      message.setAttribute('role', 'status');

      message.textContent =
        `Figure unavailable: ${path}. ` +
        'Check the exact PNG filename and repository path.';

      holder.appendChild(message);

      const figure = img.closest('figure');

      figure?.querySelectorAll(
        '.xp-figure-open'
      ).forEach(fullLink => {

        fullLink.removeAttribute('href');
        fullLink.removeAttribute('target');

        fullLink.setAttribute(
          'aria-disabled',
          'true'
        );

        fullLink.classList.add(
          'nc-image-unavailable'
        );

      });

      console.warn(
        '[NEXACLOUD] Missing PNG:',
        path
      );

      schedulePageUpdate();

    }

    for (const img of projectImages) {

      img.addEventListener(
        'error',
        () => markImageMissing(img),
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

        markImageMissing(img);

      }

    }

    /* ========================================================
       12 — FULL-SIZE PNG VIEWER
    ======================================================== */

    const dialog =
      page.querySelector('#nc-lightbox');

    const viewerImage =
      page.querySelector('#nc-lightbox-image');

    const viewerTitle =
      page.querySelector('#nc-lightbox-title');

    const viewerCount =
      page.querySelector('#nc-lightbox-count');

    const previousButton =
      page.querySelector('#nc-previous');

    const nextButton =
      page.querySelector('#nc-next');

    const closeButton =
      page.querySelector('#nc-lightbox-close');

    const originalLink =
      page.querySelector('#nc-open-original');

    const downloadLink =
      page.querySelector('#nc-download');

    const figureElements = [
      ...page.querySelectorAll('.nc-figure')
    ];

    let currentFigure = 0;
    let previousFocus = null;

    function figureAvailable(figure) {

      const img = figure?.querySelector(
        '.nc-image-link img'
      );

      return Boolean(

        img &&
        img.dataset.missing !== 'true' &&
        !(
          img.complete &&
          img.naturalWidth === 0
        )

      );

    }

    function availableFigures() {

      return figureElements.filter(
        figureAvailable
      );

    }

    function displayFigure(index) {

      const available = availableFigures();

      if (
        !available.length ||
        !viewerImage ||
        !viewerTitle
      ) {

        return;

      }

      currentFigure =

        ((index % available.length) +
          available.length) %
        available.length;

      const figure =
        available[currentFigure];

      const image =
        figure.querySelector('.nc-image-link img');

      const source =
        image.currentSrc || image.src;

      const title =
        figure.dataset.figureTitle ||
        'Technical Figure';

      viewerImage.src = source;
      viewerImage.alt = title;

      viewerTitle.textContent =
        `FIGURE ${figure.dataset.figureId} — ${title}`;

      if (viewerCount) {

        viewerCount.textContent =
          `${currentFigure + 1} / ${available.length}`;

      }

      if (originalLink) {

        originalLink.href = source;

      }

      if (downloadLink) {

        downloadLink.href = source;

        downloadLink.download =
          figure.dataset.figureFilename ||
          'nexacloud-figure.png';

      }

    }

    function openFigure(figure) {

      if (
        !dialog ||
        typeof dialog.showModal !== 'function' ||
        !figureAvailable(figure)
      ) {

        return false;

      }

      const available = availableFigures();

      const index = available.indexOf(figure);

      if (index < 0) return false;

      previousFocus = document.activeElement;

      displayFigure(index);

      if (!dialog.open) {

        dialog.showModal();

      }

      document.body.classList.add(
        'nc-lightbox-open'
      );

      closeButton?.focus();

      return true;

    }

    page.addEventListener('click', event => {

      if (!(event.target instanceof Element)) return;

      const link = event.target.closest(
        '.nc-figure .nc-image-link'
      );

      if (!link) return;

      const figure = link.closest('.nc-figure');

      if (!figure) return;

      if (openFigure(figure)) {

        event.preventDefault();

      }

    });

    /* ========================================================
       13 — FIGURE VIEWER CONTROLS
    ======================================================== */

    previousButton?.addEventListener(
      'click',
      () => displayFigure(currentFigure - 1)
    );

    nextButton?.addEventListener(
      'click',
      () => displayFigure(currentFigure + 1)
    );

    closeButton?.addEventListener(
      'click',
      () => dialog?.close()
    );

    dialog?.addEventListener('click', event => {

      if (event.target === dialog) {

        dialog.close();

      }

    });

    dialog?.addEventListener('close', () => {

      document.body.classList.remove(
        'nc-lightbox-open'
      );

      viewerImage?.removeAttribute('src');

      previousFocus?.focus?.();

    });

    window.addEventListener('keydown', event => {

      if (!dialog?.open) return;

      if (event.key === 'ArrowLeft') {

        event.preventDefault();

        displayFigure(currentFigure - 1);

      }

      if (event.key === 'ArrowRight') {

        event.preventDefault();

        displayFigure(currentFigure + 1);

      }

    });

    /* ========================================================
       14 — IMAGE SIZE AND DOCUMENT REFRESH
    ======================================================== */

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

    /* ========================================================
       15 — FOOTER YEAR
    ======================================================== */

    const yearElement = page.querySelector('#year');

    if (yearElement) {

      yearElement.textContent =
        String(new Date().getFullYear());

    }

    /* ========================================================
       16 — INITIAL PAGE STATE
    ======================================================== */

    activateHash(false);

    schedulePageUpdate();

    if (document.readyState === 'complete') {

      activateHash(true);
      schedulePageUpdate();

    } else {

      window.addEventListener(
        'load',
        () => {

          activateHash(true);
          schedulePageUpdate();

        },
        { once: true }
      );

    }

  };

  /* ==========================================================
     INITIALIZE NEXACLOUD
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
   END — NEXACLOUD PROJECT JAVASCRIPT
============================================================ */
