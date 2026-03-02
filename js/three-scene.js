/* ===================================
   Three.js — Hero 3D Scene
   Floating geometric wireframe shapes
   =================================== */

(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  // Scene setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Colors
  const purple = new THREE.Color(0x8b5cf6);
  const cyan = new THREE.Color(0x06d6a0);
  const blue = new THREE.Color(0x3b82f6);

  // Materials
  const wireMaterialPurple = new THREE.MeshBasicMaterial({
    color: purple,
    wireframe: true,
    transparent: true,
    opacity: 0.25
  });

  const wireMaterialCyan = new THREE.MeshBasicMaterial({
    color: cyan,
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });

  const wireMaterialBlue = new THREE.MeshBasicMaterial({
    color: blue,
    wireframe: true,
    transparent: true,
    opacity: 0.15
  });

  // Create geometric shapes
  const shapes = [];

  // Icosahedron — main centerpiece
  const icosaGeo = new THREE.IcosahedronGeometry(1.5, 1);
  const icosa = new THREE.Mesh(icosaGeo, wireMaterialPurple);
  icosa.position.set(2.5, 0.2, -1);
  scene.add(icosa);
  shapes.push({ mesh: icosa, rotSpeed: { x: 0.003, y: 0.005 }, floatSpeed: 0.8, floatAmp: 0.3 });

  // Octahedron
  const octaGeo = new THREE.OctahedronGeometry(0.8, 0);
  const octa = new THREE.Mesh(octaGeo, wireMaterialCyan);
  octa.position.set(-2, 1.5, -2);
  scene.add(octa);
  shapes.push({ mesh: octa, rotSpeed: { x: 0.006, y: 0.004 }, floatSpeed: 1.2, floatAmp: 0.2 });

  // Torus
  const torusGeo = new THREE.TorusGeometry(0.6, 0.2, 8, 24);
  const torus = new THREE.Mesh(torusGeo, wireMaterialPurple.clone());
  torus.material.opacity = 0.18;
  torus.position.set(3.5, -1.8, -3);
  scene.add(torus);
  shapes.push({ mesh: torus, rotSpeed: { x: 0.008, y: 0.003 }, floatSpeed: 1.0, floatAmp: 0.25 });

  // Dodecahedron
  const dodecaGeo = new THREE.DodecahedronGeometry(0.5, 0);
  const dodeca = new THREE.Mesh(dodecaGeo, wireMaterialBlue);
  dodeca.position.set(-3, -1, -2);
  scene.add(dodeca);
  shapes.push({ mesh: dodeca, rotSpeed: { x: 0.004, y: 0.007 }, floatSpeed: 0.9, floatAmp: 0.35 });

  // Torus Knot
  const knotGeo = new THREE.TorusKnotGeometry(0.4, 0.15, 64, 8);
  const knot = new THREE.Mesh(knotGeo, wireMaterialCyan.clone());
  knot.material.opacity = 0.15;
  knot.position.set(0.5, -2, -2.5);
  scene.add(knot);
  shapes.push({ mesh: knot, rotSpeed: { x: 0.005, y: 0.006 }, floatSpeed: 1.1, floatAmp: 0.2 });

  // Small floating ring
  const ringGeo = new THREE.TorusGeometry(0.3, 0.05, 6, 20);
  const ring = new THREE.Mesh(ringGeo, wireMaterialPurple.clone());
  ring.material.opacity = 0.12;
  ring.position.set(-1.5, 2.5, -3);
  scene.add(ring);
  shapes.push({ mesh: ring, rotSpeed: { x: 0.01, y: 0.002 }, floatSpeed: 1.4, floatAmp: 0.15 });

  // Particle system
  const particlesCount = 300;
  const particlesGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 15;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }

  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particlesMaterial = new THREE.PointsMaterial({
    color: 0x8b5cf6,
    size: 0.015,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(particlesGeo, particlesMaterial);
  scene.add(particles);

  // Mouse interaction
  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Animation loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Rotate and float shapes
    shapes.forEach((shape) => {
      shape.mesh.rotation.x += shape.rotSpeed.x;
      shape.mesh.rotation.y += shape.rotSpeed.y;
      shape.mesh.position.y += Math.sin(elapsed * shape.floatSpeed) * 0.002 * shape.floatAmp;
    });

    // Rotate particles
    particles.rotation.y = elapsed * 0.02;
    particles.rotation.x = elapsed * 0.01;

    // Camera follows mouse slightly
    camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  // Handle resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
})();
