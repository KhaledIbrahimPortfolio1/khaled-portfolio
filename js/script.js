/**
 * Khaled Ibrahim Shehata — Media Buyer Portfolio
 * Vanilla JavaScript for theme switching, mobile navigation, scroll reveal,
 * active section tracking, metric animations, case study modal, and form handling.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     1. THEME TOGGLE (Dark Mode Default, Optional Light Mode)
     ======================================================================== */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const THEME_STORAGE_KEY = 'khaled-portfolio-theme';

  function applyTheme(theme) {
    const resolvedTheme = theme === 'light' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', resolvedTheme);

    if (themeToggleBtn) {
      const isLight = resolvedTheme === 'light';
      themeToggleBtn.setAttribute('aria-pressed', String(isLight));
      themeToggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }
  }

  function initTheme() {
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {
      savedTheme = null;
    }
    applyTheme(savedTheme || 'dark');

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(nextTheme);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (_) {
          // Ignore storage errors in restricted environments
        }
      });
    }
  }

  /* ========================================================================
     2. MOBILE NAVIGATION DRAWER
     ======================================================================== */
  const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function setMobileMenu(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.hidden = !isOpen;
  }

  function initMobileNav() {
    if (!mobileMenuBtn || !mobileDrawer) return;

    mobileMenuBtn.addEventListener('click', () => {
      const currentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!currentlyOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        setMobileMenu(false);
        mobileMenuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && !mobileDrawer.hidden) {
        setMobileMenu(false);
      }
    });
  }

  /* ========================================================================
     3. ACTIVE NAVIGATION LINK ON SCROLL
     ======================================================================== */
  function initActiveNav() {
    const navLinks = document.querySelectorAll('.primary-nav .nav-link');
    const sections = document.querySelectorAll('main section[id]');
    if (!navLinks.length || !sections.length || !('IntersectionObserver' in window)) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          // Map featured-results under Projects or keep clean match
          const targetHref = id === 'featured-results' ? '#projects' : `#${id}`;

          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === targetHref;
            link.classList.toggle('active', matches);
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ========================================================================
     4. SCROLL REVEAL ANIMATIONS
     ======================================================================== */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -48px 0px',
        threshold: 0.08
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     5. FEATURED CAMPAIGN RESULTS COUNT-UP (Verified Figures Only)
     ======================================================================== */
  function animateMetricValue(el) {
    const target = parseFloat(el.dataset.countTarget);
    if (Number.isNaN(target)) return;

    const prefix = el.dataset.countPrefix || '';
    const decimals = parseInt(el.dataset.countDecimals || '0', 10);
    const duration = 950;
    const startTime = performance.now();

    function formatValue(val) {
      if (decimals > 0) {
        return `${prefix}${val.toFixed(decimals)}`;
      }
      return `${prefix}${Math.round(val).toLocaleString('en-US')}`;
    }

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatValue(target * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatValue(target);
      }
    }

    requestAnimationFrame(step);
  }

  function initMetricAnimations() {
    const resultsSection = document.getElementById('featured-results');
    const metricEls = document.querySelectorAll('[data-count-target]');
    if (!resultsSection || !metricEls.length) return;

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      return;
    }

    const metricObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            metricEls.forEach(animateMetricValue);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    metricObserver.observe(resultsSection);
  }

  /* ========================================================================
     6. CASE STUDY PREVIEW MODAL (Projects 1-4)
     ======================================================================== */
  function initCaseStudyModal() {
    const modal = document.getElementById('case-study-modal');
    const modalClose = document.getElementById('modal-close');
    const modalDismiss = document.getElementById('modal-dismiss');
    const modalContactCta = document.getElementById('modal-contact-cta');
    const modalIndustry = document.getElementById('modal-industry');
    const modalTitle = document.getElementById('modal-title');
    const modalFocus = document.getElementById('modal-focus');
    const caseStudyTriggers = document.querySelectorAll('[data-case-study]');

    if (!modal || !caseStudyTriggers.length) return;

    let lastFocusedElement = null;

    function openModal(trigger) {
      lastFocusedElement = trigger;
      if (modalIndustry) modalIndustry.textContent = trigger.dataset.industry || '';
      if (modalTitle) modalTitle.textContent = trigger.dataset.title || '';
      if (modalFocus) modalFocus.textContent = trigger.dataset.focus || '';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (modalClose) modalClose.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }

    caseStudyTriggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        const href = trigger.getAttribute('href') || '';
        // Only intercept placeholder anchor links; external URLs added later work normally
        if (href.startsWith('#case-study-')) {
          event.preventDefault();
          openModal(trigger);
        }
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalDismiss) modalDismiss.addEventListener('click', closeModal);
    if (modalContactCta) modalContactCta.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     7. CONTACT FORM (Front-End Validation & Integration Notice)
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (!form || !feedback) return;

    function showFeedback(type, message) {
      feedback.className = `form-feedback ${type}`;
      feedback.textContent = message;
      feedback.hidden = false;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = form.querySelector('#contact-name').value.trim();
      const email = form.querySelector('#contact-email').value.trim();
      const message = form.querySelector('#contact-message').value.trim();

      if (!name || !email || !message) {
        showFeedback('error', 'Please complete your name, email address, and message.');
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        showFeedback('error', 'Please enter a valid email address.');
        return;
      }

      showFeedback(
        'info',
        `Thank you, ${name}. Your inquiry passed front-end validation, but this static form is not yet connected to a backend or form service. Please connect a form endpoint or reach out via the editable direct contact details.`
      );
    });
  }

  /* ========================================================================
     8. EDITABLE PLACEHOLDER LINK HELPER & FOOTER YEAR
     ======================================================================== */
  function initPlaceholderLinks() {
    const socialPlaceholders = document.querySelectorAll('[data-placeholder-social]');
    const feedback = document.getElementById('form-feedback');

    socialPlaceholders.forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#') && href.endsWith('-url')) {
          event.preventDefault();
          const platform = link.dataset.placeholderSocial;
          if (feedback) {
            feedback.className = 'form-feedback info';
            feedback.textContent = `${platform} link placeholder: update the href attribute in index.html with your actual ${platform} profile URL.`;
            feedback.hidden = false;
            feedback.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
          }
        }
      });
    });

    const phonePlaceholder = document.querySelector('[data-placeholder-contact="phone"]');
    if (phonePlaceholder) {
      phonePlaceholder.addEventListener('click', (event) => {
        if (phonePlaceholder.getAttribute('href') === '#contact') {
          event.preventDefault();
          if (feedback) {
            feedback.className = 'form-feedback info';
            feedback.textContent =
              'Phone/WhatsApp placeholder: update the href (e.g., tel:+20... or https://wa.me/...) and display number in index.html.';
            feedback.hidden = false;
          }
        }
      });
    }
  }

  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     INITIALIZE ALL MODULES
     ======================================================================== */
  initTheme();
  initMobileNav();
  initActiveNav();
  initScrollReveal();
  initMetricAnimations();
  initCaseStudyModal();
  initContactForm();
  initPlaceholderLinks();
  initFooterYear();
})();
