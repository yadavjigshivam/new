/* ═══════════════════════════════════════════════════
   about-three.js — Orbiting Planet Scene
   ═══════════════════════════════════════════════════ */

let aboutAnimFrameId = null;
let aboutRunning = false;

function initAboutThree() {
  const canvas = document.getElementById('about-canvas');
  if (!canvas) return;

  const pixelRatio = Math.min(window.devicePixelRatio, 2);

  // ─── Scene ───
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(pixelRatio);

  function resize() {
    const wrap = canvas.parentElement;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight || 420;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // ─── Central Dodecahedron ───
  const dodecahedron = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.2, 0),
    new THREE.MeshPhongMaterial({
      color: 0x00d4ff,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.3,
      shininess: 100,
      transparent: true,
      opacity: 0.85,
      specular: 0x00d4ff,
    })
  );
  scene.add(dodecahedron);

  // ─── Lights (orbiting) ───
  const light1 = new THREE.PointLight(0x00d4ff, 2, 20);
  const light2 = new THREE.PointLight(0x7c3aed, 2, 20);
  scene.add(light1, light2);
  scene.add(new THREE.AmbientLight(0x111122, 0.5));

  // ─── 3 Torus Rings ───
  const ringColors = [0x00d4ff, 0x7c3aed, 0x06ffa5];
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.2 + i * 0.4, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: ringColors[i], transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = Math.PI / (2 + i * 0.5);
    ring.rotation.y = (Math.PI / 3) * i;
    scene.add(ring);
    rings.push(ring);
  }

  // ─── 5 Orbital Spheres ───
  const orbColors = [0x00d4ff, 0x7c3aed, 0x06ffa5, 0xfbbf24, 0xff4d6d];
  const orbs = [];
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshBasicMaterial({ color: orbColors[i] })
    );
    scene.add(mesh);

    // Trail (line)
    const trailPositions = [];
    const TRAIL_LEN = 20;
    for (let j = 0; j < TRAIL_LEN; j++) trailPositions.push(0, 0, 0);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.LineBasicMaterial({
      color: orbColors[i], transparent: true, opacity: 0.25,
    });
    const trail = new THREE.Line(trailGeo, trailMat);
    scene.add(trail);

    orbs.push({
      mesh,
      trail,
      trailGeo,
      radius: 2.5 + Math.random() * 1.5,
      speed: 0.5 + Math.random() * 0.4,
      offset: (Math.PI * 2 / 5) * i,
      tilt: Math.PI * 0.3 + Math.random() * Math.PI * 0.4,
      trailIdx: 0,
      TRAIL_LEN,
    });
  }

  // ─── 300 Micro Particles ───
  const microCount = 300;
  const microGeo = new THREE.BufferGeometry();
  const mp = new Float32Array(microCount * 3);
  for (let i = 0; i < microCount * 3; i++) mp[i] = (Math.random() - 0.5) * 16;
  microGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  scene.add(new THREE.Points(microGeo, new THREE.PointsMaterial({
    color: 0x00d4ff, size: 0.025, transparent: true, opacity: 0.45,
    blending: THREE.AdditiveBlending,
  })));

  // ─── Animate ───
  const clock = new THREE.Clock();

  function animate() {
    if (!aboutRunning) return;
    aboutAnimFrameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Central shape
    dodecahedron.rotation.x = t * 0.3;
    dodecahedron.rotation.y = t * 0.4;

    // Orbiting lights
    light1.position.set(Math.cos(t * 0.8) * 3, Math.sin(t * 0.3) * 1.5, Math.sin(t * 0.8) * 3);
    light2.position.set(Math.sin(t * -0.6) * 2.5, Math.cos(t * 0.4) * 1.5, Math.cos(t * -0.6) * 2.5);

    // Rings
    rings.forEach((ring, i) => {
      ring.rotation.z = t * (0.08 + i * 0.04);
      ring.material.opacity = Math.sin(t * 0.5 + i) * 0.15 + 0.3;
    });

    // Orbital spheres + trails
    orbs.forEach((orb) => {
      const angle = t * orb.speed + orb.offset;
      const x = Math.cos(angle) * orb.radius;
      const y = Math.sin(angle) * Math.sin(orb.tilt) * orb.radius * 0.45;
      const z = Math.sin(angle) * orb.radius * 0.55;
      orb.mesh.position.set(x, y, z);

      // Update trail
      const posArr = orb.trailGeo.attributes.position.array;
      // Shift positions back
      for (let i = (orb.TRAIL_LEN - 1) * 3; i >= 3; i -= 3) {
        posArr[i]     = posArr[i - 3];
        posArr[i + 1] = posArr[i - 2];
        posArr[i + 2] = posArr[i - 1];
      }
      posArr[0] = x; posArr[1] = y; posArr[2] = z;
      orb.trailGeo.attributes.position.needsUpdate = true;
    });

    renderer.render(scene, camera);
  }

  // ─── IntersectionObserver ───
  aboutRunning = false; // start paused, animate only when visible
  const observer = new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    if (visible && !aboutRunning) {
      aboutRunning = true;
      clock.start();
      animate();
    } else if (!visible && aboutRunning) {
      aboutRunning = false;
      if (aboutAnimFrameId) cancelAnimationFrame(aboutAnimFrameId);
    }
  }, { threshold: 0.1 });
  observer.observe(document.getElementById('about'));
}
