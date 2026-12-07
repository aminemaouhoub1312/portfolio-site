'use strict';

// ============================================================
// AMINE MAOUHOUB — PREMIUM PORTFOLIO
// MAIN JAVASCRIPT — VERSION 2026
//
// 01. Light / Dark Theme
// 02. Mobile Navigation
// 03. Active Navigation
// 04. Image Loading
// 05. Automatic Copyright Year
// 06. Education Accordion
// 07. Certifications — PDF Preview
// 08. Skills — Capability Panels
// 09. Experience — Independent Panels
// 10. Contact — Direct Links & Form
// ============================================================


// ============================================================
// 01. LIGHT / DARK THEME
// ============================================================

const root = document.documentElement;
const themeButton = document.getElementById('theme-toggle');

try {

  const savedTheme = localStorage.getItem(
    'amine-portfolio-theme'
  );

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
      isDark
        ? 'Switch to light mode'
        : 'Switch to dark mode'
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
      root.dataset.theme === 'light'
        ? 'dark'
        : 'light';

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
// 02. MOBILE NAVIGATION
// ============================================================

const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');


function setMenuOpen(open) {

  if (!nav || !menuToggle) return;

  nav.classList.toggle(
    'open',
    open
  );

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


if (menuToggle && nav) {

  menuToggle.addEventListener('click', () => {

    setMenuOpen(
      !nav.classList.contains('open')
    );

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
// 03. ACTIVE NAVIGATION LINK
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

    link.classList.toggle(
      'active',
      isActive
    );

    if (isActive) {

      link.setAttribute(
        'aria-current',
        'location'
      );

    } else {

      link.removeAttribute(
        'aria-current'
      );

    }

  });

}


if ('IntersectionObserver' in window) {

  const activeObserver = new IntersectionObserver(

    entries => {

      const visible = entries

        .filter(
          entry => entry.isIntersecting
        )

        .sort(
          (a, b) =>
            b.intersectionRatio -
            a.intersectionRatio
        );

      if (!visible.length) return;

      setActiveNavigation(
        visible[0].target.id
      );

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
// 04. IMAGE LOADING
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
// 05. AUTOMATIC COPYRIGHT YEAR
// ============================================================

const yearElement = document.getElementById('year');


if (yearElement) {

  yearElement.textContent =
    new Date().getFullYear();

}


// ============================================================
// SHARED UTILITY — RESPONSIVE PANEL SCROLLING
// ============================================================

function scrollPanelOnMobile(
  panel,
  maxWidth,
  block = 'nearest'
) {

  if (!panel) return;


  const isMobile = window.matchMedia(
    `(max-width: ${maxWidth}px)`
  ).matches;


  if (!isMobile) return;


  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;


  window.requestAnimationFrame(() => {

    if (panel.hidden) return;

    panel.scrollIntoView({

      behavior: reducedMotion
        ? 'instant'
        : 'smooth',

      block: block

    });

  });

}


// ============================================================
// 06. EDUCATION ACCORDION
// ECE PARIS + ENSA TANGIER
// Independent education panels
// ============================================================

(() => {

  const section = document.getElementById('education');

  if (!section) return;


  const educationButtons = section.querySelectorAll(
    '.timeline-toggle'
  );


  educationButtons.forEach(button => {

    const panelId = button.getAttribute(
      'aria-controls'
    );

    const panel = document.getElementById(
      panelId
    );


    if (!panel || !section.contains(panel)) {
      return;
    }


    let schoolName = 'Education';


    if (panelId === 'ece-details') {

      schoolName = 'ECE Paris';

    }


    if (panelId === 'ensa-details') {

      schoolName = 'ENSA Tangier';

    }


    // --------------------------------------------------------
    // EXPAND / COLLAPSE EDUCATION
    // --------------------------------------------------------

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


    // Initial collapsed state

    setEducationExpanded(false);


    // Toggle education panel

    button.addEventListener('click', () => {

      const expanded =
        button.getAttribute(
          'aria-expanded'
        ) === 'true';

      setEducationExpanded(!expanded);

    });

  });

})();


// ============================================================
// 07. CERTIFICATIONS — INLINE PDF PREVIEW
// Cisco Networking Academy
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
  // 2. CLOSE ALL CERTIFICATE PANELS
  // ----------------------------------------------------------

  function closeAllCertificates(
    restoreFocus = false
  ) {

    const previous = lastTrigger;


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


    lastTrigger = null;


    if (restoreFocus && previous?.isConnected) {

      previous.focus();

    }

  }


  // ----------------------------------------------------------
  // 3. OPEN CERTIFICATE
  // ----------------------------------------------------------

  function openCertificate(button) {

    const panelId = button.getAttribute(
      'aria-controls'
    );

    const panel = document.getElementById(
      panelId
    );


    if (
      !panel ||
      !section.contains(panel) ||
      !button.dataset.certSrc
    ) {

      return;

    }


    const iframe = panel.querySelector(
      '.cert-inline-document iframe'
    );

    const originalLink = panel.querySelector(
      '.cert-inline-original'
    );


    if (!iframe || !originalLink) return;


    const wasOpen =
      button.getAttribute(
        'aria-expanded'
      ) === 'true';


    // Only one certificate can remain open

    closeAllCertificates();


    if (wasOpen) return;


    const pdfPath = button.dataset.certSrc;

    const certificateTitle =
      button.dataset.certTitle ||
      'Certificate';


    const title = panel.querySelector(
      '.cert-inline-header h3'
    );


    if (title) {

      title.textContent = certificateTitle;

    }


    // Load the PDF

    iframe.title =
      `Certificate: ${certificateTitle}`;

    iframe.src = pdfPath;

    originalLink.href = pdfPath;


    // Display certificate panel

    panel.hidden = false;


    button.setAttribute(
      'aria-expanded',
      'true'
    );

    button.classList.add(
      'is-open'
    );


    lastTrigger = button;


    // Responsive scrolling

    scrollPanelOnMobile(
      panel,
      650,
      'start'
    );

  }


  // ----------------------------------------------------------
  // 4. CERTIFICATE BUTTONS
  // ----------------------------------------------------------

  certificateButtons.forEach(button => {

    button.addEventListener('click', () => {

      openCertificate(button);

    });

  });


  // ----------------------------------------------------------
  // 5. CLOSE CERTIFICATE BUTTONS
  // ----------------------------------------------------------

  certificatePanels.forEach(panel => {

    const closeButton = panel.querySelector(
      '.cert-inline-close'
    );

    if (!closeButton) return;


    closeButton.addEventListener('click', () => {

      closeAllCertificates(true);

    });

  });


  // ----------------------------------------------------------
  // 6. ESCAPE KEY SUPPORT
  // ----------------------------------------------------------

  section.addEventListener('keydown', event => {

    if (event.key !== 'Escape') return;


    const hasOpenCertificate =
      certificatePanels.some(
        panel => !panel.hidden
      );


    if (hasOpenCertificate) {

      closeAllCertificates(true);

    }

  });


  // ----------------------------------------------------------
  // 7. INITIAL COLLAPSED STATE
  // ----------------------------------------------------------

  closeAllCertificates();

})();


// ============================================================
// 08. SKILLS — INLINE CAPABILITY PANELS
//
// 01. AI Engineering
// 02. AI for Cybersecurity
// 03. AI Security Engineering
// 04. Cyber & AI Governance
// 05. Cybersecurity Engineering
// 06. Cloud Security & DevSecOps
//
// One skill panel open at a time
// ============================================================

(() => {

  const section = document.getElementById(
    'skills'
  );

  if (!section) return;


  const buttons = [

    ...section.querySelectorAll(
      '.toolkit-toggle'
    )

  ];


  const panels = [

    ...section.querySelectorAll(
      '.toolkit-panel'
    )

  ];


  let activeButton = null;


  // ----------------------------------------------------------
  // 1. CLOSE ALL SKILL PANELS
  // ----------------------------------------------------------

  function closePanel(
    restoreFocus = false
  ) {

    const previous = activeButton;


    buttons.forEach(button => {

      button.setAttribute(
        'aria-expanded',
        'false'
      );

      button.closest('.toolkit-card')
        ?.classList.remove('is-open');

      button.classList.remove('is-open');

    });


    panels.forEach(panel => {

      panel.hidden = true;

    });


    activeButton = null;


    if (
      restoreFocus &&
      previous?.isConnected
    ) {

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


      if (
        !panel ||
        !section.contains(panel)
      ) {

        return;

      }


      const wasOpen =
        button.getAttribute(
          'aria-expanded'
        ) === 'true';


      // Close previously expanded skills

      closePanel();


      // Clicking an already-open card closes it

      if (wasOpen) return;


      // Open selected skill panel

      panel.hidden = false;


      button.setAttribute(
        'aria-expanded',
        'true'
      );


      button.closest('.toolkit-card')
        ?.classList.add('is-open');

      button.classList.add('is-open');


      activeButton = button;


      // Responsive scrolling

      scrollPanelOnMobile(
        panel,
        1100,
        'start'
      );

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

    if (
      event.key === 'Escape' &&
      activeButton
    ) {

      closePanel(true);

    }

  });


  // ----------------------------------------------------------
  // 5. INITIAL COLLAPSED STATE
  // ----------------------------------------------------------

  closePanel();

})();


// ============================================================
// 09. EXPERIENCE — INDEPENDENT EXPERIENCE PANELS
//
// EXP_001 — N+ONE Datacenters / oneCloud
// EXP_002 — OCP Group
//
// Independent expansion
// Multiple panels can remain open simultaneously
// Each panel is displayed below its own experience card
// ============================================================

(() => {

  const section = document.getElementById(
    'experience'
  );

  if (!section) return;


  // ----------------------------------------------------------
  // 1. EXPERIENCE COLUMNS
  // ----------------------------------------------------------

  const columns = section.querySelectorAll(
    '.exp-column'
  );


  // ----------------------------------------------------------
  // 2. INITIALIZE EACH EXPERIENCE INDEPENDENTLY
  // ----------------------------------------------------------

  columns.forEach(column => {

    const card = column.querySelector(
      '.exp-card'
    );

    const toggle = column.querySelector(
      '.exp-toggle'
    );


    if (!card || !toggle) return;


    const panelId = toggle.getAttribute(
      'aria-controls'
    );

    const panel = document.getElementById(
      panelId
    );


    if (
      !panel ||
      !column.contains(panel)
    ) {

      return;

    }


    const company =
      card.querySelector('.exp-company')
        ?.textContent.trim()
      || 'experience';


    const closeButtons = panel.querySelectorAll(
      '.exp-close, .exp-collapse'
    );


    // --------------------------------------------------------
    // 3. EXPAND / COLLAPSE FUNCTION
    // --------------------------------------------------------

    function setExpanded(

      expanded,
      restoreFocus = false

    ) {


      // Update ARIA state

      toggle.setAttribute(
        'aria-expanded',
        String(expanded)
      );


      // Show or hide the current panel only

      panel.hidden = !expanded;


      // Active card styling

      card.classList.toggle(
        'is-open',
        expanded
      );


      // Active column styling

      column.classList.toggle(
        'is-expanded',
        expanded
      );


      // Active arrow styling

      toggle.classList.toggle(
        'is-open',
        expanded
      );


      // Accessible button label

      toggle.setAttribute(

        'aria-label',

        expanded
          ? `Close ${company} experience details`
          : `View ${company} experience details`

      );


      // Restore focus when closing

      if (
        !expanded &&
        restoreFocus
      ) {

        toggle.focus();

      }

    }


    // --------------------------------------------------------
    // 4. ARROW CLICK
    // --------------------------------------------------------

    toggle.addEventListener('click', () => {

      const isExpanded =
        toggle.getAttribute(
          'aria-expanded'
        ) === 'true';


      // Toggle only this experience

      setExpanded(!isExpanded);


      // Responsive scrolling when opening

      if (!isExpanded) {

        scrollPanelOnMobile(
          panel,
          768,
          'nearest'
        );

      }

    });


    // --------------------------------------------------------
    // 5. CLOSE BUTTONS
    // --------------------------------------------------------

    closeButtons.forEach(button => {

      button.addEventListener('click', () => {

        setExpanded(
          false,
          true
        );

      });

    });


    // --------------------------------------------------------
    // 6. ESCAPE KEY SUPPORT
    // --------------------------------------------------------

    column.addEventListener('keydown', event => {

      if (
        event.key === 'Escape' &&
        !panel.hidden
      ) {

        setExpanded(
          false,
          true
        );

      }

    });


    // --------------------------------------------------------
    // 7. INITIAL COLLAPSED STATE
    // --------------------------------------------------------

    setExpanded(false);

  });

})();



// ============================================================
// 10. CONTACT — MAKE WEBHOOK INTEGRATION
// ============================================================
(() => {
  const config = {
    // Public contact details; update only after verifying the number.
    phone: '', // French mobile: +33 followed by 9 digits (6 or 7 first).

    // Temporary direct integration. The URL is visible to every visitor.
    // Set enableDirectForm to false before publishing if not protected.
    enableDirectForm: true,
    formEndpoint: 'https://hook.eu1.make.com/rcjtrati7rtmf398rrmk7mfdcqe8n69c'
  };

  const section = document.getElementById('contact');
  if (!section) return;

  const phone = config.phone.trim().replace(/^00/, '+').replace(/[\s().-]/g, '');
  if (/^\+33[67]\d{8}$/.test(phone)) {
    const phoneLink = section.querySelector('#contact-phone');
    const whatsappLink = section.querySelector('#contact-whatsapp');
    if (phoneLink) {
      phoneLink.href = 'tel:' + phone;
      phoneLink.querySelector('[data-contact-value]').textContent = config.phone;
      phoneLink.hidden = false;
      phoneLink.removeAttribute('aria-disabled');
    }
    if (whatsappLink) {
      whatsappLink.href = 'https://wa.me/' + phone.slice(1);
      whatsappLink.target = '_blank';
      whatsappLink.rel = 'noopener noreferrer';
      whatsappLink.hidden = false;
      whatsappLink.removeAttribute('aria-disabled');
    }
  }

  const form = section.querySelector('#contact-form');
  const fields = section.querySelector('#contact-fields');
  const status = section.querySelector('#contact-status');
  const button = form?.querySelector('button[type="submit"]');
  const buttonText = button?.querySelector('[data-submit-text]');
  if (!form || !fields || !status || !button || !buttonText) return;

  const endpoint = config.formEndpoint.trim();
  const configured = config.enableDirectForm && /^https:\/\/hook(?:\.[a-z0-9-]+)?\.make\.com\/[a-zA-Z0-9_-]+$/.test(endpoint);
  const subjects = new Set([
    'Career Opportunity', 'Professional Collaboration', 'Technical Discussion',
    'Project Feedback', 'Portfolio Feedback', 'Other Inquiry'
  ]);
  let sending = false;
  let lastSuccess = 0;

  function announce(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!configured || sending || !form.reportValidity()) return;

    const data = new FormData(form);
    const payload = Object.fromEntries(['name', 'email', 'subject', 'message'].map(
      key => [key, String(data.get(key) || '').trim()]
    ));

    // Basic browser checks only; these do not secure a public webhook.
    if (String(data.get('_gotcha') || '').trim()) {
      announce('Unable to submit. Please contact me by email.', 'error');
      return;
    }
    if (!payload.name || payload.name.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.email.length > 254 ||
        !subjects.has(payload.subject) || !payload.message || payload.message.length > 3000) {
      announce('Please check all fields and try again.', 'error');
      return;
    }
    if (Date.now() - lastSuccess < 30000) {
      announce('Please wait 30 seconds before sending another message.', 'error');
      return;
    }

    sending = true;
    fields.disabled = true;
    buttonText.textContent = 'SENDING...';
    form.setAttribute('aria-busy', 'true');
    announce('Sending your message...');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      // Make supports URL-encoded POST fields. Avoid a JSON preflight request.
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(payload),
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal
      });
      const result = await response.json().catch(() => null);
      // A generic HTTP 200 / Accepted alone is not delivery confirmation.
      if (response.ok && result?.success === true) {
        form.reset();
        lastSuccess = Date.now();
        announce('Thank you! Your message has been received.', 'success');
      } else if (response.status === 429) {
        announce('Message limit reached. Please try again later or contact me by email.', 'error');
      } else {
        announce('Delivery could not be confirmed. Please contact me by email to avoid sending duplicates.', 'error');
      }
    } catch (_) {
      announce('Delivery could not be confirmed. Please contact me by email to avoid sending duplicates.', 'error');
    } finally {
      clearTimeout(timeout);
      sending = false;
      fields.disabled = false;
      buttonText.textContent = 'SEND MESSAGE';
      form.removeAttribute('aria-busy');
    }
  });

  if (configured) {
    fields.disabled = false;
    announce('');
  } else {
    announce('The online form is temporarily unavailable. Please contact me by email or LinkedIn.');
  }
})();

// ============================================================
// END — AMINE MAOUHOUB PREMIUM PORTFOLIO
// ============================================================
