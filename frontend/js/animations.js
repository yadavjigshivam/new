/* ═══════════════════════════════════════════════════
   animations.js — GSAP ScrollTrigger + Lenis Smooth Scroll
   Buttery smooth, Apple-level feel
   ═══════════════════════════════════════════════════ */

let lenis = null;

function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // ─── LENIS SMOOTH SCROLL (single RAF via gsap.ticker — no conflicts) ───
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 2,
  });

  // ONLY use gsap.ticker for RAF — avoids dual-loop conflict
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  // ─── NAVBAR scroll glass effect ───
  ScrollTrigger.create({
    trigger: 'body',
    start: 'top -80',
    onEnter: () => document.getElementById('navbar')?.classList.add('scrolled'),
    onLeaveBack: () => document.getElementById('navbar')?.classList.remove('scrolled'),
  });

  // ─── SCROLL INDICATOR FADE ───
  const scrollHint = document.querySelector('.scroll-hint');
  if (scrollHint) {
    gsap.to(scrollHint, {
      opacity: 0,
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '20% top', scrub: true },
    });
  }
}

/* ═══ Called AFTER loader completes ═══ */
function initScrollAnimations() {

  // ─── HERO ENTRANCE ───
  const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  heroTl
    .to('.hero-badge', { opacity: 1, y: 0, duration: 0.6 }, 0.2)
    .to('.hero-title', { opacity: 1, y: 0, duration: 0.8 }, 0.4)
    .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.7 }, 0.65)
    .to('.hero-buttons', { opacity: 1, y: 0, duration: 0.6 }, 0.85)
    .to('.hero-stats', { opacity: 1, y: 0, duration: 0.6 }, 1.05)
    .to('.scroll-hint', { opacity: 1, duration: 0.5 }, 1.3);

  // Set initial states
  gsap.set(['.hero-badge', '.hero-title', '.hero-subtitle', '.hero-buttons', '.hero-stats'], {
    y: (i) => [30, 70, 40, 25, 20][i],
  });

  // ─── HERO PARALLAX — text floats up + fades as user scrolls away ───
  gsap.to('.hero-content', {
    y: -120,
    opacity: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
    },
  });

  // ─── SECTION HEADERS — Letter-by-letter reveal ───
  document.querySelectorAll('.section-title').forEach(title => {
    // Split text into individual spans preserving HTML
    const html = title.innerHTML;
    // Wrap each visible character in a span (skip HTML tags)
    let wrapped = '';
    let inTag = false;
    let charIdx = 0;
    for (let i = 0; i < html.length; i++) {
      if (html[i] === '<') { inTag = true; wrapped += html[i]; continue; }
      if (html[i] === '>') { inTag = false; wrapped += html[i]; continue; }
      if (inTag) { wrapped += html[i]; continue; }
      if (html[i] === ' ' || html[i] === '\n') {
        wrapped += html[i];
      } else {
        wrapped += `<span class="char-reveal" style="display:inline-block;opacity:0;transform:translateY(20px)">${html[i]}</span>`;
        charIdx++;
      }
    }
    title.innerHTML = wrapped;

    gsap.to(title.querySelectorAll('.char-reveal'), {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.02,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: title,
        start: 'top 85%',
        once: true,
      },
    });
  });

  // ─── SERVICE CARDS — alternating floating offset on scroll ───
  document.querySelectorAll('.service-card').forEach((card, i) => {
    const direction = i % 2 === 0 ? 30 : -30;
    gsap.from(card, {
      y: 100 + Math.abs(direction),
      opacity: 0,
      rotateY: i % 2 === 0 ? 15 : -15,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true,
      },
    });
    // Subtle floating parallax as section scrolls
    gsap.to(card, {
      y: direction,
      ease: 'none',
      scrollTrigger: {
        trigger: '#services',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5,
      },
    });
  });

  // ─── ABOUT section — canvas scales up into viewport ───
  gsap.from('.about-canvas-wrap', {
    scrollTrigger: { trigger: '#about', start: 'top 75%', once: true },
    scale: 0.6, opacity: 0, duration: 1.2, ease: 'power3.out',
  });
  // Continuous scale effect on scroll
  gsap.to('.about-canvas-wrap', {
    scale: 1.05,
    ease: 'none',
    scrollTrigger: {
      trigger: '#about',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 2,
    },
  });
  gsap.from('.about-content > *', {
    scrollTrigger: { trigger: '#about', start: 'top 70%', once: true },
    x: 80, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out',
  });

  // ─── STATS CARDS — springy bounce effect ───
  document.querySelectorAll('.stat-card').forEach((card, i) => {
    gsap.from(card, {
      scale: 0.3,
      opacity: 0,
      y: 60,
      duration: 0.8,
      delay: i * 0.12,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '#stats',
        start: 'top 82%',
        once: true,
      },
    });
  });

  // ─── PORTFOLIO CARDS ───
  gsap.from('.portfolio-card-wrap', {
    scrollTrigger: { trigger: '#portfolio', start: 'top 75%', once: true },
    y: 80, opacity: 0, rotation: () => gsap.utils.random(-5, 5),
    duration: 0.9, stagger: 0.08, ease: 'power3.out',
  });

  // ─── TESTIMONIALS ───
  gsap.from('.carousel-wrap', {
    scrollTrigger: { trigger: '#testimonials', start: 'top 75%', once: true },
    x: 120, opacity: 0, duration: 1, ease: 'power3.out',
  });

  // ─── CONTACT — slide in from opposite sides ───
  gsap.from('.contact-info', {
    scrollTrigger: { trigger: '#contact', start: 'top 75%', once: true },
    x: -100, opacity: 0, duration: 1, ease: 'power3.out',
  });
  gsap.from('.contact-form-wrap', {
    scrollTrigger: { trigger: '#contact', start: 'top 75%', once: true },
    x: 100, opacity: 0, duration: 1, ease: 'power3.out',
  });

  // ─── SECTION TAGS — subtle float up ───
  gsap.from('.section-tag', {
    scrollTrigger: { trigger: '.section-tag', start: 'top 90%' },
    y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out',
  });

  // ─── FOOTER ───
  gsap.from('.footer-grid > *', {
    scrollTrigger: { trigger: '#footer', start: 'top 85%', once: true },
    y: 40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
  });
}

/* ─── Active nav link on scroll ─── */
function initActiveNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function update() {
    let current = 'hero';
    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - 200) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}
