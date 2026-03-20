/* ═══════════════════════════════════════════════════
   cursor.js — Custom Cursor with Ghost-like Trail
   ═══════════════════════════════════════════════════ */

function initCursor() {
  // Skip on touch devices
  if ('ontouchstart' in window || window.innerWidth < 769) return;

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;

  // Ghost-like ring trailing — slower, smoother, like silk
  const ringX = gsap.quickTo(ring, 'left', { duration: 0.5, ease: 'power2.out' });
  const ringY = gsap.quickTo(ring, 'top', { duration: 0.5, ease: 'power2.out' });

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Dot follows instantly
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
    // Ring trails behind like a ghost
    ringX(mouseX);
    ringY(mouseY);
  });

  // Hover effects — event delegation for dynamic elements
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, .filter-btn, .carousel-btn, .social-btn, .nav-link, .btn-admin, .service-link');
    if (target) {
      dot.classList.add('hover');
      ring.classList.add('hover');
    }
    const cardTarget = e.target.closest('.service-card, .stat-card, .portfolio-card-wrap, .testimonial-card');
    if (cardTarget) {
      ring.classList.add('card-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest('a, button, .filter-btn, .carousel-btn, .social-btn, .nav-link, .btn-admin, .service-link');
    if (target) {
      dot.classList.remove('hover');
      ring.classList.remove('hover');
    }
    const cardTarget = e.target.closest('.service-card, .stat-card, .portfolio-card-wrap, .testimonial-card');
    if (cardTarget) {
      ring.classList.remove('card-hover');
    }
  });

  // Click particle burst — 8 tiny particles
  document.addEventListener('click', (e) => {
    for (let i = 0; i < 8; i++) {
      const particle = document.createElement('div');
      particle.className = 'cursor-particle';
      particle.style.left = e.clientX + 'px';
      particle.style.top = e.clientY + 'px';
      document.body.appendChild(particle);

      const angle = (Math.PI * 2 / 8) * i + (Math.random() - 0.5) * 0.6;
      const dist = 15 + Math.random() * 25;

      gsap.to(particle, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        opacity: 0, scale: 0,
        duration: 0.35, ease: 'power2.out',
        onComplete: () => particle.remove(),
      });
    }
  });
}
