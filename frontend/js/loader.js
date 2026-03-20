/* ═══════════════════════════════════════════════════
   loader.js — Cinematic Loading Screen
   ═══════════════════════════════════════════════════ */

let loaderDoneCallback = null;

function initLoader(onComplete) {
  loaderDoneCallback = onComplete;
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loader-bar');
  const percent = document.getElementById('loader-percent');
  let progress = 0;

  function tick() {
    // Random increment to feel organic
    progress += Math.random() * 10 + 4;
    if (progress > 100) progress = 100;

    bar.style.width = progress + '%';
    percent.textContent = `Loading... ${Math.floor(progress)}%`;

    if (progress < 100) {
      setTimeout(tick, 80 + Math.random() * 120);
    } else {
      percent.textContent = 'Ready!';
      setTimeout(exitLoader, 350);
    }
  }

  function exitLoader() {
    // GSAP curtain split: top up, bottom down
    const loaderTop = loader.querySelector('.loader-top');
    const loaderBottom = loader.querySelector('.loader-bottom');

    const tl = gsap.timeline({
      onComplete: () => {
        loader.classList.add('hidden');
        if (loaderDoneCallback) loaderDoneCallback();
      },
    });

    tl.to('.loader-content', { opacity: 0, scale: 0.9, duration: 0.3, ease: 'power2.in' })
      .to(loaderTop, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, 0.2)
      .to(loaderBottom, { yPercent: 100, duration: 0.8, ease: 'power4.inOut' }, 0.2);

    loader.classList.add('done');
  }

  // Start after brief delay
  setTimeout(tick, 300);
}
