/* ═══════════════════════════════════════════════════
   NEO Pilates Reformer Studio — script.js
═══════════════════════════════════════════════════ */

'use strict';

/* ── Header scroll effect ───────────────────────── */
(function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const update = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Mobile nav toggle ──────────────────────────── */
(function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on nav link click
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)) {
      nav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
})();

/* ── Scroll reveal (Intersection Observer) ─────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings within the same parent
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.08}s`;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ── Active nav link on scroll ──────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'nav-link--active',
            link.getAttribute('href') === `#${entry.target.id}`
          );
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => io.observe(s));
})();

/* ── Subscription price updater ────────────────── */
(function initPricingSelects() {
  const configs = [
    { selectId: 'sub1-duration', prices: { '6': '136', '12': '132' } },
    { selectId: 'sub2-duration', prices: { '6': '256', '12': '240' } },
    { selectId: 'sub3-duration', prices: { '6': '378', '12': '360' } },
  ];

  configs.forEach(({ selectId, prices }) => {
    const select = document.getElementById(selectId);
    if (!select) return;

    const card = select.closest('.pricing-card');
    const amountEl = card && card.querySelector('.price-amount');
    if (!amountEl) return;

    select.addEventListener('change', () => {
      const newPrice = prices[select.value];
      if (newPrice) {
        amountEl.textContent = newPrice;
        amountEl.style.transition = 'opacity 0.2s';
        amountEl.style.opacity = '0';
        setTimeout(() => { amountEl.style.opacity = '1'; }, 20);
      }
    });
  });
})();

/* ── Pack price updater ─────────────────────────── */
(function initPackSelect() {
  const select = document.getElementById('pack-select');
  const priceEl = document.getElementById('pack-price');
  const perSessionEl = document.getElementById('pack-per-session');
  if (!select || !priceEl) return;

  const update = () => {
    const opt = select.options[select.selectedIndex];
    const price = parseInt(opt.value, 10);
    const sessions = parseInt(opt.dataset.sessions, 10);

    priceEl.textContent = price;
    if (perSessionEl && sessions) {
      perSessionEl.textContent = Math.round(price / sessions);
    }
  };

  select.addEventListener('change', update);
  update();
})();

/* ── Quantity control (séance à l'unité) ────────── */
(function initQtyControl() {
  const minusBtn  = document.getElementById('qty-minus');
  const plusBtn   = document.getElementById('qty-plus');
  const qtyEl     = document.getElementById('qty-value');
  const totalEl   = document.getElementById('unit-total');
  const UNIT_PRICE = 45;
  let qty = 1;

  if (!minusBtn || !plusBtn || !qtyEl) return;

  const render = () => {
    qtyEl.textContent = qty;
    if (totalEl) totalEl.textContent = qty * UNIT_PRICE;
    minusBtn.disabled = qty <= 1;
  };

  plusBtn.addEventListener('click', () => { qty++; render(); });
  minusBtn.addEventListener('click', () => { if (qty > 1) { qty--; render(); } });

  render();
})();

/* ── Contact form — Formspree ───────────────────── */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = {
    prenom:  { el: form.querySelector('#prenom'),  errEl: form.querySelector('#prenom-error'),  msg: 'Prénom requis' },
    nom:     { el: form.querySelector('#nom'),     errEl: form.querySelector('#nom-error'),     msg: 'Nom requis' },
    email:   { el: form.querySelector('#email'),   errEl: form.querySelector('#email-error'),   msg: 'Email valide requis' },
    message: { el: form.querySelector('#message'), errEl: form.querySelector('#message-error'), msg: 'Message requis' },
  };

  const submitBtn  = form.querySelector('[type="submit"]');
  const successMsg = document.getElementById('form-success');

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const validate = (key) => {
    const { el, errEl, msg } = fields[key];
    if (!el) return true;
    const val = el.value.trim();
    let err = '';
    if (!val) {
      err = msg;
    } else if (key === 'email' && !validateEmail(val)) {
      err = 'Adresse email invalide';
    }
    if (errEl) errEl.textContent = err;
    el.classList.toggle('error', !!err);
    return !err;
  };

  // Live validation on blur / input
  Object.keys(fields).forEach(key => {
    const { el } = fields[key];
    if (!el) return;
    el.addEventListener('blur', () => validate(key));
    el.addEventListener('input', () => { if (el.classList.contains('error')) validate(key); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!Object.keys(fields).map(validate).every(Boolean)) return;

    // Button loading state
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      });

      if (res.ok) {
        form.reset();
        if (successMsg) {
          successMsg.hidden = false;
          successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else {
        const data = await res.json().catch(() => ({}));
        const msg = data.errors?.map(e => e.message).join(', ') ||
                    'Une erreur est survenue. Veuillez réessayer.';
        showFormError(msg);
      }
    } catch {
      showFormError('Impossible d\'envoyer le message. Vérifiez votre connexion.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  function showFormError(msg) {
    const existing = form.querySelector('.form-submit-error');
    const el = existing || document.createElement('p');
    el.className = 'form-submit-error';
    el.textContent = msg;
    if (!existing) submitBtn.insertAdjacentElement('afterend', el);
  }
})();

/* ── Smooth scroll for anchor links ─────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

/* bsport widget — chargement géré directement dans index.html */
