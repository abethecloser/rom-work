/* =========================================================
   Quest HQ — Command Center · interactions
   Light theme · orange accent · 3D interactive
   ========================================================= */
(function () {
  "use strict";

  /* -------------------------------------------------------
     1. INLINE SVG ICONS (no external icon API → never errors)
  ------------------------------------------------------- */
  const ICONS = {
    "arrow-right": '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    "arrow-up-right": '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>',
    "check-circle-2": '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
    "shield-check": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "zap": '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    "radar": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/><line x1="12" y1="12" x2="19.5" y2="6.5"/>',
    "database": '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>',
    "users-round": '<path d="M18 21a8 8 0 0 0-12 0"/><circle cx="12" cy="8" r="5"/>',
    "folder-lock": '<path d="M20 11V7a2 2 0 0 0-2-2h-6l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"/><rect x="14" y="13" width="8" height="6" rx="1"/><path d="M16 13v-1.5a2 2 0 0 1 4 0V13"/>',
    "clipboard-list": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8.5 11h.01"/><path d="M12 11h4"/><path d="M8.5 15h.01"/><path d="M12 15h4"/>',
    "layout-panel-left": '<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="8" rx="1"/><rect x="14" y="13" width="7" height="8" rx="1"/>',
    "briefcase": '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    "lock-keyhole": '<circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
    "mail-plus": '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9"/><path d="m22 7-10 5L2 7"/><line x1="19" y1="16" x2="19" y2="22"/><line x1="16" y1="19" x2="22" y2="19"/>',
    "calendar-check": '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/>',
    "trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    "git-branch": '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    "list-checks": '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><line x1="13" y1="6" x2="21" y2="6"/><line x1="13" y1="12" x2="21" y2="12"/><line x1="13" y1="18" x2="21" y2="18"/>',
    "layers": '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    "rocket": '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91 0z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'
  };

  function renderIcons() {
    document.querySelectorAll("[data-lucide]").forEach(function (el) {
      var name = el.getAttribute("data-lucide");
      var paths = ICONS[name];
      if (!paths) return;
      el.innerHTML =
        '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" ' +
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
        'stroke-linejoin="round">' + paths + "</svg>";
    });
  }
  renderIcons();

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------
     2. CURSOR GLOW + pointer tracking
  ------------------------------------------------------- */
  var glow = document.getElementById("cursorGlow");
  var pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, tx: 0, ty: 0 };

  window.addEventListener("pointermove", function (e) {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (glow) {
      glow.style.opacity = "1";
      glow.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    }
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });
  window.addEventListener("pointerleave", function () { if (glow) glow.style.opacity = "0"; });

  var blobs = document.querySelectorAll(".aurora-blob");
  function moveAurora() {
    blobs.forEach(function (b, i) {
      var depth = (i + 1) * 10;
      b.style.marginLeft = pointer.tx * depth + "px";
      b.style.marginTop = pointer.ty * depth + "px";
    });
    requestAnimationFrame(moveAurora);
  }
  if (!reduceMotion) moveAurora();

  var nodes = document.querySelectorAll(".float-node");

  /* -------------------------------------------------------
     3. TOPBAR scroll state + node parallax
  ------------------------------------------------------- */
  var topbar = document.getElementById("topbar");
  window.addEventListener("scroll", function () {
    if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 20);
    nodes.forEach(function (n, i) {
      var d = ((i % 3) + 1) * 6;
      n.style.marginLeft = pointer.tx * d + "px";
    });
  }, { passive: true });

  /* -------------------------------------------------------
     4. TILT cards
  ------------------------------------------------------- */
  if (window.VanillaTilt && !reduceMotion) {
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
      speed: 500, max: 8, glare: true, "max-glare": 0.16, gyroscope: false, scale: 1.01
    });
  }

  /* -------------------------------------------------------
     5. Animated counters (supports comma / prefix / suffix)
  ------------------------------------------------------- */
  function fmt(n, comma) {
    if (comma) return n.toLocaleString("en-US");
    return String(n);
  }
  function animateCounters(scope) {
    scope.querySelectorAll("[data-count]").forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      var end = parseFloat(el.getAttribute("data-count"));
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      var comma = el.getAttribute("data-comma") === "1";
      var dur = 1500, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(end * eased);
        el.textContent = prefix + fmt(val, comma) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* -------------------------------------------------------
     6. GSAP reveal + stagger
  ------------------------------------------------------- */
  if (window.gsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray(".reveal").forEach(function (el) {
      ScrollTrigger.create({
        trigger: el, start: "top 86%", once: true,
        onEnter: function () { el.classList.add("in"); animateCounters(el); }
      });
    });
    [".feature-grid", ".module-grid"].forEach(function (sel) {
      var grid = document.querySelector(sel);
      if (!grid) return;
      gsap.from(grid.children, {
        scrollTrigger: { trigger: grid, start: "top 82%", once: true },
        y: 40, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1
      });
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    animateCounters(document);
  }
  // Hero counters fire immediately (above the fold)
  var hero = document.getElementById("hero");
  if (hero) animateCounters(hero);

  /* -------------------------------------------------------
     7. THREE.JS — interactive 3D core + particle field (light)
  ------------------------------------------------------- */
  var canvas = document.getElementById("bg-canvas");
  if (window.THREE && canvas && !reduceMotion) initThree(canvas);

  function initThree(canvas) {
    var THREE = window.THREE;
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 14;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var group = new THREE.Group();
    // push the core toward the hero (right side, upper area)
    group.position.set(5.5, 1.2, 0);
    scene.add(group);

    // Central orange wireframe "core"
    var coreGeo = new THREE.IcosahedronGeometry(3.4, 1);
    var core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({
      color: 0xed5a1c, wireframe: true, transparent: true, opacity: 0.32
    }));
    group.add(core);

    var inner = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 0), new THREE.MeshBasicMaterial({
      color: 0xff7a3d, wireframe: true, transparent: true, opacity: 0.22
    }));
    group.add(inner);

    // Orange node points on core vertices
    var nodesGeo = new THREE.BufferGeometry();
    nodesGeo.setAttribute("position", new THREE.BufferAttribute(coreGeo.attributes.position.array.slice(), 3));
    var coreNodes = new THREE.Points(nodesGeo, new THREE.PointsMaterial({
      color: 0xed5a1c, size: 0.14, transparent: true, opacity: 0.75
    }));
    group.add(coreNodes);

    // Ambient gray particle field (subtle on white)
    var COUNT = window.innerWidth < 700 ? 500 : 1100;
    var pGeo = new THREE.BufferGeometry();
    var positions = new Float32Array(COUNT * 3);
    for (var i = 0; i < COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 64;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 6;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    var field = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0x8a8f9a, size: 0.05, transparent: true, opacity: 0.5
    }));
    scene.add(field);

    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      // keep the core off-screen-right on narrow layouts
      group.position.x = window.innerWidth < 980 ? 0 : 5.5;
      group.position.y = window.innerWidth < 980 ? 3.5 : 1.2;
    }
    window.addEventListener("resize", onResize);
    onResize();

    var targetRot = { x: 0, y: 0 };
    var clock = new THREE.Clock();
    function tick() {
      var t = clock.getElapsedTime();
      targetRot.y += ((pointer.tx * 0.6) - targetRot.y) * 0.05;
      targetRot.x += ((pointer.ty * 0.4) - targetRot.x) * 0.05;

      group.rotation.y = t * 0.12 + targetRot.y;
      group.rotation.x = targetRot.x;
      inner.rotation.y = -t * 0.25;
      inner.rotation.z = t * 0.1;
      coreNodes.rotation.copy(core.rotation);
      core.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04);

      field.rotation.y = t * 0.02;
      camera.position.x += (pointer.tx * 1.4 - camera.position.x) * 0.03;
      camera.position.y += (-pointer.ty * 1.0 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
  }
})();
