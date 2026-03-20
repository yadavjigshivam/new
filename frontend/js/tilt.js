/* ═══════════════════════════════════════════════════
   tilt.js — 3D Mouse Tilt on Cards
   ═══════════════════════════════════════════════════ */

function initTilt() {
  // Apply to service cards and portfolio wraps
  const targets = document.querySelectorAll('.service-card[data-tilt], .portfolio-card-wrap');

  targets.forEach((card) => {
    const shine = card.querySelector('.card-shine');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      const tiltX = (relY - 0.5) * -22;
      const tiltY = (relX - 0.5) * 22;

      gsap.to(card, {
        rotateX: tiltX,
        rotateY: tiltY,
        scale: 1.04,
        transformPerspective: 1000,
        duration: 0.3,
        ease: 'power2.out',
      });

      // Move shine glow with cursor
      if (shine) {
        shine.style.left = (relX * 100) + '%';
        shine.style.top = (relY * 100) + '%';
        shine.style.opacity = '1';
        shine.style.background = `radial-gradient(circle at ${relX * 100}% ${relY * 100}%, rgba(0,212,255,0.15), transparent 70%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.6,
        ease: 'elastic.out(1, 0.5)',
      });
      if (shine) shine.style.opacity = '0';
    });
  });
}
