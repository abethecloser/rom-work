/* ============================================================
   QUEST HQ — Command Center · 3D scroll experience
   Three.js r128 + GSAP ScrollTrigger + pdf.js
   The uploaded files (device render, cockpit render, floor-plan
   PDF, logo mark) become 3D objects that fly / rotate / arrange
   themselves as you scroll.
   ============================================================ */
(() => {
  'use strict';
  const THREE = window.THREE;
  const CE = 'power2.inOut';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Renderer / scene / camera ---------------- */
  const canvas = document.getElementById('webgl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0d0e11, 0.058);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 7);

  /* ---------------- Lights ---------------- */
  scene.add(new THREE.AmbientLight(0x2a2f3a, 1.1));
  const keyLight = new THREE.DirectionalLight(0xfff2e8, 1.15);
  keyLight.position.set(4, 6, 6);
  scene.add(keyLight);
  const warm = new THREE.PointLight(0xff7a3d, 22, 26, 2);
  warm.position.set(-2.5, 1.5, 4);
  scene.add(warm);
  const warm2 = new THREE.PointLight(0xed5a1c, 16, 24, 2);
  warm2.position.set(3, -1.5, 3);
  scene.add(warm2);

  /* ---------------- Environment: grid + particles ---------------- */
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  const grid = new THREE.GridHelper(60, 60, 0xed5a1c, 0x2a2e36);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  grid.position.y = -3.6;
  envGroup.add(grid);

  // particle dust
  const pCount = 620;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);
  const cA = new THREE.Color(0xffb37a), cB = new THREE.Color(0xe9edf5);
  for (let i = 0; i < pCount; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 34;
    pPos[i*3+1] = (Math.random() - 0.5) * 20;
    pPos[i*3+2] = (Math.random() - 0.5) * 24 - 4;
    const c = Math.random() < 0.4 ? cA : cB;
    pCol[i*3] = c.r; pCol[i*3+1] = c.g; pCol[i*3+2] = c.b;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.045, sizeAttenuation: true, vertexColors: true,
    transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  envGroup.add(points);

  /* ---------------- Helpers ---------------- */
  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,150,90,0.85)');
    g.addColorStop(0.45, 'rgba(237,90,28,0.30)');
    g.addColorStop(1, 'rgba(237,90,28,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const GLOW = glowTexture();

  function darkBezel() {
    return new THREE.MeshStandardMaterial({
      color: 0x15171c, roughness: 0.42, metalness: 0.75,
      emissive: 0x3a1c0c, emissiveIntensity: 0.35,
      transparent: true, opacity: 1,
    });
  }

  // A screen "slab": thin box, front face carries the UI texture (unlit & crisp),
  // sides/back are dark metal so edges read as a real 3D object when rotated.
  function makeSlab(map, height, depth) {
    const group = new THREE.Group();
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const front = new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 1, toneMapped: false });
    const geo = new THREE.BoxGeometry(height, height, depth); // square; width set via mesh.scale.x
    const mats = [darkBezel(), darkBezel(), darkBezel(), darkBezel(), front, darkBezel()];
    const mesh = new THREE.Mesh(geo, mats);
    group.add(mesh);
    // glow halo behind
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(height * 2.4, height * 2.4, 1);
    glow.position.z = -depth;
    group.add(glow);
    group.userData = { mesh, glow, height };
    return group;
  }

  function makePlane(map, height) {
    const group = new THREE.Group();
    map.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 1, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(height, height), mat);
    group.add(mesh);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(height * 2.8, height * 2.8, 1);
    glow.position.z = -0.05;
    group.add(glow);
    group.userData = { mesh, glow, height };
    return group;
  }

  function setAspect(group, aspect) {
    if (group && group.userData.mesh) group.userData.mesh.scale.x = aspect;
  }
  function setGroupOpacity(group, o) {
    group.visible = o > 0.015;
    group.traverse((n) => {
      if (n.material) {
        const arr = Array.isArray(n.material) ? n.material : [n.material];
        arr.forEach((m) => { m.transparent = true; m.opacity = m === group.userData.glowMat ? o : o; });
      }
    });
    // keep glow a touch softer
    if (group.userData.glow) group.userData.glow.material.opacity = o * 0.85;
  }

  /* ---------------- Object groups (populated on load) ---------------- */
  const heroGroup = new THREE.Group();
  const cockpitGroup = new THREE.Group();
  const floorGroup = new THREE.Group();
  const logoGroup = new THREE.Group();
  scene.add(heroGroup, cockpitGroup, floorGroup, logoGroup);

  const refs = {}; // slab groups once built

  /* ---------------- Loading ---------------- */
  const loaderEl = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, loaded, total) => {
    if (loaderBar) loaderBar.style.width = Math.round((loaded / total) * 100) + '%';
  };
  manager.onLoad = () => {
    if (loaderBar) loaderBar.style.width = '100%';
    setTimeout(() => { loaderEl && loaderEl.classList.add('done'); revealHero(); }, 350);
  };
  const texLoader = new THREE.TextureLoader(manager);

  texLoader.load('assets/hero-devices.png', (t) => {
    const slab = makeSlab(t, 3.0, 0.06);
    setAspect(slab, (t.image.width / t.image.height) || 1.78);
    heroGroup.add(slab); refs.hero = slab;
  });
  texLoader.load('assets/cockpit.png', (t) => {
    const slab = makeSlab(t, 2.4, 0.06);
    setAspect(slab, (t.image.width / t.image.height) || 1.6);
    cockpitGroup.add(slab); refs.cockpit = slab;
  });
  // logo mark ships on an opaque dark tile — key the near-black background to alpha
  (function loadLogoKeyed() {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0);
      try {
        const data = x.getImageData(0, 0, c.width, c.height);
        const p = data.data;
        for (let i = 0; i < p.length; i += 4) {
          const mx = Math.max(p[i], p[i + 1], p[i + 2]);
          if (mx < 30) p[i + 3] = 0;
          else if (mx < 52) p[i + 3] = Math.round(((mx - 30) / 22) * 255);
        }
        x.putImageData(data, 0, 0);
      } catch (e) { /* tainted canvas — keep tile */ }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const plane = makePlane(tex, 1.6);
      setAspect(plane, (img.naturalWidth / img.naturalHeight) || 1);
      logoGroup.add(plane); refs.logo = plane;
    };
    img.onerror = () => {
      texLoader.load('assets/logo-mark.png', (t) => {
        const plane = makePlane(t, 1.6);
        setAspect(plane, (t.image.width / t.image.height) || 1);
        logoGroup.add(plane); refs.logo = plane;
      });
    };
    img.src = 'assets/logo-mark.png';
  })();

  /* ---------------- Floor plan: real PDF -> live texture ---------------- */
  function drawBlueprintFallback(cv) {
    cv.width = 1600; cv.height = 1000;
    const x = cv.getContext('2d');
    x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, cv.width, cv.height);
    x.strokeStyle = 'rgba(20,40,70,0.10)'; x.lineWidth = 1;
    for (let i = 0; i <= cv.width; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, cv.height); x.stroke(); }
    for (let i = 0; i <= cv.height; i += 40) { x.beginPath(); x.moveTo(0, i); x.lineTo(cv.width, i); x.stroke(); }
    x.strokeStyle = '#1a2740'; x.lineWidth = 4;
    x.strokeRect(90, 90, cv.width - 180, cv.height - 180);
    x.lineWidth = 2.5;
    [[90,430,760,430],[440,90,440,430],[760,90,760,910],[440,650,1510,650]].forEach(([a,b,c,d]) => { x.beginPath(); x.moveTo(a,b); x.lineTo(c,d); x.stroke(); });
    x.fillStyle = '#1a2740'; x.font = '600 34px "Space Grotesk", sans-serif';
    x.fillText('R.V. GARAGE', 900, 400);
    x.font = '600 26px "Space Grotesk", sans-serif';
    x.fillText('BEDROOM', 210, 300); x.fillText('LOFT', 1120, 780);
    x.fillStyle = '#ed5a1c'; x.font = '700 40px "Space Grotesk", sans-serif';
    x.fillText('APN: 300-06-027A', 110, cv.height - 130);
    x.fillStyle = '#5a6572'; x.font = '500 20px Inter, sans-serif';
    x.fillText('QUEST DRAFTING & DESIGN · FLOOR PLAN A102', 110, cv.height - 100);
  }

  function buildFloor(canvasEl) {
    const tex = new THREE.CanvasTexture(canvasEl);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const slab = makeSlab(tex, 3.0, 0.04);
    // warm the bezel toward "paper on a drafting board"
    slab.userData.mesh.material.forEach((m, i) => { if (i !== 4) { m.color.set(0x1b1d22); m.emissive.set(0x2a1408); } });
    setAspect(slab, canvasEl.width / canvasEl.height);
    floorGroup.add(slab); refs.floor = slab;
    return tex;
  }

  async function loadFloorPlan() {
    const cv = document.createElement('canvas');
    drawBlueprintFallback(cv);
    const tex = buildFloor(cv); // immediate, looks good even before/without PDF
    if (!window.pdfjsLib) return;
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument('assets/floor-plan.pdf').promise;
      const page = await pdf.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(2600 / base.width, 3.4);
      const vp = page.getViewport({ scale });
      cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      tex.needsUpdate = true;
      if (refs.floor) setAspect(refs.floor, cv.width / cv.height);
    } catch (e) {
      console.warn('[Quest] PDF render failed — using stylised blueprint fallback.', e);
    }
  }
  loadFloorPlan();

  /* ---------------- Choreography keyframes ----------------
     6 panels: 0 hero · 1 stats · 2 why · 3 showcase · 4 modules · 5 cta
     Each object has a pose per panel. GSAP scrubs between them.
  ------------------------------------------------------------ */
  const KEYS = {
    hero: [
      { x: 2.7, y: 0.0, z: 0.0, rx: 0.05, ry: -0.36, rz: 0.00, s: 1.00, o: 1.0 },
      { x: 3.0, y: -0.3, z: -0.5, rx: 0.06, ry: -0.52, rz: -0.02, s: 0.92, o: 0.9 },
      { x: -3.0, y: 0.5, z: -0.3, rx: 0.05, ry: 0.42, rz: 0.03, s: 0.90, o: 1.0 },
      { x: -3.4, y: 1.2, z: -2.2, rx: 0.05, ry: 0.55, rz: 0.04, s: 0.64, o: 0.35 },
      { x: -3.5, y: 0.9, z: 0.2, rx: 0.06, ry: 0.50, rz: 0.02, s: 0.60, o: 1.0 },
      { x: -3.4, y: 0.7, z: -2.4, rx: 0.05, ry: 0.62, rz: 0.03, s: 0.70, o: 0.45 },
    ],
    cockpit: [
      { x: 3.4, y: -0.6, z: -2.0, rx: 0.05, ry: -0.4, rz: 0.00, s: 0.7, o: 0.0 },
      { x: 2.4, y: -1.0, z: 0.4, rx: 0.06, ry: -0.35, rz: 0.02, s: 0.72, o: 0.0 },
      { x: -2.0, y: -0.9, z: 0.7, rx: 0.06, ry: 0.34, rz: -0.02, s: 0.78, o: 1.0 },
      { x: -2.6, y: -1.5, z: -1.5, rx: 0.05, ry: 0.5, rz: 0.02, s: 0.6, o: 0.35 },
      { x: -1.8, y: -0.5, z: 0.9, rx: 0.04, ry: 0.35, rz: -0.02, s: 0.60, o: 1.0 },
      { x: 3.3, y: -0.7, z: -2.4, rx: 0.05, ry: -0.62, rz: -0.03, s: 0.70, o: 0.45 },
    ],
    floor: [
      { x: 7.5, y: 0.6, z: -1.0, rx: 0.15, ry: 0.9, rz: 0.05, s: 0.9, o: 0.0 },
      { x: 6.0, y: 0.4, z: -0.5, rx: 0.12, ry: 0.8, rz: 0.04, s: 0.9, o: 0.0 },
      { x: 3.6, y: -1.4, z: -0.6, rx: 0.2, ry: -0.5, rz: -0.05, s: 0.6, o: 0.35 },
      { x: 2.5, y: 0.1, z: 0.5, rx: 0.06, ry: -0.34, rz: 0.02, s: 1.02, o: 1.0 },
      { x: -3.6, y: -1.4, z: -0.3, rx: 0.2, ry: 0.62, rz: 0.06, s: 0.58, o: 0.9 },
      { x: 0.2, y: 1.5, z: -3.0, rx: 0.1, ry: 0.0, rz: 0.0, s: 0.95, o: 0.4 },
    ],
    logo: [
      { x: -3.6, y: 2.4, z: 0.6, rx: 0.0, ry: -0.15, rz: 0.0, s: 0.45, o: 0.0 },
      { x: -3.4, y: 2.2, z: 0.8, rx: 0.0, ry: 0.05, rz: 0.0, s: 0.5, o: 0.4 },
      { x: 3.4, y: 1.9, z: 1.0, rx: 0.0, ry: 0.12, rz: 0.0, s: 0.5, o: 0.6 },
      { x: -3.4, y: 1.8, z: 1.0, rx: 0.0, ry: 0.18, rz: 0.0, s: 0.5, o: 0.55 },
      { x: -2.4, y: 2.0, z: 1.2, rx: 0.0, ry: 0.15, rz: 0.0, s: 0.55, o: 0.9 },
      { x: 0.0, y: 1.7, z: 1.2, rx: 0.0, ry: 0.0, rz: 0.0, s: 1.55, o: 1.0 },
    ],
  };
  const CAM = [
    { x: 0, y: 0.0, z: 7.0 }, { x: 0, y: 0.0, z: 7.2 }, { x: 0, y: 0.2, z: 6.6 },
    { x: 0, y: 0.0, z: 6.6 }, { x: 0, y: 0.1, z: 6.3 }, { x: 0, y: 0.3, z: 8.0 },
  ];
  const ENV = [
    { glow: 0.5, rot: 0.0 }, { glow: 0.6, rot: 0.1 }, { glow: 0.75, rot: 0.25 },
    { glow: 0.95, rot: 0.42 }, { glow: 0.85, rot: 0.6 }, { glow: 1.25, rot: 0.9 },
  ];

  // live state = animated by GSAP, applied every frame
  const clone = (o) => Object.assign({}, o);
  const S = {
    hero: clone(KEYS.hero[0]), cockpit: clone(KEYS.cockpit[0]),
    floor: clone(KEYS.floor[0]), logo: clone(KEYS.logo[0]),
    cam: clone(CAM[0]), env: clone(ENV[0]),
  };

  // idle motion params
  const idle = {
    hero:    { sp: 0.6, ph: 0.0, amp: 0.05, par: 0.10 },
    cockpit: { sp: 0.7, ph: 1.4, amp: 0.06, par: 0.16 },
    floor:   { sp: 0.5, ph: 2.6, amp: 0.07, par: 0.13 },
    logo:    { sp: 0.9, ph: 0.8, amp: 0.08, par: 0.20 },
  };

  /* ---------------- ScrollTrigger timeline ---------------- */
  function buildTimeline() {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.overlay', start: 'top top', end: 'bottom bottom',
        scrub: prefersReduced ? true : 0.7,
      },
    });
    const N = KEYS.hero.length;
    for (let i = 1; i < N; i++) {
      const t = i - 1;
      tl.to(S.hero,    { ...KEYS.hero[i],    duration: 1, ease: CE }, t);
      tl.to(S.cockpit, { ...KEYS.cockpit[i], duration: 1, ease: CE }, t);
      tl.to(S.floor,   { ...KEYS.floor[i],   duration: 1, ease: CE }, t);
      tl.to(S.logo,    { ...KEYS.logo[i],    duration: 1, ease: CE }, t);
      tl.to(S.cam,     { ...CAM[i],          duration: 1, ease: CE }, t);
      tl.to(S.env,     { ...ENV[i],          duration: 1, ease: CE }, t);
    }
  }

  /* ---------------- Mouse parallax ---------------- */
  const mouse = { tx: 0, ty: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------------- Apply state each frame ---------------- */
  function applyObj(group, s, ip, t) {
    if (!group) return;
    const bob = Math.sin(t * ip.sp + ip.ph) * ip.amp;
    const sway = Math.sin(t * ip.sp * 0.7 + ip.ph) * 0.018;
    group.position.set(s.x + mouse.sx * ip.par, s.y + bob, s.z);
    group.rotation.set(s.rx + sway, s.ry + mouse.sx * 0.05, s.rz + mouse.sy * 0.01);
    group.scale.setScalar(s.s);
    if (group.children.length) setGroupOpacity(group, s.o);
  }

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    mouse.sx += (mouse.tx - mouse.sx) * 0.05;
    mouse.sy += (mouse.ty - mouse.sy) * 0.05;

    applyObj(heroGroup, S.hero, idle.hero, t);
    applyObj(cockpitGroup, S.cockpit, idle.cockpit, t);
    applyObj(floorGroup, S.floor, idle.floor, t);
    applyObj(logoGroup, S.logo, idle.logo, t);
    // logo gently sways to face forward rather than spinning fully
    if (refs.logo) logoGroup.rotation.y = S.logo.ry + Math.sin(t * 0.45) * 0.4 + mouse.sx * 0.06;

    envGroup.rotation.y = S.env.rot + t * 0.015;
    points.rotation.x = t * 0.01;
    keyLight.intensity = 0.8 + S.env.glow * 0.6;
    warm.intensity = 14 + S.env.glow * 16;
    warm2.intensity = 10 + S.env.glow * 12;

    camera.position.x += (S.cam.x + mouse.sx * 0.55 - camera.position.x) * 0.08;
    camera.position.y += (S.cam.y - mouse.sy * 0.4 - camera.position.y) * 0.08;
    camera.position.z += (S.cam.z - camera.position.z) * 0.08;
    camera.lookAt(0, S.cam.y * 0.25, 0);

    renderer.render(scene, camera);
  }
  tick();

  /* ---------------- Resize ---------------- */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  /* ============================================================
     DOM / overlay behaviour
     ============================================================ */
  // lucide icons
  function drawIcons() { if (window.lucide) lucide.createIcons(); }

  // topbar + scroll rail
  const topbar = document.getElementById('topbar');
  const scrollFill = document.getElementById('scrollFill');
  function onScroll() {
    const y = window.scrollY;
    topbar.classList.toggle('scrolled', y > 40);
    const max = document.body.scrollHeight - window.innerHeight;
    if (scrollFill) scrollFill.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // reveal glass blocks
  const blocks = Array.from(document.querySelectorAll('.glass'));
  blocks.forEach((b) => b.classList.add('reveal-init'));
  function revealHero() {
    const first = document.querySelector('.hero .glass');
    if (first) animateIn(first);
  }
  function animateIn(el) {
    if (prefersReduced) { el.classList.remove('reveal-init'); el.style.opacity = 1; el.style.transform = 'none'; return; }
    gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', onStart: () => el.classList.remove('reveal-init') });
    gsap.fromTo(el, { y: 34 }, { y: 0, duration: 0.9, ease: 'power3.out' });
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateIn(e.target);
        if (e.target.querySelector('[data-count]') || e.target.matches('[data-count]')) runCounters(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });
  blocks.forEach((b) => io.observe(b));

  // number counters
  function runCounters(scope) {
    scope.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const comma = el.dataset.comma === '1';
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 1.6, ease: 'power2.out',
        onUpdate: () => {
          let n = Math.round(obj.v);
          el.textContent = prefix + (comma ? n.toLocaleString('en-US') : n) + suffix;
        },
      });
    });
  }

  // smooth-scroll for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  /* ---------------- Boot ---------------- */
  gsap.registerPlugin(ScrollTrigger);
  buildTimeline();
  // DEV: ?pose=N freezes the choreography on panel N for render checks — harmless
  const _pose = new URLSearchParams(location.search).get('pose');
  if (_pose !== null) {
    const n = Math.max(0, Math.min(KEYS.hero.length - 1, parseInt(_pose, 10) || 0));
    ScrollTrigger.getAll().forEach((s) => s.kill());
    Object.assign(S.hero, KEYS.hero[n]); Object.assign(S.cockpit, KEYS.cockpit[n]);
    Object.assign(S.floor, KEYS.floor[n]); Object.assign(S.logo, KEYS.logo[n]);
    Object.assign(S.cam, CAM[n]); Object.assign(S.env, ENV[n]);
  }
  drawIcons();
  onScroll();
  // safety: if the loader manager never fires (e.g. cached), reveal anyway
  setTimeout(() => { if (loaderEl && !loaderEl.classList.contains('done')) { loaderEl.classList.add('done'); revealHero(); } }, 4500);
})();
