/**
 * ============================================================================
 * PORTFOLIO SITE — SHARED JAVASCRIPT
 * ============================================================================
 * Core functionality shared across all pages:
 * - Navigation highlighting (active page)
 * - Mobile hamburger menu toggle
 * - Dark mode toggle with localStorage persistence
 * - Scroll-triggered fade-in animations
 */

/**
 * Initialize active navigation link based on current page
 * Uses data-page attribute to match current page URL
 */
function initializeNavigation() {
  const currentPage = getCurrentPageName();
  const navLinks = document.querySelectorAll('.navbar__link');

  navLinks.forEach(link => {
    const linkPage = link.dataset.page;
    if (linkPage === currentPage) {
      link.setAttribute('data-active', 'true');
      link.setAttribute('aria-current', 'page');
    } else {
      link.setAttribute('data-active', 'false');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Simple quote slider with auto-advance and controls
 */
function initializeQuoteSlider() {
  const slider = document.getElementById('quote-slider');
  if (!slider) return;

  const track = slider.querySelector('.quote-track');
  const slides = Array.from(slider.querySelectorAll('.quote-slide'));
  const prevBtn = document.getElementById('quote-prev');
  const nextBtn = document.getElementById('quote-next');
  const dotsContainer = document.getElementById('quote-dots');
  let index = 0;
  const total = slides.length;
  let interval = null;

  // create dot indicators
  const dots = [];
  if (dotsContainer) {
    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quote-dot';
      btn.setAttribute('aria-label', `Show quote ${i + 1}`);
      btn.addEventListener('click', () => { show(i); resetInterval(); });
      dotsContainer.appendChild(btn);
      dots.push(btn);
    });
  }

  function show(i) {
    index = (i + total) % total;
    const x = -index * 100;
    if (track) track.style.transform = `translateX(${x}%)`;
    // update dots
    if (dots.length) {
      dots.forEach((d, idx) => {
        d.classList.toggle('active', idx === index);
        d.setAttribute('aria-current', idx === index ? 'true' : 'false');
      });
    }
  }

  function next() { show(index + 1); }
  function prev() { show(index - 1); }

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetInterval(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetInterval(); });

  slider.addEventListener('mouseenter', pauseInterval);
  slider.addEventListener('focusin', pauseInterval);
  slider.addEventListener('mouseleave', startInterval);
  slider.addEventListener('focusout', startInterval);

  function startInterval() {
    if (interval) return;
    interval = setInterval(next, 6000);
  }

  function pauseInterval() {
    if (interval) { clearInterval(interval); interval = null; }
  }

  function resetInterval() { pauseInterval(); startInterval(); }

  // Initialize
  track.style.transition = 'transform var(--transition-base)';
  show(0);
  startInterval();
}

/**
 * Extract current page name from URL
 * Returns 'index' for homepage, otherwise the filename without extension
 */
function getCurrentPageName() {
  const pathname = window.location.pathname;
  const filename = pathname.split('/').pop();
  
  if (!filename || filename === '') return 'index';
  const pageName = filename.replace('.html', '');
  const educationPages = ['education', 'year1', 'year2', 'year3', 'year4', 'ma'];
  return educationPages.includes(pageName) ? 'education' : pageName;
}

/**
 * Toggle mobile navigation menu visibility
 * Updates ARIA attributes and animates hamburger icon
 */
function initializeMobileNav() {
  const toggle = document.querySelector('.navbar__toggle');
  const nav = document.getElementById('navbar-menu');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('is-open');
    nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when a link is clicked
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('is-open');
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !nav.contains(e.target)) {
      toggle.classList.remove('is-open');
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * Dark mode toggle with localStorage persistence
 * Applies data-theme="dark" attribute to html element
 * Persists preference across sessions
 */
function initializeDarkMode() {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const html = document.documentElement;

  if (!themeToggle) return;

  // Load saved preference or default to light mode
  const savedTheme = localStorage.getItem('theme') || 'light';
  setTheme(savedTheme);

  /**
   * Apply theme and update UI
   * @param {string} theme - 'light' or 'dark'
   */
  function setTheme(theme) {
    if (theme === 'dark') {
      html.setAttribute('data-theme', 'dark');
      themeIcon.textContent = '☀️';
    } else {
      html.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
    }
    localStorage.setItem('theme', theme);
  }

  // Toggle theme on button click
  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  });
}

/**
 * Initialize scroll-triggered fade-in animations
 * Uses IntersectionObserver to trigger fade-in class when element enters viewport
 * Reduces motion preferences are respected
 */
function initializeScrollAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');

  if (!fadeElements.length) return;

  // Check if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    }
  );

  fadeElements.forEach(element => {
    // If user prefers reduced motion, show all elements immediately
    if (prefersReducedMotion) {
      element.classList.add('is-visible');
    } else {
      observer.observe(element);
    }
  });
}

/**
 * Initialize keyboard navigation enhancements
 * Adds keyboard support for interactive elements
 */
function initializeKeyboardNav() {
  document.addEventListener('keydown', (e) => {
    // Close mobile menu on Escape key
    if (e.key === 'Escape') {
      const toggle = document.querySelector('.navbar__toggle');
      const nav = document.getElementById('navbar-menu');
      if (toggle && nav) {
        toggle.classList.remove('is-open');
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
}

/**
 * Main initialization function
 * Runs all setup functions when DOM is ready
 */
function init() {
  initializeNavigation();
  initializeMobileNav();
  initializeDarkMode();
  initializeScrollAnimations();
  initializeKeyboardNav();
  initializeQuoteSlider();
}

// Run initialization when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
