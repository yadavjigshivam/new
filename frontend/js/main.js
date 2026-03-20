/* ═══════════════════════════════════════════════════
   main.js — App Initializer (Entry Point)
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  // ─── 1. Start loader (shows progress bar) ───
  initLoader(onLoaderComplete);

  // ─── 2. Custom cursor ───
  initCursor();

  // ─── 3. Lenis + ScrollTrigger + navbar ───
  initAnimations();
  initActiveNav();

  // ─── 4. Start hero Three.js immediately (behind loader) ───
  initHeroThree();

  // ─── 5. Fetch all API data (renders sections) ───
  await Promise.all([
    loadServices(),
    loadPortfolio(),
    loadTestimonials(),
  ]);

  // ─── 6. Contact form + Admin login modal ───
  initContactForm();
  initAdminLogin();

  // ─── 7. Hamburger menu toggle ───
  initMobileMenu();

  // ─── 8. Footer canvas (star field) ───
  initFooterStars();
});

/* ═══ Called when loader animation finishes ═══ */
function onLoaderComplete() {
  // Init modules that need DOM to be fully rendered
  initAboutThree();
  initScrollAnimations();
  initTilt();
  initCounter();
  initCarousel();
  initPortfolio();
}

/* ═══ Mobile Menu ═══ */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });
}

/* ═══ Footer Star Field (Three.js) ═══ */
function initFooterStars() {
  const canvas = document.getElementById('footer-canvas');
  if (!canvas) return;

  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 15;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setPixelRatio(pixelRatio);

  function resize() {
    const footer = canvas.parentElement;
    renderer.setSize(footer.clientWidth, footer.clientHeight);
    camera.aspect = footer.clientWidth / footer.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Stars
  const count = 300;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 30;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xffffff, size: 0.035,
    transparent: true, opacity: 0.55,
  });
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);

  let running = false;
  let frameId = null;

  function animate() {
    if (!running) return;
    frameId = requestAnimationFrame(animate);
    stars.rotation.y += 0.0004;
    stars.rotation.x += 0.0002;
    renderer.render(scene, camera);
  }

  // IntersectionObserver
  const observer = new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    if (visible && !running) {
      running = true;
      animate();
    } else if (!visible && running) {
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
    }
  }, { threshold: 0.05 });
  observer.observe(document.getElementById('footer'));
}
