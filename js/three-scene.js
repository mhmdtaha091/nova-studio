/* ===================================
   Three.js — Hero 3D Scene
   Dual-color particles + glowing shape mesh interiors + scroll-linked speed
   =================================== */

(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // ── Materials ──────────────────────────────────────────────────────────────

  function wireMat(color, opacity) {
    return new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
  }

  // Additive blending makes shapes appear to glow without post-processing
  function glowMat(color, opacity) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
  }

  // ── Shapes ─────────────────────────────────────────────────────────────────

  const shapes = [];

  // Icosahedron — glowing centerpiece
  const icosaGeo = new THREE.IcosahedronGeometry(1.5, 1);
  const icosa = new THREE.Mesh(icosaGeo, wireMat(0x8b5cf6, 0.35));
  icosa.position.set(2.5, 0.2, -1);
  scene.add(icosa);
  const icosaInner = new THREE.Mesh(icosaGeo.clone(), glowMat(0xb48dff, 0.07));
  icosaInner.position.copy(icosa.position);
  scene.add(icosaInner);
  const icosaShape = {
    mesh: icosa,
    inner: icosaInner,
    rotSpeed: { x: 0.003, y: 0.005 },
    floatSpeed: 0.8,
    floatAmp: 0.3,
    baseY: 0.2,
    centerpiece: true,
  };
  shapes.push(icosaShape);

  // Octahedron
  const octaGeo = new THREE.OctahedronGeometry(0.8, 0);
  const octa = new THREE.Mesh(octaGeo, wireMat(0x06d6a0, 0.28));
  octa.position.set(-2, 1.5, -2);
  scene.add(octa);
  const octaInner = new THREE.Mesh(octaGeo.clone(), glowMat(0x06d6a0, 0.05));
  octaInner.position.copy(octa.position);
  scene.add(octaInner);
  shapes.push({ mesh: octa, inner: octaInner, rotSpeed: { x: 0.006, y: 0.004 }, floatSpeed: 1.2, floatAmp: 0.2, baseY: 1.5 });

  // Torus
  const torusGeo = new THREE.TorusGeometry(0.6, 0.2, 8, 24);
  const torus = new THREE.Mesh(torusGeo, wireMat(0x8b5cf6, 0.22));
  torus.position.set(3.5, -1.8, -3);
  scene.add(torus);
  shapes.push({ mesh: torus, rotSpeed: { x: 0.008, y: 0.003 }, floatSpeed: 1.0, floatAmp: 0.25, baseY: -1.8 });

  // Dodecahedron
  const dodecaGeo = new THREE.DodecahedronGeometry(0.5, 0);
  const dodeca = new THREE.Mesh(dodecaGeo, wireMat(0x3b82f6, 0.22));
  dodeca.position.set(-3, -1, -2);
  scene.add(dodeca);
  shapes.push({ mesh: dodeca, rotSpeed: { x: 0.004, y: 0.007 }, floatSpeed: 0.9, floatAmp: 0.35, baseY: -1 });

  // Torus Knot — glowing
  const knotGeo = new THREE.TorusKnotGeometry(0.4, 0.15, 64, 8);
  const knot = new THREE.Mesh(knotGeo, wireMat(0x06d6a0, 0.18));
  knot.position.set(0.5, -2, -2.5);
  scene.add(knot);
  const knotInner = new THREE.Mesh(knotGeo.clone(), glowMat(0x06d6a0, 0.04));
  knotInner.position.copy(knot.position);
  scene.add(knotInner);
  shapes.push({ mesh: knot, inner: knotInner, rotSpeed: { x: 0.005, y: 0.006 }, floatSpeed: 1.1, floatAmp: 0.2, baseY: -2 });

  // Small ring
  const ringGeo = new THREE.TorusGeometry(0.3, 0.05, 6, 20);
  const ring = new THREE.Mesh(ringGeo, wireMat(0x8b5cf6, 0.15));
  ring.position.set(-1.5, 2.5, -3);
  scene.add(ring);
  shapes.push({ mesh: ring, rotSpeed: { x: 0.01, y: 0.002 }, floatSpeed: 1.4, floatAmp: 0.15, baseY: 2.5 });

  // ── Particle systems (two colors, additive blending) ────────────────────────

  function makeParticles(count, color, size, spread) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (spread * 0.65);
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
  }

  const cyanParticles   = makeParticles(1200, 0x06d6a0, 0.018, 18);
  const purpleParticles = makeParticles(600,  0x8b5cf6, 0.022, 16);
  scene.add(cyanParticles);
  scene.add(purpleParticles);

  // ── Input state ────────────────────────────────────────────────────────────

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let scrollProgress = 0;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  }, { passive: true });

  // ── Animation loop ─────────────────────────────────────────────────────────

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Shapes rotate faster as user scrolls (max 3×)
    const scrollMult = 1 + scrollProgress * 2;

    shapes.forEach((shape) => {
      shape.mesh.rotation.x += shape.rotSpeed.x * scrollMult;
      shape.mesh.rotation.y += shape.rotSpeed.y * scrollMult;

      // Float around the base Y position
      shape.mesh.position.y = shape.baseY + Math.sin(elapsed * shape.floatSpeed) * shape.floatAmp * 0.3;

      // Sync inner glow mesh
      if (shape.inner) {
        shape.inner.rotation.copy(shape.mesh.rotation);
        shape.inner.position.copy(shape.mesh.position);

        // Centerpiece icosahedron pulses in opacity
        if (shape.centerpiece) {
          shape.inner.material.opacity = 0.04 + Math.sin(elapsed * 1.8) * 0.035;
        }
      }
    });

    // Extra mouse-driven tilt on the centerpiece
    icosaShape.mesh.rotation.y   += mouseX * 0.0008;
    icosaShape.mesh.rotation.x   += mouseY * 0.0005;
    if (icosaShape.inner) {
      icosaShape.inner.rotation.copy(icosaShape.mesh.rotation);
    }

    // Particles drift slowly
    cyanParticles.rotation.y   = elapsed * 0.015;
    cyanParticles.rotation.x   = elapsed * 0.008;
    purpleParticles.rotation.y = elapsed * 0.02;
    purpleParticles.rotation.x = elapsed * 0.01;

    // Camera follows mouse — more dramatic than before (±0.8 vs original ±0.3)
    camera.position.x += (mouseX * 0.8 - camera.position.x) * 0.022;
    camera.position.y += (-mouseY * 0.6 - camera.position.y) * 0.022;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
})();
