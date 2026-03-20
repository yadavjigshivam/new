/* ═══════════════════════════════════════════════════
   portfolio.js — Filter Tabs + Flip Cards
   ═══════════════════════════════════════════════════ */

function initPortfolio() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Active state
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      const cards = document.querySelectorAll('.portfolio-card-wrap');

      // Determine which cards match
      const matching = [];
      const nonMatching = [];

      cards.forEach((card) => {
        const isMatch = filter === 'all' || card.dataset.category === filter;
        if (isMatch) matching.push(card);
        else nonMatching.push(card);
      });

      // 1) Animate out non-matching
      if (nonMatching.length) {
        gsap.to(nonMatching, {
          opacity: 0, scale: 0.85,
          duration: 0.3, ease: 'power2.in',
          stagger: 0.03,
          onComplete: () => {
            nonMatching.forEach((c) => c.classList.add('hidden'));
          },
        });
      }

      // 2) After brief delay, show matching
      setTimeout(() => {
        matching.forEach((c) => c.classList.remove('hidden'));
        gsap.fromTo(matching,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out', stagger: 0.05 }
        );
      }, nonMatching.length ? 250 : 0);
    });
  });
}
