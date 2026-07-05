/* ============================================================
   AUTONOVA — main.js  |  All UI interactions & scroll animations
   ============================================================ */

// ── 3D SCENE INTERACTION ──
const sceneWrap = document.querySelector('#scene');
const scene = document.querySelector('#scene-object');
let dragging = false, lastX = 0, lastY = 0, rotX = -38, rotZ = 0;

if (sceneWrap && scene) {
  const setScene = () => scene.style.transform = `rotateX(${rotX}deg) rotateZ(${rotZ}deg)`;
  sceneWrap.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; sceneWrap.setPointerCapture(e.pointerId); sceneWrap.classList.add('dragging'); });
  sceneWrap.addEventListener('pointermove', e => {
    if (!dragging) return;
    rotZ += (e.clientX - lastX) * .12;
    rotX = Math.max(-72, Math.min(-20, rotX - (e.clientY - lastY) * .08));
    lastX = e.clientX; lastY = e.clientY; setScene();
  });
  sceneWrap.addEventListener('pointerup', () => { dragging = false; sceneWrap.classList.remove('dragging'); });
}

// ── NAVBAR SCROLL STATE ──
const nav = document.querySelector('#nav');
if (nav) {
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });
}

// ── CURSOR GLOW ──
const glow = document.querySelector('.cursor-glow');
if (glow) {
  window.addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX - 220}px,${e.clientY - 220}px)`; });
}

// ── MAGNETIC BUTTONS ──
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px,${(e.clientY - r.top - r.height / 2) * .12}px)`; });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

// ── WORKFLOW STEPS ──
document.querySelectorAll('.step').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.step').forEach(b => b.classList.remove('active')); btn.classList.add('active');
  const stage = document.querySelector('.workflow-stage');
  if (stage) stage.dataset.step = btn.dataset.step;
}));

// ── FAQ ACCORDION ──
document.querySelectorAll('details').forEach(detail => detail.addEventListener('toggle', () => {
  if (detail.open) document.querySelectorAll('details').forEach(other => { if (other !== detail) other.open = false; });
}));

// ── MOBILE HAMBURGER MENU ──
const menu = document.querySelector('.menu');
if (menu) {
  menu.addEventListener('click', () => {
    document.body.classList.toggle('menu-open');
    menu.setAttribute('aria-label', document.body.classList.contains('menu-open') ? 'Close menu' : 'Open menu');
  });
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
}

// ═══════════════════════════════════════════════════════════
// 1. SCROLL PROGRESS BAR
// ═══════════════════════════════════════════════════════════
const progressBar = document.getElementById('scroll-progress');
if (progressBar) {
  function updateScrollProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = scrolled + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();
}

// ═══════════════════════════════════════════════════════════
// 2. ACTIVE NAV STATE — IntersectionObserver
// ═══════════════════════════════════════════════════════════
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id], main[id]');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.15, rootMargin: '-80px 0px -40% 0px' });

sections.forEach(section => navObserver.observe(section));

// ═══════════════════════════════════════════════════════════
// 3. HERO STAGGERED LOAD ANIMATION
// ═══════════════════════════════════════════════════════════
window.addEventListener('load', () => {
  document.querySelectorAll('.hero-anim').forEach(el => {
    const delay = parseInt(el.dataset.heroDelay || 0);
    setTimeout(() => el.classList.add('hero-visible'), delay);
  });
  // 3D canvas fade
  const sceneEl = document.getElementById('scene');
  if (sceneEl) {
    setTimeout(() => sceneEl.classList.add('scene-loaded'), 200);
  }

  // Trigger initial section observers
  document.querySelectorAll('section').forEach(sec => {
    if (sec.getBoundingClientRect().top < window.innerHeight) {
      sec.classList.add('is-visible');
    }
  });
});

// ═══════════════════════════════════════════════════════════
// 4. SECTION-LEVEL SCROLL REVEAL (for exact CSS animations)
// ═══════════════════════════════════════════════════════════
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('section').forEach(section => {
  sectionObserver.observe(section);
});

// ═══════════════════════════════════════════════════════════
// 5. DASHBOARD NUMBERS COUNT-UP
// ═══════════════════════════════════════════════════════════
const dashNumbers = document.querySelectorAll('.metrics b[data-count]');
const dashObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target._counted) {
      entry.target._counted = true;
      // Wait for dashboard container reveal (300ms + internal stagger)
      setTimeout(() => {
        const el = entry.target;
        const target = +el.dataset.count;
        const start = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - start) / 1200);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 700);
    }
  });
}, { threshold: 0.15 });
dashNumbers.forEach(el => dashObserver.observe(el));

// ═══════════════════════════════════════════════════════════
// 6. STATISTICS COUNTER ANIMATION (Replays on re-entry)
// ═══════════════════════════════════════════════════════════
const statNumbers = document.querySelectorAll('.stat-number[data-counter]');
const statObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const el = entry.target;
    if (!entry.isIntersecting) {
      // Reset when leaving viewport so it replays on re-enter
      const suffix = el.dataset.suffix || '';
      el.textContent = '0' + suffix;
      el._counting = false;
      return;
    }

    if (el._counting) return;
    el._counting = true;

    const target = parseFloat(el.dataset.counter);
    const isDecimal = el.dataset.decimal === 'true';
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1400;

    const tick = now => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = target * eased;

      if (isDecimal) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.round(current).toLocaleString() + suffix;
      }

      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.5 });

statNumbers.forEach(el => statObserver.observe(el));

// ═══════════════════════════════════════════════════════════
// 7. WORKFLOW SVG LINE DRAW ANIMATION
// ═══════════════════════════════════════════════════════════
const workflowSvg = document.querySelector('.workflow-stage svg');
if (workflowSvg) {
  const paths = workflowSvg.querySelectorAll('path');
  paths.forEach(path => {
    const length = path.getTotalLength ? path.getTotalLength() : 400;
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
  });

  const wfObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        paths.forEach((path, i) => {
          // Diagram scales at 200ms + takes 700ms. 
          // Node cards fade at 900ms.
          // Lines draw after nodes (at 1100ms) over 800ms.
          setTimeout(() => {
            path.style.transition = 'stroke-dashoffset 800ms ease-out';
            path.style.strokeDashoffset = '0';
          }, 1100 + i * 200);
        });
      }
    });
  }, { threshold: 0.15 });
  wfObserver.observe(workflowSvg.closest('section'));
}

// ═══════════════════════════════════════════════════════════
// 8. BOOKING MODAL LOGIC
// ═══════════════════════════════════════════════════════════
const modalOverlay = document.getElementById('booking-modal');
if (modalOverlay) {
  const bookingForm = document.getElementById('booking-form');
  const formSuccess = document.querySelector('.form-success');
  const modalCloseBtns = document.querySelectorAll('.modal-close, .modal-close-btn');

  // Open modal on ALL CTA button clicks
  document.querySelectorAll(
    'a[href="#contact"], .button[href="#contact"], a[href="mailto:hello@autonova.in"]'
  ).forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      modalOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  // Close modal function
  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (bookingForm) {
        bookingForm.style.display = 'grid';
        bookingForm.reset();
      }
      if (formSuccess) formSuccess.style.display = 'none';
    }, 300);
  }

  // Close on X button or overlay click
  modalCloseBtns.forEach(btn => btn.addEventListener('click', closeModal));
  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
  });

  // Handle form submission — Web3Forms API
  if (bookingForm) {
    bookingForm.addEventListener('submit', async e => {
      e.preventDefault();

      const btn = bookingForm.querySelector('button[type="submit"]');
      const originalHTML = btn.innerHTML;

      // Loading state
      btn.innerHTML = '<span style="opacity:0.7">Sending...</span>';
      btn.style.opacity = '0.75';
      btn.style.pointerEvents = 'none';

      // Collect form data
      const formData = new FormData(bookingForm);
      const object = {};
      formData.forEach((value, key) => { object[key] = value; });

      // Add Web3Forms required fields
      object.access_key = 'c47cf147-e431-4862-9ade-f410944545cf';
      object.subject = 'New Strategy Call Request — Autonova';
      object.from_name = 'Autonova Website';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(object)
        });

        const result = await response.json();

        if (result.success) {
          // Show success state
          bookingForm.style.display = 'none';
          if (formSuccess) formSuccess.style.display = 'block';

          // Reset button for next time
          btn.innerHTML = originalHTML;
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';

          // Auto close modal after 5 seconds
          setTimeout(() => {
            if (modalOverlay.classList.contains('active')) closeModal();
          }, 5000);

        } else {
          // Show error on button
          btn.innerHTML = '✕ Failed — Try Again';
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';
          setTimeout(() => { btn.innerHTML = originalHTML; }, 3000);
          console.error('Web3Forms error:', result);
        }

      } catch (error) {
        // Network error
        btn.innerHTML = '✕ Network Error — Try Again';
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        setTimeout(() => { btn.innerHTML = originalHTML; }, 3000);
        console.error('Form submission error:', error);
      }
    });
  }
}
