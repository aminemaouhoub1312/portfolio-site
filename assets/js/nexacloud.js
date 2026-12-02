
'use strict';

/* ============================================================
   NEXACLOUD — PROJECT DOCUMENTATION
   Portfolio theme | Navigation | Reading progress | Figures
   All figure filenames match the GitHub inventory supplied.
============================================================ */

(() => {
  function initialize() {
    const page = document.querySelector('.nc-page');
    if (!page) return;

    const root = document.documentElement;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );
    const header = page.querySelector('.topbar');
    const progressBar = page.querySelector('#xp-reading-progress');
    const chapters = [...page.querySelectorAll('.xp-chapter[id]')];
    const navLinks = [...page.querySelectorAll(
      '.xp-rail-link, .nc-nav .nav-link'
    )];
    const themeToggle = page.querySelector('#theme-toggle');
    const menuToggle = page.querySelector('#menu-toggle');
    const nav = page.querySelector('#nav');
    let updateScheduled = false;

    // ========================================================
    // 01 — FIGURE MANIFEST / EXACT GITHUB FILENAMES
    // ========================================================

    const FIGURES = {
      '02': [
        [
          '02-A',
          'Unified AWS Cloud Architecture',
          '02-a-unified-aws-architecture.png',
          'AWS reference architecture and network security boundaries.'
        ]
      ],

      '03': [
        [
          '03-A',
          'IAM Roles and Permissions',
          '03-a-iam-role-policies.png',
          'AWS IAM role and permission-policy illustration.'
        ],
        [
          '03-B',
          'Multi-Factor Authentication',
          '03-b-mfa-configuration.png',
          'AWS MFA configuration illustration.'
        ],
        [
          '03-C',
          'IAM Identity Center Permission Sets',
          '03-c-identity-center-permission-sets.png',
          'Workforce access and permission-set illustration.'
        ],
        [
          '03-D',
          'AWS Organizations Service Control Policy',
          'Éditeur de stratégie SCP AWS annoté.png',
          'Annotated organizational guardrail policy editor.'
        ],
        [
          '03-E',
          'IAM Access Analyzer — Unused Access',
          '03-d-access-analyzer-unused-access.png',
          'Access analysis and unused-permissions illustration.'
        ]
      ],

      '04': [
        [
          '04-A',
          'Terraform Infrastructure Deployment',
          '04-a-terraform-apply.png',
          'Terraform provisioning and command-line execution illustration.'
        ],
        [
          '04-B',
          'AWS CodePipeline Execution',
          '04-b-aws-codepipeline-execution.png',
          'AWS CodePipeline workflow illustration; not a GitHub Actions execution screenshot.'
        ],
        [
          '04-C',
          'Checkov IaC Security Scanning',
          '04-c-checkov-cli.png',
          'Checkov infrastructure policy-scanning illustration.'
        ],
        [
          '04-D',
          'Terraform Security Assessment',
          'Tableau de sécurité Terraform NEXACLOUD.png',
          'Infrastructure security findings and assessment summary.'
        ],
        [
          '04-E',
          'Controlled Deployment Workflow',
          '04-d-secure-deployment-workflow.png',
          'Source control, review and guarded deployment workflow.'
        ]
      ],

      '05': [
        [
          '05-A',
          'Prowler Cloud Assessment',
          '05-a-prowler-assessment.png',
          'Cloud Security Posture Management assessment illustration.'
        ],
        [
          '05-B',
          'AWS Security Hub CSPM',
          '05-b-security-hub-cspm.png',
          'Security Hub configuration and finding aggregation view.'
        ],
        [
          '05-C',
          'Amazon Inspector Findings',
          '05-c-inspector-findings.png',
          'Workload vulnerability assessment illustration.'
        ],
        [
          '05-D',
          'AWS Config Timeline',
          '05-d-aws-config-timeline.png',
          'Resource configuration history and assessment illustration.'
        ]
      ],

      '06': [
        [
          '06-A',
          'AWS KMS Key Rotation',
          '06-a-kms-key-rotation.png',
          'Key management and rotation configuration illustration.'
        ],
        [
          '06-B',
          'Amazon S3 Bucket Protection',
          '06-b-s3-bucket-protection.png',
          'S3 storage and access-protection configuration view.'
        ],
        [
          '06-C',
          'Secrets Manager Rotation',
          '06-c-secrets-manager-rotation.png',
          'Secret rotation settings and related controls.'
        ],
        [
          '06-D',
          'Amazon Macie Sensitive Data',
          '06-d-macie-sensitive-data.png',
          'Sensitive-data discovery illustration for S3.'
        ],
        [
          '06-E',
          'AWS Backup Jobs',
          '06-e-aws-backup-jobs.png',
          'Backup job records; restore success requires separate validation.'
        ]
      ],

      '07': [
        [
          '07-A',
          'Amazon GuardDuty Findings',
          '07-a-guardduty-findings.png',
          'Threat detection and finding overview.'
        ],
        [
          '07-B',
          'GuardDuty Finding Investigation',
          '07-b-guardduty-investigation.png',
          'Cloud security finding investigation view.'
        ],
        [
          '07-C',
          'EventBridge Security Routing',
          '07-c-eventbridge-rule.png',
          'Event routing rule and target configuration illustration.'
        ],
        [
          '07-D',
          'Lambda Remediation Workflow',
          '07-d-lambda-remediation.png',
          'Serverless incident response implementation illustration.'
        ],
        [
          '07-E',
          'CloudWatch Response Logs',
          '07-e-cloudwatch-response-logs.png',
          'CloudWatch logging and response trace illustration.'
        ],
        [
          '07-F',
          'Integrated Security Response',
          '07-f-security-response-workflow.png',
          'Detection, event routing, remediation and logging workflow.'
        ]
      ]
    };

    // ========================================================
    // 02 — IMAGE PATH AND HTML SAFETY
    // ========================================================

    const basePath = '../assets/img/projects/nexacloud/';

    const imageURL = filename =>
      basePath + encodeURIComponent(filename);

    const escapeHTML = value =>
      String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]);

    // ========================================================
    // 03 — INSERT FIGURES INTO CHAPTERS
    // ========================================================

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

      for (const [id, title, filename, caption] of items) {
        const source = imageURL(filename);
        const figure = document.createElement('figure');

        figure.className = 'xp-overview-figure nc-figure';
        figure.id = `nc-figure-${id.toLowerCase()}`;
        figure.dataset.figureId = id;
        figure.dataset.figureTitle = title;
        figure.dataset.figureFilename = filename;

        figure.innerHTML = `
          <div class="xp-figure-heading">
            <div>
              <span>
                FIGURE ${escapeHTML(id)}
                / TECHNICAL DOCUMENTATION
              </span>
              <h3>${escapeHTML(title)}</h3>
            </div>

            <a class="xp-figure-open"
               href="${source}"
               target="_blank"
               rel="noopener noreferrer">
              VIEW FULL SIZE ↗
            </a>
          </div>

          <a class="xp-figure-image-link nc-image-link"
             href="${source}"
             aria-label="View ${escapeHTML(title)} in full size">

            <img src="${source}"
                 alt="${escapeHTML(title)}"
                 loading="lazy"
                 decoding="async">
          </a>

          <figcaption>
            Figure ${escapeHTML(id)}.
            ${escapeHTML(caption)}
          </figcaption>
        `;

        fragment.appendChild(figure);
      }

      gallery.replaceChildren(fragment);
    }

    // ========================================================
    // 04 — PORTFOLIO THEME SYNCHRONIZATION
    // ========================================================

    const themeKey = 'amine-portfolio-theme';
    const themeMeta = document.querySelector(
      'meta[name="theme-color"]'
    );

    try {
      const saved = localStorage.getItem(themeKey);

      if (saved === 'dark' || saved === 'light') {
        root.dataset.theme = saved;
      }
    } catch (_) {}

    function updateThemeLabel() {
      const dark = root.dataset.theme !== 'light';

      themeToggle?.setAttribute(
        'aria-label',
        dark ? 'Switch to light mode' : 'Switch to dark mode'
      );

      if (themeMeta) {
        themeMeta.content = dark ? '#090c0f' : '#f3f5ef';
      }
    }

    updateThemeLabel();

    themeToggle?.addEventListener('click', () => {
      root.dataset.theme =
        root.dataset.theme === 'light' ? 'dark' : 'light';

      try {
        localStorage.setItem(themeKey, root.dataset.theme);
      } catch (_) {}

      updateThemeLabel();
    });

    // ========================================================
    // 05 — MOBILE NAVIGATION
    // ========================================================

    function setMenuOpen(open) {
      if (!nav || !menuToggle) return;

      nav.classList.toggle('open', open);

      menuToggle.setAttribute('aria-expanded', String(open));

      menuToggle.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );
    }

    menuToggle?.addEventListener('click', () => {
      setMenuOpen(!nav?.classList.contains('open'));
    });

    nav?.querySelectorAll('a[href]').forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    // ========================================================
    // 06 — READING PROGRESS AND CHAPTER NAVIGATION
    // ========================================================

    function updatePageState() {
      updateScheduled = false;

      const distance = Math.max(
        0,
        root.scrollHeight - root.clientHeight
      );

      const progress = distance
        ? Math.min(1, Math.max(0, window.scrollY / distance))
        : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress})`;
      }

      const threshold = Math.max(
        (header?.getBoundingClientRect().height || 84) + 24,
        Math.min(190, window.innerHeight * 0.24)
      );

      let activeId = chapters[0]?.id;

      for (const chapter of chapters) {
        if (chapter.getBoundingClientRect().top <= threshold) {
          activeId = chapter.id;
        } else {
          break;
        }
      }

      if (
        chapters.length &&
        window.innerHeight + window.scrollY >=
          root.scrollHeight - 3
      ) {
        activeId = chapters[chapters.length - 1].id;
      }

      for (const link of navLinks) {
        const current =
          link.getAttribute('href') === `#${activeId}`;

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
      }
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

    window.addEventListener('resize', schedulePageUpdate);
    window.addEventListener('pageshow', schedulePageUpdate);

    // ========================================================
    // 07 — SCROLL REVEAL
    // ========================================================

    const revealElements = [
      ...page.querySelectorAll('.xp-reveal')
    ];

    let observer;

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

    reducedMotion.addEventListener?.('change', event => {
      if (!event.matches) return;

      observer?.disconnect();
      root.classList.remove('xp-js');

      revealElements.forEach(element => {
        element.classList.add('is-visible');
      });
    });

    // ========================================================
    // 08 — DEEP LINKS
    // ========================================================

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

    function revealTarget(target) {
      target
        .closest('.xp-chapter')
        ?.classList.add('is-visible');

      let details = target.matches('details')
        ? target
        : target.closest('details');

      while (details) {
        details.open = true;

        details = details.parentElement?.closest('details');
      }
    }

    function activateHash(scroll = true) {
      const target = getHashTarget();

      if (!target || !page.contains(target)) {
        schedulePageUpdate();
        return;
      }

      revealTarget(target);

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
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const id = link.getAttribute('href')?.slice(1);
      if (!id) return;

      try {
        const target = document.getElementById(
          decodeURIComponent(id)
        );

        if (target) revealTarget(target);
      } catch (_) {}
    });

    window.addEventListener('hashchange', () => activateHash());
    window.addEventListener('popstate', () => activateHash());

    // ========================================================
    // 09 — MISSING IMAGE VALIDATION
    // ========================================================

    function markMissing(img) {
      if (img.dataset.missing === 'true') return;

      img.dataset.missing = 'true';

      const link = img.closest('a');
      const holder = link || img.parentElement;

      if (!holder) return;

      img.hidden = true;
      img.style.display = 'none';

      link?.removeAttribute('href');
      link?.removeAttribute('target');

      link?.setAttribute('aria-disabled', 'true');
      link?.classList.add('nc-image-unavailable');

      const error = document.createElement('div');
      error.className = 'nc-image-error';
      error.setAttribute('role', 'status');

      error.textContent =
        `Figure unavailable: ${img.getAttribute('src')}. ` +
        'Check GitHub filename and path.';

      holder.appendChild(error);

      img
        .closest('figure')
        ?.querySelectorAll('.xp-figure-open')
        .forEach(full => {
          full.removeAttribute('href');
          full.removeAttribute('target');
          full.setAttribute('aria-disabled', 'true');
          full.classList.add('nc-image-unavailable');
        });

      console.warn(
        '[NEXACLOUD] Image not found:',
        img.src
      );

      schedulePageUpdate();
    }

    page.querySelectorAll(
      '.nc-figure img, .nc-cover img'
    ).forEach(img => {
      img.addEventListener(
        'error',
        () => markMissing(img),
        { once: true }
      );

      img.addEventListener('load', schedulePageUpdate);

      if (img.complete && !img.naturalWidth) {
        markMissing(img);
      }
    });

    // ========================================================
    // 10 — FULL-SIZE FIGURE VIEWER
    // ========================================================

    const dialog = page.querySelector('#nc-lightbox');
    const viewerImage = page.querySelector('#nc-lightbox-image');
    const viewerTitle = page.querySelector('#nc-lightbox-title');
    const counter = page.querySelector('#nc-lightbox-count');
    const original = page.querySelector('#nc-open-original');
    const download = page.querySelector('#nc-download');

    const figures = [
      ...page.querySelectorAll('.nc-figure')
    ];

    let currentIndex = 0;
    let previousFocus = null;

    const availableFigures = () =>
      figures.filter(figure => {
        const img = figure.querySelector('.nc-image-link img');

        return img &&
          img.dataset.missing !== 'true' &&
          !(img.complete && !img.naturalWidth);
      });

    function showFigure(index) {
      const available = availableFigures();

      if (
        !available.length ||
        !viewerImage ||
        !viewerTitle
      ) {
        return;
      }

      currentIndex =
        ((index % available.length) + available.length) %
        available.length;

      const figure = available[currentIndex];
      const img = figure.querySelector('img');
      const source = img.currentSrc || img.src;

      viewerImage.src = source;
      viewerImage.alt = img.alt;

      viewerTitle.textContent =
        `FIGURE ${figure.dataset.figureId} — ` +
        figure.dataset.figureTitle;

      if (counter) {
        counter.textContent =
          `${currentIndex + 1} / ${available.length}`;
      }

      if (original) {
        original.href = source;
      }

      if (download) {
        download.href = source;
        download.download =
          figure.dataset.figureFilename ||
          'nexacloud.png';
      }
    }

    page.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest(
        '.nc-figure .nc-image-link'
      );

      if (!link) return;

      const figure = link.closest('.nc-figure');

      if (
        !figure ||
        !dialog ||
        typeof dialog.showModal !== 'function'
      ) {
        return;
      }

      const index = availableFigures().indexOf(figure);
      if (index < 0) return;

      event.preventDefault();

      previousFocus = document.activeElement;
      showFigure(index);

      if (!dialog.open) {
        dialog.showModal();
      }

      document.body.classList.add('nc-lightbox-open');

      page.querySelector('#nc-lightbox-close')?.focus();
    });

    page.querySelector('#nc-previous')?.addEventListener(
      'click',
      () => showFigure(currentIndex - 1)
    );

    page.querySelector('#nc-next')?.addEventListener(
      'click',
      () => showFigure(currentIndex + 1)
    );

    page.querySelector('#nc-lightbox-close')?.addEventListener(
      'click',
      () => dialog?.close()
    );

    dialog?.addEventListener('click', event => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog?.addEventListener('close', () => {
      document.body.classList.remove('nc-lightbox-open');

      viewerImage?.removeAttribute('src');
      previousFocus?.focus?.();
    });

    window.addEventListener('keydown', event => {
      if (!dialog?.open) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showFigure(currentIndex - 1);
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        showFigure(currentIndex + 1);
      }
    });

    // ========================================================
    // 11 — INITIALIZATION
    // ========================================================

    const year = page.querySelector('#year');

    if (year) {
      year.textContent = String(new Date().getFullYear());
    }

    page.addEventListener(
      'toggle',
      schedulePageUpdate,
      true
    );

    activateHash(false);
    schedulePageUpdate();

    window.addEventListener(
      'load',
      () => activateHash(true),
      { once: true }
    );
  }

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
