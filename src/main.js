import './style.css';

/* ============================================================
   AUTONOVA — main.js | Salix Framer-Inspired Interactivity
   3D Inclined Scroll · Number Counters · Vertical Tabs · Modals
   ============================================================ */

// ═══════════════════════════════════════════════════════════
// 1. SCROLL PROGRESS BAR & NAVBAR SCROLL STATE
// ═══════════════════════════════════════════════════════════
const progressBar = document.getElementById('scroll-progress');
const navPill = document.getElementById('nav');

function updateScrollState() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  if (progressBar) progressBar.style.width = scrolled + '%';

  if (navPill) {
    navPill.classList.toggle('scrolled', window.scrollY > 30);
  }
}

window.addEventListener('scroll', updateScrollState, { passive: true });
updateScrollState();

// ═══════════════════════════════════════════════════════════
// 2. 3D PERSPECTIVE INCLINED SCROLL ANIMATION (Dashboard Card)
// ═══════════════════════════════════════════════════════════
const dashCard = document.getElementById('dashboard-mockup-card');
const heroWrapper = document.getElementById('hero-dashboard-wrapper');
const chipTopLeft = document.querySelector('.chip-top-left');
const chipTopRight = document.querySelector('.chip-top-right');
const chipBottomLeft = document.querySelector('.chip-bottom-left');

let ticking = false;

function handle3DInclinedScroll() {
  if (!dashCard || !heroWrapper) return;
  if (window.innerWidth <= 1024) {
    dashCard.style.transform = 'none';
    return;
  }

  const rect = heroWrapper.getBoundingClientRect();
  const windowH = window.innerHeight;

  // Calculate progress as the card scrolls up into view
  // 0 when at top of hero, 1 when middle/past hero
  const startOffset = windowH * 0.9;
  const endOffset = windowH * 0.2;
  const current = rect.top;

  let progress = (startOffset - current) / (startOffset - endOffset);
  progress = Math.max(0, Math.min(1, progress));

  // Interpolate: rotateX goes from 20deg down to 0deg
  const rotX = (1 - progress) * 20;
  // Scale goes from 0.92 up to 1.0
  const scale = 0.92 + progress * 0.08;
  // TranslateY goes from 30px down to 0px
  const transY = (1 - progress) * 30;

  dashCard.style.transform = `rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)}) translateY(${transY.toFixed(1)}px)`;

  // Parallax on floating telemetry chips
  if (chipTopLeft) {
    chipTopLeft.style.transform = `translateY(${-progress * 15}px) translateX(${progress * 6}px)`;
  }
  if (chipTopRight) {
    chipTopRight.style.transform = `translateY(${-progress * 20}px) translateX(${-progress * 6}px)`;
  }
  if (chipBottomLeft) {
    chipBottomLeft.style.transform = `translateY(${progress * 10}px)`;
  }

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(handle3DInclinedScroll);
    ticking = true;
  }
}, { passive: true });

window.addEventListener('resize', handle3DInclinedScroll, { passive: true });

handle3DInclinedScroll();

// ═══════════════════════════════════════════════════════════
// 3. REAL NUMBERS COUNT-UP ANIMATION (IntersectionObserver)
// ═══════════════════════════════════════════════════════════
const statCounters = document.querySelectorAll('.stat-counter');

function formatNumber(val, format, decimals) {
  if (decimals !== undefined && decimals > 0) {
    return val.toFixed(decimals);
  }
  if (format === 'inr') {
    return Math.round(val).toLocaleString('en-IN');
  }
  return Math.round(val).toLocaleString('en-US');
}

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target._counted) {
      entry.target._counted = true;
      const el = entry.target;
      const targetVal = parseFloat(el.dataset.target);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
      const format = el.dataset.format || '';

      const duration = 1600;
      const startTime = performance.now();

      function tick(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(1, elapsed / duration);
        // Ease out expo
        const eased = 1 - Math.pow(1 - progress, 4);
        const currentVal = targetVal * eased;

        el.textContent = `${prefix}${formatNumber(currentVal, format, decimals)}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${prefix}${formatNumber(targetVal, format, decimals)}${suffix}`;
        }
      }

      requestAnimationFrame(tick);
    }
  });
}, { threshold: 0.2 });

statCounters.forEach(counter => counterObserver.observe(counter));

// ═══════════════════════════════════════════════════════════
// 4. ACTIVE NAV HIGHLIGHT (IntersectionObserver)
// ═══════════════════════════════════════════════════════════
const navLinks = document.querySelectorAll('.nav-menu a');
const sections = document.querySelectorAll('section[id]');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.2, rootMargin: '-60px 0px -40% 0px' });

sections.forEach(sec => navObserver.observe(sec));

// ═══════════════════════════════════════════════════════════
// 5. SALIX CLEAN TAB EXPLORER (Screenshot 2 Interaction)
// ═══════════════════════════════════════════════════════════
const salixTabItems = document.querySelectorAll('.salix-tab-item');
const dealSection = document.querySelector('.salix-deal-tracking-section');
const autoCard = document.querySelector('.salix-saas-card');

salixTabItems.forEach(btn => {
  btn.addEventListener('click', () => {
    salixTabItems.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const tool = btn.dataset.tool;
    if (tool === 'tracking' && dealSection) {
      dealSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (tool === 'automation' && autoCard) {
      autoCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
});

// ═══════════════════════════════════════════════════════════
// 6. PRICING MONTHLY / ANNUAL TOGGLE (Save 20%)
// ═══════════════════════════════════════════════════════════
const pricingToggle = document.getElementById('pricing-toggle');
const btnMonthly = document.getElementById('btn-monthly');
const btnAnnual = document.getElementById('btn-annual');
const priceValues = document.querySelectorAll('.price-val');

let isAnnual = false;

function setPricingMode(annual) {
  isAnnual = annual;
  if (pricingToggle) pricingToggle.classList.toggle('active', isAnnual);
  if (btnMonthly) btnMonthly.classList.toggle('active', !isAnnual);
  if (btnAnnual) btnAnnual.classList.toggle('active', isAnnual);

  priceValues.forEach(el => {
    const newVal = isAnnual ? el.dataset.annual : el.dataset.monthly;
    el.textContent = newVal;
  });
}

if (pricingToggle) {
  pricingToggle.addEventListener('click', () => setPricingMode(!isAnnual));
}
if (btnMonthly) {
  btnMonthly.addEventListener('click', () => setPricingMode(false));
}
if (btnAnnual) {
  btnAnnual.addEventListener('click', () => setPricingMode(true));
}

// ═══════════════════════════════════════════════════════════
// 7. DASHBOARD TIMEFRAME SELECTOR & SIDEBAR TOGGLE
// ═══════════════════════════════════════════════════════════
const timeframeBtns = document.querySelectorAll('.timeframe-selector button');
timeframeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    timeframeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

const dashMenuItems = document.querySelectorAll('.dash-menu-item');
dashMenuItems.forEach(item => {
  item.addEventListener('click', () => {
    dashMenuItems.forEach(m => m.classList.remove('active'));
    item.classList.add('active');
  });
});

// ═══════════════════════════════════════════════════════════
// 8. MAGNETIC BUTTONS (Salix Smooth Cursor Attraction)
// ═══════════════════════════════════════════════════════════
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.14;
    const y = (e.clientY - r.top - r.height / 2) * 0.14;
    el.style.transform = `translate(${x}px, ${y}px)`;
  });

  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
});

// ═══════════════════════════════════════════════════════════
// 9. SCROLL REVEAL (IntersectionObserver)
// ═══════════════════════════════════════════════════════════
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ═══════════════════════════════════════════════════════════
// 10. SILKY SMOOTH FAQ ACCORDION (Single-Open + Smooth Height)
// ═══════════════════════════════════════════════════════════
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach(item => {
  const btn = item.querySelector('.faq-question-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other FAQ items smoothly
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('active');
          const otherBtn = other.querySelector('.faq-question-btn');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }
});

// ═══════════════════════════════════════════════════════════
// 10b. GLOBAL SMOOTH SCROLL FOR NAVBAR & INTERNAL ANCHORS
// ═══════════════════════════════════════════════════════════
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (!targetId || targetId === '#' || targetId.startsWith('#booking-modal')) return;
    const targetEl = document.querySelector(targetId);
    if (targetEl) {
      e.preventDefault();
      const navOffset = 90;
      const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - navOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// ═══════════════════════════════════════════════════════════
// 11. MOBILE MENU TOGGLE
// ═══════════════════════════════════════════════════════════
const mobileToggle = document.querySelector('.mobile-toggle');
if (mobileToggle) {
  mobileToggle.addEventListener('click', () => {
    document.body.classList.toggle('menu-open');
  });

  document.querySelectorAll('.nav-menu a').forEach(a => {
    a.addEventListener('click', () => document.body.classList.remove('menu-open'));
  });
}

// ═══════════════════════════════════════════════════════════
// 12. STRATEGY CALL MODAL (Web3Forms Submission)
// ═══════════════════════════════════════════════════════════
const modalOverlay = document.getElementById('booking-modal');
if (modalOverlay) {
  const bookingForm = document.getElementById('booking-form');
  const modalSuccess = document.querySelector('.modal-success-state');
  const closeBtns = document.querySelectorAll('.modal-close-btn, .modal-close-action');

  const openModal = e => {
    if (e) e.preventDefault();
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('a[href="#booking-modal"]').forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', async e => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Submitting Blueprint...</span>';

      const formData = new FormData(bookingForm);

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          bookingForm.style.display = 'none';
          if (modalSuccess) modalSuccess.style.display = 'block';
        } else {
          alert('Submission error. Please connect with us directly on WhatsApp.');
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      } catch (err) {
        alert('Network error. Please connect with us directly on WhatsApp.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }
}
