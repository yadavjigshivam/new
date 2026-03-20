/* ═══════════════════════════════════════════════════
   hero-three.js — Antigravity 3D Galaxy Hero Scene
   ═══════════════════════════════════════════════════ */

let heroAnimFrameId = null;
let heroRunning = false;

function initHeroThree() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const isMobile = window.innerWidth < 768;
  const pixelRatio = Math.min(window.devicePixelRatio, 2);

  // ─── Scene setup ───
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x01040f, 0.012);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 5);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(pixelRatio);

  // ─── 1. SPIRAL GALAXY (golden angle) ───
  const particleCount = isMobile ? 3000 : 8000;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const originalPositions = new Float32Array(particleCount * 3);

  const GOLDEN_ANGLE = 2.399963; // radians

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const angle = i * GOLDEN_ANGLE;
    const radius = Math.sqrt(i / particleCount) * 8;

    const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.6;
    const y = (Math.random() - 0.5) * 1.6;
    const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.6;

    positions[i3]     = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    originalPositions[i3]     = x;
    originalPositions[i3 + 1] = y;
    originalPositions[i3 + 2] = z;

    // 40% cyan, 35% violet, 25% mint
    const r = Math.random();
    if (r < 0.4)       { colors[i3] = 0; colors[i3+1] = 0.831; colors[i3+2] = 1; }
    else if (r < 0.75) { colors[i3] = 0.486; colors[i3+1] = 0.228; colors[i3+2] = 0.929; }
    else                { colors[i3] = 0.024; colors[i3+1] = 1; colors[i3+2] = 0.647; }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.025,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const galaxy = new THREE.Points(geometry, particleMaterial);
  scene.add(galaxy);

  // ─── 2. WIREFRAME OBJECTS ───
  const mkWire = (color, opacity) => new THREE.MeshBasicMaterial({
    color, wireframe: true, transparent: true, opacity
  });

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 32, 32),
    mkWire(0x00d4ff, 0.06)
  );
  sphere.position.set(4, 0, -3);
  scene.add(sphere);

  const torusKnot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.9, 0.25, 120, 16),
    mkWire(0x7c3aed, 0.15)
  );
  torusKnot.position.set(-4, 1.5, -2);
  scene.add(torusKnot);

  const icosahedron = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.7, 1),
    mkWire(0x06ffa5, 0.2)
  );
  icosahedron.position.set(-2, -2.5, 1);
  scene.add(icosahedron);

  const octahedron = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.5),
    mkWire(0x00d4ff, 0.25)
  );
  octahedron.position.set(3, 2.5, 0);
  scene.add(octahedron);

  // ─── 3. GRID FLOOR ───
  const grid = new THREE.GridHelper(40, 40, 0x00d4ff, 0x00d4ff);
  grid.position.y = -3.5;
  grid.material.opacity = 0.07;
  grid.material.transparent = true;
  scene.add(grid);

  // ─── Input tracking ───
  let mouseNormX = 0, mouseNormY = 0;
  let mouseScreenX = 0, mouseScreenY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseNormX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNormY = -(e.clientY / window.innerHeight) * 2 + 1;
    mouseScreenX = e.clientX;
    mouseScreenY = e.clientY;
  });

  let scrollProgress = 0;
  window.addEventListener('scroll', () => {
    scrollProgress = Math.min(window.scrollY / window.innerHeight, 1);
  });

  // ─── Animation loop ───
  const clock = new THREE.Clock();
  const REPEL_RADIUS_PX = 150;
  const repelRadiusWorld = REPEL_RADIUS_PX / window.innerHeight * 10;

  function animate() {
    if (!heroRunning) return;
    heroAnimFrameId = requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // Mouse parallax on camera
    camera.position.x += (mouseNormX * 0.5 - camera.position.x) * 0.04;
    camera.position.y += (mouseNormY * 0.3 - camera.position.y) * 0.04;
    camera.position.z = 5 + scrollProgress * 2;
    camera.lookAt(0, 0, 0);

    // Galaxy rotation
    galaxy.rotation.y += 0.0002;
    galaxy.rotation.x = Math.sin(time * 0.3) * 0.0001;

    // Scroll implosion
    const scale = 1 - scrollProgress * 0.3;
    galaxy.scale.set(scale, scale, scale);

    // ─── CURSOR REPULSION (antigravity) ───
    const posArr = geometry.attributes.position.array;

    // Convert mouse to world-ish coords for repulsion
    const mouseWorldX = (mouseScreenX / window.innerWidth - 0.5) * 10;
    const mouseWorldY = -(mouseScreenY / window.innerHeight - 0.5) * 6;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      let targetX = originalPositions[i3];
      let targetY = originalPositions[i3 + 1];
      let targetZ = originalPositions[i3 + 2];

      // Repulsion from cursor
      if (!isMobile && scrollProgress < 0.5) {
        const dx = posArr[i3] - mouseWorldX;
        const dy = posArr[i3 + 1] - mouseWorldY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < repelRadiusWorld && dist > 0.01) {
          const force = (1 - dist / repelRadiusWorld) * 0.12;
          targetX += (dx / dist) * force * repelRadiusWorld;
          targetY += (dy / dist) * force * repelRadiusWorld;
        }
      }

      // Lerp towards target (slow return = antigravity feel)
      posArr[i3]     += (targetX - posArr[i3])     * 0.018;
      posArr[i3 + 1] += (targetY - posArr[i3 + 1]) * 0.018;
      posArr[i3 + 2] += (targetZ - posArr[i3 + 2]) * 0.018;
    }
    geometry.attributes.position.needsUpdate = true;

    // Rotate wireframes
    sphere.rotation.y = time * 0.12;
    sphere.rotation.x = time * 0.08;
    torusKnot.rotation.x = time * 0.2;
    torusKnot.rotation.y = time * 0.15;
    icosahedron.rotation.y = time * 0.25;
    icosahedron.rotation.z = time * 0.15;
    octahedron.rotation.y = time * 0.6;
    octahedron.rotation.z = time * 0.3;

    renderer.render(scene, camera);
  }

  // ─── Start / Stop via IntersectionObserver ───
  heroRunning = true;
  animate();

  const observer = new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    if (visible && !heroRunning) {
      heroRunning = true;
      clock.start();
      animate();
    } else if (!visible && heroRunning) {
      heroRunning = false;
      if (heroAnimFrameId) cancelAnimationFrame(heroAnimFrameId);
    }
  }, { threshold: 0.05 });
  observer.observe(document.getElementById('hero'));

  // ─── Resize ───
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
