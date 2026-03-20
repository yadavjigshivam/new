/* ═══════════════════════════════════════════════════
   counter.js — Stat Number Count Up on Scroll
   ═══════════════════════════════════════════════════ */

function initCounter() {
  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.create({
    trigger: '#stats',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      document.querySelectorAll('.stat-number[data-target]').forEach((el) => {
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';

        gsap.to({ val: 0 }, {
          val: target,
          duration: 2.2,
          ease: 'expo.out',
          onUpdate: function () {
            el.textContent = Math.floor(this.targets()[0].val) + suffix;
          },
        });
      });
    },
  });
}
