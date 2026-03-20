/* ═══════════════════════════════════════════════════
   carousel.js — Testimonials Slider
   ═══════════════════════════════════════════════════ */

function initCarousel() {
  const track = document.getElementById('testimonialsTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsWrap = document.getElementById('carouselDots');
  if (!track) return;

  let currentIndex = 0;
  let autoTimer = null;
  const AUTO_INTERVAL = 4500;

  function getCards() {
    return track.querySelectorAll('.testimonial-card');
  }

  function getVisibleCount() {
    if (window.innerWidth < 600) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  function getCardWidth() {
    const cards = getCards();
    if (!cards.length) return 0;
    return cards[0].offsetWidth + 24; // gap
  }

  function getMaxIndex() {
    const cards = getCards();
    return Math.max(0, cards.length - getVisibleCount());
  }

  function buildDots() {
    const cards = getCards();
    const count = Math.max(1, cards.length - getVisibleCount() + 1);
    dotsWrap.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    const dots = dotsWrap.querySelectorAll('.carousel-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  }

  function goTo(index) {
    const maxIdx = getMaxIndex();
    currentIndex = Math.max(0, Math.min(index, maxIdx));

    gsap.to(track, {
      x: -currentIndex * getCardWidth(),
      duration: 0.5,
      ease: 'power3.out',
    });

    updateDots();
  }

  function next() {
    goTo(currentIndex >= getMaxIndex() ? 0 : currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex <= 0 ? getMaxIndex() : currentIndex - 1);
  }

  // ─── Controls ───
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetAuto(); });

  // ─── Auto-advance ───
  function startAuto() {
    autoTimer = setInterval(next, AUTO_INTERVAL);
  }
  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }
  function resetAuto() {
    stopAuto();
    startAuto();
  }

  // Pause on hover
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);

  // ─── Touch swipe ───
  let touchStartX = 0, touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    stopAuto();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].clientX;
    const delta = touchStartX - touchEndX;
    if (Math.abs(delta) > 50) {
      delta > 0 ? next() : prev();
    }
    startAuto();
  }, { passive: true });

  // ─── Mouse drag ───
  let isDragging = false, dragStartX = 0;

  track.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    track.style.cursor = 'grabbing';
    stopAuto();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    // Visual feedback while dragging
    const delta = e.clientX - dragStartX;
    const currentOffset = -currentIndex * getCardWidth();
    gsap.set(track, { x: currentOffset + delta * 0.5 });
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    track.style.cursor = 'grab';
    const delta = dragStartX - e.clientX;
    if (Math.abs(delta) > 50) {
      delta > 0 ? next() : prev();
    } else {
      goTo(currentIndex); // snap back
    }
    startAuto();
  });

  // ─── Resize handler ───
  window.addEventListener('resize', () => {
    buildDots();
    goTo(Math.min(currentIndex, getMaxIndex()));
  });

  // ─── Init ───
  // Small delay to ensure DOM is rendered with API data
  setTimeout(() => {
    buildDots();
    goTo(0);
    startAuto();
    track.style.cursor = 'grab';
  }, 100);
}
