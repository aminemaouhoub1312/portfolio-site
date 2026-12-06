
'use strict';

// ============================================================
// AMINE MAOUHOUB — PREMIUM PORTFOLIO
// Main JavaScript
// Theme | Navigation | Images | Education Accordion
// ============================================================


// ============================================================
// 1. LIGHT / DARK THEME
// ============================================================

const root = document.documentElement;
const themeButton = document.getElementById('theme-toggle');

try {
  const savedTheme = localStorage.getItem('amine-portfolio-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.dataset.theme = savedTheme;
  }
} catch (_) {
  // Browser storage may be unavailable.
}

function syncThemeLabel() {
  const isDark = root.dataset.theme !== 'light';

  if (themeButton) {
    themeButton.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  const themeMeta = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeMeta) {
    themeMeta.setAttribute(
      'content',
      isDark ? '#090c0f' : '#f3f5ef'
    );
  }
}

syncThemeLabel();

if (themeButton) {

  themeButton.addEventListener('click', () => {

    root.dataset.theme =
      root.dataset.theme === 'light' ? 'dark' : 'light';

    try {
      localStorage.setItem(
        'amine-portfolio-theme',
        root.dataset.theme
      );
    } catch (_) {
      // Ignore storage errors.
    }

    syncThemeLabel();
  });

}


// ============================================================
// 2. MOBILE NAVIGATION
// ============================================================

const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');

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

if (menuToggle && nav) {

  menuToggle.addEventListener('click', () => {
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  document.addEventListener('click', event => {
    if (
      nav.classList.contains('open') &&
      !nav.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

}


// ============================================================
// 3. ACTIVE NAVIGATION LINK
// ============================================================

const navLinks = [
  ...document.querySelectorAll('.nav-link')
];

const sections = [
  ...document.querySelectorAll('main section[id]')
];

function setActiveNavigation(id) {

  navLinks.forEach(link => {
    const isActive =
      link.getAttribute('href') === `#${id}`;

    link.classList.toggle('active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

}

if ('IntersectionObserver' in window) {

  const activeObserver = new IntersectionObserver(
    entries => {

      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort(
          (a, b) =>
            b.intersectionRatio - a.intersectionRatio
        );

      if (!visible.length) return;

      setActiveNavigation(visible[0].target.id);

    },
    {
      rootMargin: '-18% 0px -42% 0px',
      threshold: [0, 0.1, 0.3, 0.6]
    }
  );

  sections.forEach(section => {
    activeObserver.observe(section);
  });

}


// ============================================================
// 4. OPTIONAL IMAGE LOADING
// ============================================================

document.querySelectorAll(
  '.profile-photo, .project-image'
).forEach(img => {

  function showIfReady() {
    if (img.naturalWidth > 0) {
      img.classList.add('loaded');
    }
  }

  if (img.complete) {
    showIfReady();
  } else {
    img.addEventListener(
      'load',
      showIfReady,
      { once: true }
    );
  }

});


// ============================================================
// 5. AUTOMATIC COPYRIGHT YEAR
// ============================================================

const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// ============================================================
// 6. EDUCATION ACCORDION
// ECE PARIS + ENSA TANGIER
// ============================================================

const educationButtons = document.querySelectorAll(
  '.timeline-toggle'
);

educationButtons.forEach(button => {

  const panelId = button.getAttribute('aria-controls');
  const panel = document.getElementById(panelId);

  if (!panel) return;

  let schoolName = 'Education';

  if (panelId === 'ece-details') {
    schoolName = 'ECE Paris';
  }

  if (panelId === 'ensa-details') {
    schoolName = 'ENSA Tangier';
  }

  function setEducationExpanded(expanded) {

    button.setAttribute(
      'aria-expanded',
      String(expanded)
    );

    button.setAttribute(
      'aria-label',
      expanded
        ? `Close ${schoolName} details`
        : `Open ${schoolName} details`
    );

    panel.hidden = !expanded;

    button.classList.toggle(
      'is-open',
      expanded
    );
  }

  // Initialize in the collapsed state.
  setEducationExpanded(false);

  button.addEventListener('click', () => {

    const expanded =
      button.getAttribute('aria-expanded') === 'true';

    setEducationExpanded(!expanded);

  });

});


// ============================================================
// END OF MAIN JAVASCRIPT
// ============================================================



'use strict';

// ============================================================
// 7. CERTIFICATIONS — INLINE CERTIFICATE PREVIEW
// Cisco Networking Academy
//
// Three-column cards | Inline PDF | Accessible Accordion
// Same interaction principle as Education Timeline
// ============================================================

(() => {

  // ----------------------------------------------------------
  // 1. ELEMENT REFERENCES
  // ----------------------------------------------------------

  const section = document.getElementById(
    'certifications'
  );

  if (!section) return;

  const certificateButtons = [
    ...section.querySelectorAll(
      '.cert-expand[data-cert-src]'
    )
  ];

  const certificatePanels = [
    ...section.querySelectorAll(
      '.cert-inline-panel'
    )
  ];

  let lastTrigger = null;


  // ----------------------------------------------------------
  // 2. RESET / CLOSE CERTIFICATE PANELS
  // ----------------------------------------------------------

  function closeAllCertificates() {

    certificateButtons.forEach(button => {

      button.setAttribute(
        'aria-expanded',
        'false'
      );

      button.classList.remove(
        'is-open'
      );

    });

    certificatePanels.forEach(panel => {

      panel.hidden = true;

      const iframe = panel.querySelector(
        'iframe'
      );

      if (iframe) {
        iframe.removeAttribute('src');
      }

      const originalLink = panel.querySelector(
        '.cert-inline-original'
      );

      if (originalLink) {
        originalLink.removeAttribute('href');
      }

    });

  }


  // ----------------------------------------------------------
  // 3. OPEN CERTIFICATE BELOW ITS ROW
  // ----------------------------------------------------------

  function openCertificate(button) {

    const panelId = button.getAttribute(
      'aria-controls'
    );

    const panel = panelId
      ? document.getElementById(panelId)
      : null;

    if (!panel || !section.contains(panel)) {
      return;
    }

    const pdfPath = button.dataset.certSrc;
    const certificateTitle =
      button.dataset.certTitle || 'Certificate';

    if (!pdfPath) return;

    const wasOpen =
      button.getAttribute('aria-expanded') === 'true';

    // Only one certificate is expanded at a time.
    closeAllCertificates();

    // Clicking an already-open card closes it.
    if (wasOpen) {
      return;
    }

    const title = panel.querySelector(
      '.cert-inline-header h3'
    );

    const iframe = panel.querySelector(
      '.cert-inline-document iframe'
    );

    const originalLink = panel.querySelector(
      '.cert-inline-original'
    );

    if (!iframe || !originalLink) {
      return;
    }

    // Update the certificate title.
    if (title) {
      title.textContent = certificateTitle;
    }

    // Load the original certificate only when requested.
    iframe.title = `Certificate: ${certificateTitle}`;
    iframe.src = pdfPath;

    // Keep an accessible link to the original document.
    originalLink.href = pdfPath;

    // Expand the certificate panel.
    panel.hidden = false;

    button.setAttribute(
      'aria-expanded',
      'true'
    );

    button.classList.add(
      'is-open'
    );

    lastTrigger = button;

    // On small screens, bring the expanded document
    // into view without opening a new page.
    if (window.matchMedia(
      '(max-width: 650px)'
    ).matches) {

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      window.requestAnimationFrame(() => {

        panel.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });

      });

    }

  }


  // ----------------------------------------------------------
  // 4. CARD CLICK HANDLERS
  // ----------------------------------------------------------

  certificateButtons.forEach(button => {

    button.setAttribute(
      'aria-expanded',
      'false'
    );

    button.addEventListener('click', () => {
      openCertificate(button);
    });

  });


  // ----------------------------------------------------------
  // 5. CLOSE BUTTONS
  // ----------------------------------------------------------

  certificatePanels.forEach(panel => {

    const closeButton = panel.querySelector(
      '.cert-inline-close'
    );

    if (!closeButton) return;

    closeButton.addEventListener('click', () => {

      closeAllCertificates();

      if (lastTrigger && lastTrigger.isConnected) {
        lastTrigger.focus();
      }

    });

  });


  // ----------------------------------------------------------
  // 6. ESCAPE KEY SUPPORT
  // ----------------------------------------------------------

  document.addEventListener('keydown', event => {

    if (event.key !== 'Escape') {
      return;
    }

    const hasOpenCertificate = certificatePanels.some(
      panel => !panel.hidden
    );

    if (!hasOpenCertificate) {
      return;
    }

    closeAllCertificates();

    if (lastTrigger && lastTrigger.isConnected) {
      lastTrigger.focus();
    }

  });


  // ----------------------------------------------------------
  // 7. INITIAL STATE
  // ----------------------------------------------------------

  closeAllCertificates();

})();

// ============================================================
// END — INLINE CERTIFICATE PREVIEW
// ============================================================


// ============================================================
// 8. SKILLS — INLINE CAPABILITY PANELS
// Six domains | Interactive panels | Accessible accordion
// ============================================================

(() => {

  const section = document.getElementById('skills');

  if (!section) return;

  const buttons = [
    ...section.querySelectorAll('.toolkit-toggle')
  ];

  const panels = [
    ...section.querySelectorAll('.toolkit-panel')
  ];

  let activeButton = null;


  // ----------------------------------------------------------
  // 1. CLOSE ALL SKILL PANELS
  // ----------------------------------------------------------

  function closePanel(restoreFocus = false) {

    const previous = activeButton;

    buttons.forEach(button => {

      button.setAttribute(
        'aria-expanded',
        'false'
      );

      button.closest('.toolkit-card')
        ?.classList.remove('is-open');

    });

    panels.forEach(panel => {
      panel.hidden = true;
    });

    activeButton = null;

    if (restoreFocus && previous) {
      previous.focus();
    }

  }


  // ----------------------------------------------------------
  // 2. OPEN / TOGGLE SKILL PANEL
  // ----------------------------------------------------------

  buttons.forEach(button => {

    button.addEventListener('click', () => {

      const panelId = button.getAttribute(
        'aria-controls'
      );

      const panel = document.getElementById(
        panelId
      );

      if (!panel || !section.contains(panel)) {
        return;
      }

      const wasOpen =
        button.getAttribute('aria-expanded') === 'true';


      // Close previously expanded panels

      closePanel();


      // Clicking an open card closes it

      if (wasOpen) return;


      // Open the selected panel

      panel.hidden = false;

      button.setAttribute(
        'aria-expanded',
        'true'
      );

      button.closest('.toolkit-card')
        ?.classList.add('is-open');

      activeButton = button;


      // Responsive scrolling

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (window.matchMedia(
        '(max-width: 1100px)'
      ).matches) {

        panel.scrollIntoView({

          behavior: reducedMotion
            ? 'instant'
            : 'smooth',

          block: 'start'

        });

      }

    });

  });


  // ----------------------------------------------------------
  // 3. CLOSE BUTTONS
  // ----------------------------------------------------------

  section.querySelectorAll(
    '.toolkit-close'
  ).forEach(button => {

    button.addEventListener('click', () => {

      closePanel(true);

    });

  });


  // ----------------------------------------------------------
  // 4. ESCAPE KEY SUPPORT
  // ----------------------------------------------------------

  section.addEventListener('keydown', event => {

    if (event.key === 'Escape' && activeButton) {

      closePanel(true);

    }

  });


  // ----------------------------------------------------------
  // 5. INITIAL COLLAPSED STATE
  // ----------------------------------------------------------

  closePanel();

})();


// ============================================================
// END — SKILLS CAPABILITY PANELS
// ============================================================
