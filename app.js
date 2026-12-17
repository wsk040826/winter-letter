(function () {
  "use strict";

  /* -----------------------------------------------------------
   * 1. Photo Manifest (all 14 optimized photos)
   *    Ordered so the warmest portraits appear prominently first
   * --------------------------------------------------------- */
  const PHOTOS = [
    { id: "02", caption: "夜色与你，都刚刚好", thumb: "photos/thumbs/02.jpg", full: "photos/02.jpg", focusY: 0.36 },
    { id: "05", caption: "冬日里的毛绒绒", thumb: "photos/thumbs/05.jpg", full: "photos/05.jpg", focusY: 0.24 },
    { id: "01", caption: "灯火暖融融的一刻", thumb: "photos/thumbs/01.jpg", full: "photos/01.jpg", focusY: 0.26 },
    { id: "13", caption: "湖畔的粉色暮色", thumb: "photos/thumbs/13.jpg", full: "photos/13.jpg", focusY: 0.30 },
    { id: "08", caption: "眉眼弯弯的温柔", thumb: "photos/thumbs/08.jpg", full: "photos/08.jpg", focusY: 0.32 },
    { id: "11", caption: "藏在紫色花海里", thumb: "photos/thumbs/11.jpg", full: "photos/11.jpg", focusY: 0.28 },
    { id: "03", caption: "晚风轻拂的湖面", thumb: "photos/thumbs/03.jpg", full: "photos/03.jpg", focusY: 0.26 },
    { id: "10", caption: "一起分享的好味道", thumb: "photos/thumbs/10.jpg", full: "photos/10.jpg", focusY: 0.24 },
    { id: "06", caption: "比个耶的好心情", thumb: "photos/thumbs/06.jpg", full: "photos/06.jpg", focusY: 0.34 },
    { id: "09", caption: "风和日丽的水岸", thumb: "photos/thumbs/09.jpg", full: "photos/09.jpg", focusY: 0.35, landscape: true },
    { id: "14", caption: "俏皮可爱的瞬间", thumb: "photos/thumbs/14.jpg", full: "photos/14.jpg", focusY: 0.30 },
    { id: "07", caption: "散步时的微光", thumb: "photos/thumbs/07.jpg", full: "photos/07.jpg", focusY: 0.22 },
    { id: "12", caption: "干净清爽的微笑", thumb: "photos/thumbs/12.jpg", full: "photos/12.jpg", focusY: 0.28 },
    { id: "04", caption: "笑得超开心的一天", thumb: "photos/thumbs/04.jpg", full: "photos/04.jpg", focusY: 0.20 },
  ];

  const WISHES = [
    "圣诞快乐 🎄",
    "平安喜乐 ❄️",
    "岁岁常欢愉 ✨",
    "万事皆胜意 🎀",
    "冬日温暖常伴 💌",
    "永远闪闪发光 🌟",
    "所愿皆如期 🎁",
    "好运撞个满怀 🦌",
    "开心不止今天 💫",
    "Merry Christmas ✨",
  ];

  /* -----------------------------------------------------------
   * 2. DOM References & App State
   * --------------------------------------------------------- */
  const loader = document.getElementById("loader");
  const loaderFill = document.getElementById("loaderFill");
  const stageCard = document.getElementById("stageCard");
  const sceneCanvas = document.getElementById("sceneCanvas");
  const fxCanvas = document.getElementById("fxCanvas");
  const wishLayer = document.getElementById("wishLayer");

  const btnMusic = document.getElementById("btnMusic");
  const btnGesture = document.getElementById("btnGesture");
  const btnGalaxy = document.getElementById("btnGalaxy");
  const btnSnow = document.getElementById("btnSnow");
  const btnBless = document.getElementById("btnBless");
  const btnDemo = document.getElementById("btnDemo");
  const btnPrev = document.getElementById("btnPrev");
  const btnView = document.getElementById("btnView");
  const btnNext = document.getElementById("btnNext");

  const lightbox = document.getElementById("lightbox");
  const lbCard = document.getElementById("lbCard");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbCounter = document.getElementById("lbCounter");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  const lbDots = document.getElementById("lbDots");

  const blessModal = document.getElementById("blessModal");
  const btnMoreWish = document.getElementById("btnMoreWish");
  const btnCloseBless = document.getElementById("btnCloseBless");

  const gestureHud = document.getElementById("gestureHud");
  const gestureVideo = document.getElementById("gestureVideo");
  const gestureStatus = document.getElementById("gestureStatus");
  const toastEl = document.getElementById("toast");

  const state = {
    galaxy: false,
    galaxyMix: 0,
    snowSwirl: false,
    demo: false,
    demoTimer: 0,
    demoStep: 0,
    currentIndex: 0,
    lightboxOpen: false,
    rotY: 0,
    rotVelocity: 0.0028,
    targetRotY: null,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragLastX: 0,
    dragMoved: false,
    highlightIdx: -1,
    highlightTimer: 0,
    musicPlaying: false,
    gestureActive: false,
  };

  let toastTimeout = null;
  function showToast(msg, duration = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("show"), duration);
  }

  /* -----------------------------------------------------------
   * 3. Ambient 2D Snowflakes & Sparkles Overlay (crisp on pink)
   * --------------------------------------------------------- */
  const fxCtx = fxCanvas.getContext("2d");
  let fxW = 1, fxH = 1, fxDpr = 1;
  const ambientFlakes = [];
  const ambientStars = [];

  function initAmbientFX() {
    for (let i = 0; i < 18; i++) {
      ambientFlakes.push({
        x: Math.random(),
        y: Math.random(),
        r: 4 + Math.random() * 10,
        speedY: 0.00025 + Math.random() * 0.00045,
        speedX: (Math.random() - 0.5) * 0.00022,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        alpha: 0.35 + Math.random() * 0.48,
      });
    }
    for (let i = 0; i < 42; i++) {
      ambientStars.push({
        x: Math.random(),
        y: Math.random() * 0.92,
        r: 1 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.04,
      });
    }
  }

  function drawSnowflakeGlyph(ctx, x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.28, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.28, -r * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateAmbientFX(time) {
    fxCtx.clearRect(0, 0, fxW, fxH);
    const swirlBoost = state.snowSwirl ? 3.2 : 1.0;

    for (const s of ambientStars) {
      const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.speed * 0.06 + s.phase));
      fxCtx.fillStyle = `rgba(255, 255, 255, ${a})`;
      fxCtx.beginPath();
      fxCtx.arc(s.x * fxW, s.y * fxH, s.r, 0, Math.PI * 2);
      fxCtx.fill();
    }

    for (const f of ambientFlakes) {
      f.y += f.speedY * swirlBoost;
      f.x += (f.speedX + Math.sin(time * 0.001 + f.rot) * 0.00018) * swirlBoost;
      if (state.snowSwirl) f.x += 0.0014;
      f.rot += f.rotSpeed * swirlBoost;
      if (f.y > 1.06) { f.y = -0.06; f.x = Math.random(); }
      if (f.x > 1.06) f.x = -0.06;
      if (f.x < -0.06) f.x = 1.06;
      drawSnowflakeGlyph(fxCtx, f.x * fxW, f.y * fxH, f.r, f.rot, f.alpha);
    }
  }

  /* -----------------------------------------------------------
   * 4. Three.js 3D Christmas Tree Scene
   * --------------------------------------------------------- */
  const renderer = new THREE.WebGLRenderer({
    canvas: sceneCanvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.45, 12.0);
  camera.lookAt(0, 0.68, 0);

  // Rich studio lighting for deep emerald, crimson velvet, and glossy gold
  const ambientLight = new THREE.AmbientLight(0xfff5f8, 0.62);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff3d6, 1.18);
  keyLight.position.set(4.5, 8.5, 7.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffbfd8, 0.58);
  rimLight.position.set(-5.5, 4.0, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xffe09e, 0.72, 16);
  fillLight.position.set(0, 4.2, 3.8);
  scene.add(fillLight);

  // Master rotating group for the entire tree & ornaments & photos
  const treeGroup = new THREE.Group();
  treeGroup.position.y = -0.15;
  scene.add(treeGroup);

  // Helper: create soft radial glow sprite texture
  function makeGlowTexture(inner, mid, outer, size = 128) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }

  // Helper: create fluffy, textured pine-needle bough tuft sprite
  function makePineTexture(size = 64) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2, cy = size / 2;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, cx * 0.78);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.45, "rgba(210,235,220,0.68)");
    g.addColorStop(1, "rgba(180,220,195,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, cx * 0.78, 0, Math.PI * 2);
    ctx.fill();
    // crisp radiating evergreen needle strokes
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.18;
      const len = cx * (0.58 + (i % 3) * 0.15);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.92)" : "rgba(200,230,212,0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  // Soft snowy mist beneath the tree
  const groundTex = makeGlowTexture("rgba(255,255,255,0.92)", "rgba(255,244,249,0.52)", "rgba(255,240,246,0)", 256);
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 7.6),
    new THREE.MeshBasicMaterial({ map: groundTex, transparent: true, depthWrite: false, opacity: 0.9 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -1.78;
  treeGroup.add(groundMesh);

  // Tree geometry parameters
  const TREE_BOTTOM = -1.62;
  const TREE_TOP = 3.68;
  const TREE_HEIGHT = TREE_TOP - TREE_BOTTOM;
  const TREE_MAX_R = 2.08;

  function treeRadiusAt(t) {
    // t = 0 at bottom, 1 at top; gentle tiered evergreen flare
    const base = Math.pow(1 - t, 0.92) * TREE_MAX_R;
    const tier = 1 + 0.085 * Math.sin(t * Math.PI * 10);
    return Math.max(0.02, base * tier);
  }

  // Inner deep shadow core cone (opaque so front pine tufts depth-test cleanly over it!)
  const coreGeo = new THREE.ConeGeometry(TREE_MAX_R * 0.62, TREE_HEIGHT * 0.90, 24, 8, false);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x042614,
  });
  const coreCone = new THREE.Mesh(coreGeo, coreMat);
  coreCone.position.y = TREE_BOTTOM + TREE_HEIGHT * 0.45;
  coreCone.renderOrder = 0;
  treeGroup.add(coreCone);

  /* --- Lush Pine Foliage Particle System --- */
  const PINE_COUNT = 8200;
  const pinePos = new Float32Array(PINE_COUNT * 3);
  const pineTreePos = new Float32Array(PINE_COUNT * 3);
  const pineGalaxyPos = new Float32Array(PINE_COUNT * 3);
  const pineColors = new Float32Array(PINE_COUNT * 3);

  const greenPalette = [
    new THREE.Color(0x032613),
    new THREE.Color(0x063b1f),
    new THREE.Color(0x0a522c),
    new THREE.Color(0x0e6b3a),
    new THREE.Color(0x148248),
    new THREE.Color(0x074223),
  ];

  for (let i = 0; i < PINE_COUNT; i++) {
    // Bias slightly toward lower/wider portion for uniform surface density
    const t = 1 - Math.sqrt(Math.random());
    const y = TREE_BOTTOM + t * TREE_HEIGHT;
    const maxR = treeRadiusAt(t);
    const shellBias = 0.56 + 0.50 * Math.pow(Math.random(), 0.42);
    const r = maxR * shellBias;
    const angle = Math.random() * Math.PI * 2;
    // Organic evergreen bough clusters & subtle downward droop
    const branchWave = 0.08 * Math.sin(angle * 7 + t * 14);
    const droop = (-0.18 + branchWave) * (r / TREE_MAX_R);

    const tx = Math.cos(angle) * r;
    const ty = y + droop;
    const tz = Math.sin(angle) * r;

    pineTreePos[i * 3] = tx;
    pineTreePos[i * 3 + 1] = ty;
    pineTreePos[i * 3 + 2] = tz;

    // Galaxy spiral target (wide luminous starry ring behind/around polaroids)
    const arm = i % 3;
    const gDist = 1.6 + Math.pow(Math.random(), 0.78) * 5.8;
    const gAngle = gDist * 1.05 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.7;
    const gY = 0.85 + (Math.random() - 0.5) * (2.6 - gDist * 0.16);
    pineGalaxyPos[i * 3] = Math.cos(gAngle) * gDist;
    pineGalaxyPos[i * 3 + 1] = gY;
    pineGalaxyPos[i * 3 + 2] = Math.sin(gAngle) * gDist;

    pinePos[i * 3] = tx;
    pinePos[i * 3 + 1] = ty;
    pinePos[i * 3 + 2] = tz;

    // Deeper green inside, rich emerald highlights on outer tips, tiny frost specks
    const c = greenPalette[Math.floor(Math.random() * greenPalette.length)].clone();
    if (shellBias > 0.90 && Math.random() > 0.48) c.offsetHSL(0.01, 0.08, 0.09);
    if (shellBias < 0.70) c.multiplyScalar(0.68);
    if (Math.random() > 0.96) c.setHex(0xc8f0da);
    pineColors[i * 3] = c.r;
    pineColors[i * 3 + 1] = c.g;
    pineColors[i * 3 + 2] = c.b;
  }

  const pineGeo = new THREE.BufferGeometry();
  pineGeo.setAttribute("position", new THREE.BufferAttribute(pinePos, 3));
  pineGeo.setAttribute("color", new THREE.BufferAttribute(pineColors, 3));
  const pineMat = new THREE.PointsMaterial({
    size: 0.34,
    map: makePineTexture(64),
    vertexColors: true,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
    alphaTest: 0.04,
  });
  const pinePoints = new THREE.Points(pineGeo, pineMat);
  pinePoints.renderOrder = 2;
  treeGroup.add(pinePoints);

  /* --- Twinkling Fairy Lights --- */
  const LIGHT_COUNT = 260;
  const lightPos = new Float32Array(LIGHT_COUNT * 3);
  const lightTreePos = new Float32Array(LIGHT_COUNT * 3);
  const lightGalaxyPos = new Float32Array(LIGHT_COUNT * 3);
  const lightColors = new Float32Array(LIGHT_COUNT * 3);
  const lightPalette = [0xfff2b2, 0xffd76a, 0xffffff, 0xffcfe0, 0xffe8a3];

  for (let i = 0; i < LIGHT_COUNT; i++) {
    const t = 1 - Math.sqrt(Math.random() * 0.96 + 0.02);
    const y = TREE_BOTTOM + t * TREE_HEIGHT;
    const r = treeRadiusAt(t) * (0.94 + Math.random() * 0.14);
    const a = Math.random() * Math.PI * 2;
    lightTreePos[i * 3] = Math.cos(a) * r;
    lightTreePos[i * 3 + 1] = y;
    lightTreePos[i * 3 + 2] = Math.sin(a) * r;

    const ga = Math.random() * Math.PI * 2;
    const gd = 1.2 + Math.random() * 6.0;
    lightGalaxyPos[i * 3] = Math.cos(ga) * gd;
    lightGalaxyPos[i * 3 + 1] = 0.95 + (Math.random() - 0.5) * 3.8;
    lightGalaxyPos[i * 3 + 2] = Math.sin(ga) * gd;

    lightPos[i * 3] = lightTreePos[i * 3];
    lightPos[i * 3 + 1] = lightTreePos[i * 3 + 1];
    lightPos[i * 3 + 2] = lightTreePos[i * 3 + 2];

    const c = new THREE.Color(lightPalette[i % lightPalette.length]);
    lightColors[i * 3] = c.r;
    lightColors[i * 3 + 1] = c.g;
    lightColors[i * 3 + 2] = c.b;
  }

  const lightGeo = new THREE.BufferGeometry();
  lightGeo.setAttribute("position", new THREE.BufferAttribute(lightPos, 3));
  lightGeo.setAttribute("color", new THREE.BufferAttribute(lightColors, 3));
  const lightMat = new THREE.PointsMaterial({
    size: 0.22,
    map: makeGlowTexture("rgba(255,255,255,1)", "rgba(255,244,200,0.65)", "rgba(255,244,200,0)", 64),
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fairyLights = new THREE.Points(lightGeo, lightMat);
  treeGroup.add(fairyLights);

  /* --- Dual Spiraling Satin Ribbons (Gold & Crimson Red) --- */
  function createSpiralRibbon(opts) {
    const {
      turns,
      phase,
      tStart,
      tEnd,
      widthBottom,
      widthTop,
      rOffset,
      color,
      emissive,
      segments = 240,
    } = opts;
    const positions = [];
    const normals = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const t = tStart + (tEnd - tStart) * u;
      const angle = phase + u * Math.PI * 2 * turns;
      const r = treeRadiusAt(t) * (1.03 + rOffset) + (1 - u) * 0.14;
      const y = TREE_BOTTOM + t * TREE_HEIGHT;
      const w = widthBottom + (widthTop - widthBottom) * u;

      const nx = Math.cos(angle);
      const nz = Math.sin(angle);
      const cx = nx * r;
      const cz = nz * r;

      // Tilt ribbon slightly along cone slope
      const tilt = 0.28;
      positions.push(cx + nx * w * tilt, y - w * 0.5, cz + nz * w * tilt);
      positions.push(cx - nx * w * tilt, y + w * 0.5, cz - nz * w * tilt);

      normals.push(nx, 0.3, nz);
      normals.push(nx, 0.3, nz);

      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2);
        indices.push(a + 1, a + 3, a + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhongMaterial({
      color,
      emissive,
      emissiveIntensity: 0.2,
      specular: color === 0xb8122d ? 0x9e3b4c : 0xd4b472,
      shininess: 36,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });
    return new THREE.Mesh(geo, mat);
  }

  const goldRibbon = createSpiralRibbon({
    turns: 5.2,
    phase: -0.5,
    tStart: 0.05,
    tEnd: 0.88,
    widthBottom: 0.16,
    widthTop: 0.05,
    rOffset: 0.06,
    color: 0xe6be63,
    emissive: 0x6e4b08,
  });
  const redRibbon = createSpiralRibbon({
    turns: 4.3,
    phase: 2.35,
    tStart: 0.09,
    tEnd: 0.91,
    widthBottom: 0.12,
    widthTop: 0.04,
    rOffset: 0.095,
    color: 0xb8122d,
    emissive: 0x4a030f,
  });
  treeGroup.add(goldRibbon, redRibbon);

  /* --- Top Glowing 3D Golden Star --- */
  function createStarMesh(outerR, innerR, depth) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.55,
      bevelSize: depth * 0.45,
      bevelSegments: 2,
    });
    geo.center();
    const mat = new THREE.MeshPhongMaterial({
      color: 0xffd966,
      emissive: 0xc4820e,
      emissiveIntensity: 0.35,
      specular: 0xffffff,
      shininess: 110,
    });
    return new THREE.Mesh(geo, mat);
  }

  const starGroup = new THREE.Group();
  starGroup.position.set(0, TREE_TOP + 0.18, 0);
  const topStar = createStarMesh(0.42, 0.19, 0.1);
  starGroup.add(topStar);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,244,180,0.72)", "rgba(255,212,102,0.22)", "rgba(255,212,102,0)", 128),
      transparent: true,
      depthWrite: false,
    })
  );
  starHalo.scale.set(2.1, 2.1, 1);
  starGroup.add(starHalo);
  treeGroup.add(starGroup);

  /* --- Glossy 3D Christmas Ornaments --- */
  const ornaments = [];
  const ornamentGeo = new THREE.SphereGeometry(1, 20, 16);
  const ornamentDefs = [
    { color: 0xb8102c, emissive: 0x3b030c, specular: 0xffd0d8, shininess: 110 }, // ruby red
    { color: 0xfbf4e6, emissive: 0x3d342b, specular: 0xffffff, shininess: 95 },  // pearl white
    { color: 0xe6b84c, emissive: 0x5c3c06, specular: 0xfff5d6, shininess: 120 }, // champagne gold
    { color: 0x168a72, emissive: 0x052b23, specular: 0xb8fff0, shininess: 100 }, // mint teal
  ];
  const ornamentMats = ornamentDefs.map((d) => new THREE.MeshPhongMaterial(d));

  for (let i = 0; i < 38; i++) {
    const t = 0.05 + (i / 38) * 0.80;
    const angle = i * 2.39996 + 0.9; // golden angle
    const r = treeRadiusAt(t) * (0.98 + (i % 3) * 0.035);
    const y = TREE_BOTTOM + t * TREE_HEIGHT;
    const radius = (0.085 + (i % 4) * 0.024) * (1.12 - t * 0.38);
    const matIdx = i % 7 === 0 ? 3 : i % 3;
    const mesh = new THREE.Mesh(ornamentGeo, ornamentMats[matIdx]);
    mesh.scale.setScalar(radius);

    const treeP = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const ga = Math.random() * Math.PI * 2;
    const gd = 2.0 + Math.random() * 4.5;
    const galP = new THREE.Vector3(Math.cos(ga) * gd, 0.9 + (Math.random() - 0.5) * 3.0, Math.sin(ga) * gd);

    mesh.position.copy(treeP);
    mesh.userData = { treeP, galP, baseScale: radius, phase: Math.random() * Math.PI * 2 };
    treeGroup.add(mesh);
    ornaments.push(mesh);
  }

  /* --- Wrapped Gift Boxes around the Tree Base --- */
  const giftsGroup = new THREE.Group();
  function createGiftBox(w, h, d, boxColor, ribbonColor) {
    const g = new THREE.Group();
    const boxMat = new THREE.MeshPhongMaterial({ color: boxColor, specular: 0x444444, shininess: 35 });
    const ribMat = new THREE.MeshPhongMaterial({ color: ribbonColor, specular: 0xfff0cc, shininess: 90 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    g.add(box);
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h + 0.025, w * 0.22), ribMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h + 0.025, d + 0.02), ribMat);
    g.add(rib1, rib2);
    // Cute ribbon bow loops
    const bowGeo = new THREE.TorusGeometry(w * 0.14, w * 0.04, 8, 16);
    const bow1 = new THREE.Mesh(bowGeo, ribMat);
    bow1.position.set(-w * 0.11, h * 0.52, 0);
    bow1.rotation.set(0.3, 0.4, 0.5);
    const bow2 = new THREE.Mesh(bowGeo, ribMat);
    bow2.position.set(w * 0.11, h * 0.52, 0);
    bow2.rotation.set(0.3, -0.4, -0.5);
    g.add(bow1, bow2);
    return g;
  }

  const giftSpecs = [
    { angle: -0.98, r: 2.15, w: 0.56, h: 0.50, d: 0.52, c: 0xd9a85b, rc: 0xfff3d4 },
    { angle: -1.35, r: 2.38, w: 0.42, h: 0.38, d: 0.40, c: 0xe6be78, rc: 0xc91b3c },
    { angle: -0.42, r: 2.05, w: 0.40, h: 0.34, d: 0.38, c: 0x0e6b43, rc: 0xf5d68a },
    { angle: 0.18, r: 2.12, w: 0.48, h: 0.42, d: 0.44, c: 0xbd1e3b, rc: 0xfff0d4 },
    { angle: 0.85, r: 2.22, w: 0.60, h: 0.54, d: 0.54, c: 0x0d7247, rc: 0xf5d68a },
    { angle: 1.38, r: 2.16, w: 0.38, h: 0.36, d: 0.36, c: 0xc41e3a, rc: 0xf5d68a },
    { angle: 2.15, r: 2.08, w: 0.50, h: 0.44, d: 0.46, c: 0xd9a85b, rc: 0xc41e3a },
    { angle: 2.95, r: 2.18, w: 0.54, h: 0.48, d: 0.50, c: 0x0f6e45, rc: 0xfff0d4 },
    { angle: -2.25, r: 2.14, w: 0.46, h: 0.40, d: 0.42, c: 0xc41e3a, rc: 0xf5d68a },
  ];
  giftSpecs.forEach((gs) => {
    const box = createGiftBox(gs.w, gs.h, gs.d, gs.c, gs.rc);
    box.position.set(Math.sin(gs.angle) * gs.r, TREE_BOTTOM - 0.14 + gs.h * 0.5, Math.cos(gs.angle) * gs.r);
    box.rotation.y = gs.angle * 0.7;
    giftsGroup.add(box);
  });
  // A few tiny loose baubles resting on the snow near the gifts
  [
    { x: 1.12, z: 1.75, r: 0.12, m: 0 },
    { x: 1.30, z: 1.62, r: 0.08, m: 0 },
    { x: 0.62, z: 1.88, r: 0.085, m: 3 },
  ].forEach((b) => {
    const m = new THREE.Mesh(ornamentGeo, ornamentMats[b.m]);
    m.scale.setScalar(b.r);
    m.position.set(b.x, TREE_BOTTOM - 0.14 + b.r, b.z);
    giftsGroup.add(m);
  });
  treeGroup.add(giftsGroup);

  /* --- 14 3D Polaroid Photo Frames --- */
  const polaroids = [];
  const polaroidClickables = [];

  function renderPolaroidTexture(img, caption, focusY = 0.28) {
    const cw = 360, ch = 448;
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");

    // Warm Instax paper background
    ctx.fillStyle = "#fffdfb";
    ctx.fillRect(0, 0, cw, ch);

    // Subtle paper edge highlight
    ctx.strokeStyle = "rgba(180, 150, 160, 0.28)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, cw - 4, ch - 4);

    // Photo area
    const pad = 20;
    const pw = cw - pad * 2;
    const ph = 342;

    if (img) {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const scale = Math.max(pw / iw, ph / ih);
      const sw = pw / scale;
      const sh = ph / scale;
      const sx = (iw - sw) * 0.5;
      const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * focusY));
      ctx.drawImage(img, sx, sy, sw, sh, pad, pad, pw, ph);
    } else {
      ctx.fillStyle = "#f4dce6";
      ctx.fillRect(pad, pad, pw, ph);
    }

    // Thin inner recess border around photo
    ctx.strokeStyle = "rgba(60, 30, 42, 0.12)";
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, pw, ph);

    // Subtle handwritten caption on bottom chin
    ctx.fillStyle = "#6e4e5b";
    ctx.font = '19px "Songti SC", "STSong", "Microsoft YaHei", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(caption, cw / 2, pad + ph + (ch - pad - ph) * 0.52);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  function createPolaroidBackTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff7fa";
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = "rgba(180, 120, 145, 0.32)";
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 232, 296);
    ctx.fillStyle = "rgba(155, 29, 78, 0.36)";
    ctx.font = "44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", 128, 148);
    ctx.font = "13px Georgia, serif";
    ctx.fillText("WINTER LETTER", 128, 192);
    return new THREE.CanvasTexture(c);
  }

  const polaroidBackTex = createPolaroidBackTexture();
  const shadowCardTex = makeGlowTexture("rgba(10,35,20,0.42)", "rgba(10,35,20,0.18)", "rgba(10,35,20,0)", 64);

  // Carefully balanced 3D spiral slots so ~7-8 show on the front view (like the screenshot)
  // and all 14 are evenly spaced around the tree with zero overlap.
  // Ordered front-heavy first for instant visual magic.
  const POLAROID_SLOTS = [
    { t: 0.72, angle: -0.48, tilt: 0.05 },   // 01 upper left front
    { t: 0.67, angle: 0.42, tilt: -0.07 },   // 02 upper right front
    { t: 0.54, angle: -0.82, tilt: -0.04 },  // 03 mid-upper left front
    { t: 0.47, angle: 0.68, tilt: 0.07 },    // 04 mid-upper right front
    { t: 0.35, angle: -0.92, tilt: 0.06 },   // 05 mid-lower left front
    { t: 0.28, angle: 0.72, tilt: -0.06 },   // 06 mid-lower right front
    { t: 0.16, angle: -0.74, tilt: -0.06 },  // 07 bottom left front
    { t: 0.10, angle: 0.58, tilt: 0.04 },    // 08 bottom right front
    // Side & back 6 photos so rotating reveals the rest seamlessly
    { t: 0.62, angle: 2.15, tilt: 0.06 },    // 09 upper back-right
    { t: 0.56, angle: -2.28, tilt: -0.06 },  // 10 upper back-left
    { t: 0.40, angle: 3.12, tilt: 0.05 },    // 11 mid back center
    { t: 0.32, angle: 2.02, tilt: -0.05 },   // 12 mid-lower back-right
    { t: 0.23, angle: -2.18, tilt: 0.06 },   // 13 lower back-left
    { t: 0.14, angle: 3.05, tilt: -0.05 },   // 14 bottom back center
  ];

  const cardGeo = new THREE.PlaneGeometry(0.68, 0.85);
  const backMat = new THREE.MeshBasicMaterial({ map: polaroidBackTex });
  const shadowGeo = new THREE.PlaneGeometry(0.84, 1.0);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowCardTex, transparent: true, depthWrite: false });

  let loadedCount = 0;
  function onPhotoLoaded() {
    loadedCount++;
    const pct = Math.min(100, Math.round(18 + (loadedCount / PHOTOS.length) * 82));
    loaderFill.style.width = pct + "%";
    if (loadedCount >= PHOTOS.length) {
      setTimeout(() => loader.classList.add("fade-out"), 240);
    }
  }
  // Safety fallback in case a single image takes long
  setTimeout(() => loader.classList.add("fade-out"), 3800);

  PHOTOS.forEach((photo, idx) => {
    const slot = POLAROID_SLOTS[idx];
    const holder = new THREE.Group();

    const frontMat = new THREE.MeshBasicMaterial({
      map: renderPolaroidTexture(null, photo.caption, photo.focusY),
    });
    const frontMesh = new THREE.Mesh(cardGeo, frontMat);
    frontMesh.userData.photoIndex = idx;
    holder.add(frontMesh);

    const backMesh = new THREE.Mesh(cardGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -0.008;
    holder.add(backMesh);

    const dropShadow = new THREE.Mesh(shadowGeo, shadowMat);
    dropShadow.position.set(0.02, -0.04, -0.03);
    holder.add(dropShadow);

    // Tree position
    const r = treeRadiusAt(slot.t) * 1.16 + 0.12;
    const y = TREE_BOTTOM + slot.t * TREE_HEIGHT;
    const treePos = new THREE.Vector3(Math.sin(slot.angle) * r, y, Math.cos(slot.angle) * r);
    const treeRot = new THREE.Euler(-0.16, slot.angle, slot.tilt, "YXZ");

    // Galaxy carousel position (even 14-photo ring facing outward)
    const gAngle = (idx / PHOTOS.length) * Math.PI * 2;
    const gR = 3.85;
    const gY = 0.92 + Math.sin(idx * 1.4) * 0.42;
    const galPos = new THREE.Vector3(Math.sin(gAngle) * gR, gY, Math.cos(gAngle) * gR);
    const galRot = new THREE.Euler(0, gAngle, (idx % 2 === 0 ? 1 : -1) * 0.04, "YXZ");

    holder.position.copy(treePos);
    holder.rotation.copy(treeRot);
    holder.userData = {
      idx,
      treePos,
      treeRot,
      galPos,
      galRot,
      treeAngle: slot.angle,
      galAngle: gAngle,
      dropShadow,
      baseScale: 0.96 + (1 - slot.t) * 0.14,
      phase: idx * 0.7,
    };
    holder.scale.setScalar(holder.userData.baseScale);

    treeGroup.add(holder);
    polaroids.push(holder);
    polaroidClickables.push(frontMesh);

    // Load thumbnail image asynchronously
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const oldTex = frontMat.map;
      frontMat.map = renderPolaroidTexture(img, photo.caption, photo.focusY);
      frontMat.needsUpdate = true;
      if (oldTex) oldTex.dispose();
      onPhotoLoaded();
    };
    img.onerror = onPhotoLoaded;
    img.src = photo.thumb;
  });

  /* --- 3D Swirling Snow Particles --- */
  const SNOW_COUNT = 320;
  const snowPos = new Float32Array(SNOW_COUNT * 3);
  const snowSpeeds = new Float32Array(SNOW_COUNT);
  for (let i = 0; i < SNOW_COUNT; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 14;
    snowPos[i * 3 + 1] = Math.random() * 11 - 3.5;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    snowSpeeds[i] = 0.008 + Math.random() * 0.018;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    size: 0.14,
    map: makeGlowTexture("rgba(255,255,255,1)", "rgba(255,255,255,0.65)", "rgba(255,255,255,0)", 64),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  scene.add(snowPoints);

  /* --- Resize Handling --- */
  function handleResize() {
    const rect = stageCard.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Frame the tree nicely on both narrow phones and wider tablets/desktops
    const dist = camera.aspect < 0.62 ? 13.8 : camera.aspect < 0.78 ? 12.6 : camera.aspect > 1.05 ? 10.8 : 11.6;
    camera.position.z = dist;
    camera.updateProjectionMatrix();

    fxDpr = Math.min(window.devicePixelRatio || 1, 2);
    fxW = w;
    fxH = h;
    fxCanvas.width = Math.floor(w * fxDpr);
    fxCanvas.height = Math.floor(h * fxDpr);
    fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
  }
  window.addEventListener("resize", handleResize);
  initAmbientFX();
  handleResize();

  /* -----------------------------------------------------------
   * 5. Pointer Drag Rotation & Raycast Click on Polaroids
   * --------------------------------------------------------- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function shortestAngleDiff(from, to) {
    let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function focusPhotoOnTree(idx, openAfter = false) {
    state.currentIndex = ((idx % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
    const p = polaroids[state.currentIndex];
    const desiredAngle = state.galaxy ? -p.userData.galAngle : -p.userData.treeAngle;
    state.targetRotY = state.rotY + shortestAngleDiff(state.rotY, desiredAngle);
    state.highlightIdx = state.currentIndex;
    state.highlightTimer = 110;
    if (openAfter) openLightbox(state.currentIndex);
  }

  stageCard.addEventListener("pointerdown", (e) => {
    state.isDragging = true;
    state.dragMoved = false;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragLastX = e.clientX;
    state.targetRotY = null;
    if (state.demo) toggleDemo(false);
    stageCard.setPointerCapture(e.pointerId);
  });

  stageCard.addEventListener("pointermove", (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.dragLastX;
    state.dragLastX = e.clientX;
    if (Math.hypot(e.clientX - state.dragStartX, e.clientY - state.dragStartY) > 8) {
      state.dragMoved = true;
    }
    state.rotY += dx * 0.0085;
    state.rotVelocity = dx * 0.0085;
  });

  stageCard.addEventListener("pointerup", (e) => {
    if (!state.isDragging) return;
    state.isDragging = false;
    if (!state.dragMoved) {
      // Check if user tapped a polaroid frame
      const rect = sceneCanvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(polaroidClickables, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.photoIndex;
        focusPhotoOnTree(hitIdx, true);
      }
    }
  });

  stageCard.addEventListener("pointercancel", () => {
    state.isDragging = false;
  });

  /* -----------------------------------------------------------
   * 6. Lightbox Photo Viewer
   * --------------------------------------------------------- */
  PHOTOS.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "lb-dot";
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      showLightboxPhoto(i);
    });
    lbDots.appendChild(dot);
  });

  function showLightboxPhoto(idx) {
    state.currentIndex = ((idx % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
    const photo = PHOTOS[state.currentIndex];
    lbCard.classList.add("switching");

    const preload = new Image();
    preload.onload = () => {
      lbImg.src = photo.full;
      lbImg.classList.toggle("is-landscape", !!photo.landscape);
      lbImg.style.objectPosition = `center ${Math.round((photo.focusY || 0.28) * 100)}%`;
      lbCaption.textContent = photo.caption;
      lbCounter.textContent = `${String(state.currentIndex + 1).padStart(2, "0")} / ${PHOTOS.length}`;
      lbCard.classList.remove("switching");
    };
    preload.onerror = () => {
      lbImg.src = photo.thumb;
      lbCard.classList.remove("switching");
    };
    preload.src = photo.full;

    Array.from(lbDots.children).forEach((d, i) => {
      d.classList.toggle("active", i === state.currentIndex);
    });
    focusPhotoOnTree(state.currentIndex, false);
  }

  function openLightbox(idx) {
    state.lightboxOpen = true;
    lightbox.classList.remove("hidden");
    showLightboxPhoto(idx);
  }

  function closeLightbox() {
    state.lightboxOpen = false;
    lightbox.classList.add("hidden");
  }

  // Tap card or backdrop to close
  let lbTouchStartX = 0, lbTouchStartY = 0;
  lightbox.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      lbTouchStartX = e.touches[0].clientX;
      lbTouchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  lightbox.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - lbTouchStartX;
    const dy = e.changedTouches[0].clientY - lbTouchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      showLightboxPhoto(state.currentIndex + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || lbCard.contains(e.target)) {
      closeLightbox();
    }
  });
  lbPrev.addEventListener("click", (e) => {
    e.stopPropagation();
    showLightboxPhoto(state.currentIndex - 1);
  });
  lbNext.addEventListener("click", (e) => {
    e.stopPropagation();
    showLightboxPhoto(state.currentIndex + 1);
  });

  window.addEventListener("keydown", (e) => {
    if (state.lightboxOpen) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showLightboxPhoto(state.currentIndex - 1);
      else if (e.key === "ArrowRight") showLightboxPhoto(state.currentIndex + 1);
    } else if (!blessModal.classList.contains("hidden") && e.key === "Escape") {
      blessModal.classList.add("hidden");
    }
  });

  /* -----------------------------------------------------------
   * 7. Controls: Galaxy, Snow Swirl, Blessings, Demo, Prev/Next
   * --------------------------------------------------------- */
  function toggleGalaxy(force) {
    state.galaxy = typeof force === "boolean" ? force : !state.galaxy;
    btnGalaxy.classList.toggle("active", state.galaxy);
    btnGalaxy.setAttribute("aria-pressed", String(state.galaxy));
    btnGalaxy.textContent = state.galaxy ? "聚拢圣诞树" : "展开星河";
    state.targetRotY = null;
    if (state.galaxy) state.rotVelocity = 0.012;
  }

  function toggleSnow(force) {
    state.snowSwirl = typeof force === "boolean" ? force : !state.snowSwirl;
    btnSnow.classList.toggle("active", state.snowSwirl);
    btnSnow.setAttribute("aria-pressed", String(state.snowSwirl));
    if (state.snowSwirl) showToast("旋转风雪已开启 ❄️");
  }

  function spawnWishes(count = 7) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const tag = document.createElement("div");
        tag.className = "wish-tag";
        tag.textContent = WISHES[Math.floor(Math.random() * WISHES.length)];
        tag.style.left = (8 + Math.random() * 68) + "%";
        tag.style.animationDuration = (4.4 + Math.random() * 1.8) + "s";
        wishLayer.appendChild(tag);
        setTimeout(() => tag.remove(), 6500);
      }, i * 240);
    }
    playChime();
  }

  function toggleDemo(force) {
    state.demo = typeof force === "boolean" ? force : !state.demo;
    btnDemo.classList.toggle("active", state.demo);
    btnDemo.setAttribute("aria-pressed", String(state.demo));
    btnDemo.textContent = state.demo ? "停止演示" : "演示";
    state.demoTimer = 0;
    state.demoStep = 0;
    if (state.demo) {
      showToast("开始自动演示 ✨");
      spawnWishes(5);
    }
  }

  btnGalaxy.addEventListener("click", () => toggleGalaxy());
  btnSnow.addEventListener("click", () => toggleSnow());
  btnBless.addEventListener("click", () => {
    spawnWishes(8);
    blessModal.classList.remove("hidden");
  });
  btnMoreWish.addEventListener("click", () => {
    spawnWishes(9);
  });
  btnCloseBless.addEventListener("click", () => {
    blessModal.classList.add("hidden");
  });
  blessModal.addEventListener("click", (e) => {
    if (e.target === blessModal) blessModal.classList.add("hidden");
  });
  btnDemo.addEventListener("click", () => toggleDemo());

  btnPrev.addEventListener("click", () => {
    if (state.lightboxOpen) showLightboxPhoto(state.currentIndex - 1);
    else focusPhotoOnTree(state.currentIndex - 1, false);
  });
  btnNext.addEventListener("click", () => {
    if (state.lightboxOpen) showLightboxPhoto(state.currentIndex + 1);
    else focusPhotoOnTree(state.currentIndex + 1, false);
  });
  btnView.addEventListener("click", () => {
    openLightbox(state.currentIndex);
  });

  /* -----------------------------------------------------------
   * 8. Built-in Web Audio Christmas Music Box (zero MP3 needed)
   * --------------------------------------------------------- */
  let audioCtx = null;
  let musicTimer = null;
  let noteStep = 0;

  // Gentle music box medley: "We Wish You a Merry Christmas" + "Jingle Bells"
  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0,
    R: 0,
  };
  const MELODY = [
    // We Wish You a Merry Christmas
    ["D4", 1], ["G4", 1], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["F4", 0.5],
    ["E4", 1], ["E4", 1], ["E4", 1], ["A4", 1], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
    ["Fs5", 0], ["F4", 1], ["D4", 1], ["D4", 1], ["B4", 1], ["B4", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5],
    ["G4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5], ["E4", 1], ["A4", 1], ["F4", 1], ["G4", 2], ["R", 1],
    // Jingle Bells chorus
    ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 3], ["R", 1],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2], ["G5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 3], ["R", 1],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 3], ["R", 1],
  ].filter((n) => n[1] > 0);

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function playMusicBoxNote(freq, durSec, gainPeak = 0.08) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.18, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + durSec * 0.6);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.45, durSec * 1.45));

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(audioCtx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.5, durSec * 1.5));
    osc2.stop(now + Math.max(0.5, durSec * 1.5));
  }

  function playChime() {
    if (!audioCtx || audioCtx.state !== "running") return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playMusicBoxNote(f, 0.55, 0.045), i * 85);
    });
  }

  function scheduleNextNote() {
    if (!state.musicPlaying) return;
    const [note, beats] = MELODY[noteStep % MELODY.length];
    noteStep++;
    const beatMs = 340;
    const durSec = (beats * beatMs) / 1000;
    if (NOTE_FREQ[note]) {
      playMusicBoxNote(NOTE_FREQ[note], durSec, 0.075);
      // Soft octave-below harmony on downbeats
      if (beats >= 1.5) playMusicBoxNote(NOTE_FREQ[note] * 0.5, durSec * 1.2, 0.025);
    }
    musicTimer = setTimeout(scheduleNextNote, beats * beatMs);
  }

  btnMusic.addEventListener("click", () => {
    ensureAudio();
    state.musicPlaying = !state.musicPlaying;
    btnMusic.classList.toggle("active", state.musicPlaying);
    btnMusic.setAttribute("aria-pressed", String(state.musicPlaying));
    if (state.musicPlaying) {
      scheduleNextNote();
      showToast("圣诞八音盒已开启 ♫");
    } else {
      clearTimeout(musicTimer);
    }
  });

  /* -----------------------------------------------------------
   * 9. Offline-Friendly Webcam Motion Gesture Control
   * --------------------------------------------------------- */
  let gestureStream = null;
  let gestureRaf = null;
  const gCanvas = document.createElement("canvas");
  gCanvas.width = 64;
  gCanvas.height = 48;
  const gCtx = gCanvas.getContext("2d", { willReadFrequently: true });
  let prevFrame = null;
  let prevCenterX = null;
  let gestureCooldown = 0;

  function stopGesture() {
    state.gestureActive = false;
    btnGesture.classList.remove("active");
    btnGesture.setAttribute("aria-pressed", "false");
    btnGesture.textContent = "开启手势";
    gestureHud.classList.add("hidden");
    cancelAnimationFrame(gestureRaf);
    if (gestureStream) {
      gestureStream.getTracks().forEach((t) => t.stop());
      gestureStream = null;
    }
    prevFrame = null;
    prevCenterX = null;
  }

  function processGestureFrame() {
    if (!state.gestureActive) return;
    if (gestureVideo.readyState >= 2) {
      gCtx.drawImage(gestureVideo, 0, 0, 64, 48);
      const data = gCtx.getImageData(0, 0, 64, 48).data;
      if (prevFrame) {
        let sumX = 0, count = 0;
        for (let y = 0; y < 48; y += 2) {
          for (let x = 0; x < 64; x += 2) {
            const idx = (y * 64 + x) * 4;
            const diff =
              Math.abs(data[idx] - prevFrame[idx]) +
              Math.abs(data[idx + 1] - prevFrame[idx + 1]) +
              Math.abs(data[idx + 2] - prevFrame[idx + 2]);
            if (diff > 75) {
              sumX += 64 - x; // mirrored
              count++;
            }
          }
        }
        const now = performance.now();
        if (count > 260 && now - gestureCooldown > 1600) {
          gestureCooldown = now;
          toggleGalaxy();
          gestureStatus.textContent = state.galaxy ? "已展开星河 ✨" : "已聚拢圣诞树 🎄";
        } else if (count > 26) {
          const cx = sumX / count;
          if (prevCenterX !== null) {
            const dx = cx - prevCenterX;
            if (Math.abs(dx) > 4.2) {
              state.targetRotY = null;
              state.rotVelocity = dx * 0.011;
              if (state.lightboxOpen && Math.abs(dx) > 10 && now - gestureCooldown > 750) {
                gestureCooldown = now;
                showLightboxPhoto(state.currentIndex + (dx < 0 ? 1 : -1));
              }
              gestureStatus.textContent = dx > 0 ? "向右旋转 →" : "← 向左旋转";
            }
          }
          prevCenterX = cx;
        } else {
          prevCenterX = null;
        }
      }
      prevFrame = new Uint8ClampedArray(data);
    }
    gestureRaf = requestAnimationFrame(processGestureFrame);
  }

  btnGesture.addEventListener("click", async () => {
    if (state.gestureActive) {
      stopGesture();
      showToast("手势控制已关闭");
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("当前浏览器不支持摄像头手势");
      return;
    }
    try {
      gestureStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 240 }, height: { ideal: 180 } },
        audio: false,
      });
      gestureVideo.srcObject = gestureStream;
      await gestureVideo.play();
      state.gestureActive = true;
      btnGesture.classList.add("active");
      btnGesture.setAttribute("aria-pressed", "true");
      btnGesture.textContent = "关闭手势";
      gestureHud.classList.remove("hidden");
      gestureStatus.textContent = "左右挥手旋转 · 大幅挥动展开";
      showToast("手势已开启，试试左右挥手 👋");
      processGestureFrame();
    } catch (err) {
      showToast("未获取摄像头权限，可直接滑动交互");
    }
  });

  /* -----------------------------------------------------------
   * 10. Main Render Loop
   * --------------------------------------------------------- */
  const tmpVec = new THREE.Vector3();
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // 1. Demo automation
    if (state.demo && !state.lightboxOpen) {
      state.demoTimer += dt;
      if (state.demoStep === 0 && state.demoTimer > 4.2) {
        toggleGalaxy(true);
        state.demoStep = 1;
        state.demoTimer = 0;
      } else if (state.demoStep === 1 && state.demoTimer > 4.8) {
        spawnWishes(6);
        toggleSnow(true);
        state.demoStep = 2;
        state.demoTimer = 0;
      } else if (state.demoStep === 2 && state.demoTimer > 4.0) {
        toggleGalaxy(false);
        toggleSnow(false);
        focusPhotoOnTree((state.currentIndex + 1) % PHOTOS.length, false);
        state.demoStep = 3;
        state.demoTimer = 0;
      } else if (state.demoStep === 3 && state.demoTimer > 3.2) {
        state.targetRotY = null;
        state.demoStep = 0;
        state.demoTimer = 0;
      }
    }

    // 2. Smooth rotation & inertia
    if (state.targetRotY !== null && !state.isDragging) {
      const diff = state.targetRotY - state.rotY;
      state.rotY += diff * 0.085;
      if (Math.abs(diff) < 0.002) {
        state.rotY = state.targetRotY;
        state.targetRotY = null;
      }
    } else if (!state.isDragging) {
      const idleSpeed = state.snowSwirl ? 0.015 : state.demo ? 0.0075 : state.galaxy ? 0.0038 : 0.0026;
      state.rotVelocity += (idleSpeed - state.rotVelocity) * 0.04;
      state.rotY += state.rotVelocity;
    }
    treeGroup.rotation.y = state.rotY;

    // 3. Galaxy morph interpolation
    const targetMix = state.galaxy ? 1 : 0;
    state.galaxyMix += (targetMix - state.galaxyMix) * 0.055;
    const m = state.galaxyMix;

    // Morph pine particles
    const pArr = pineGeo.attributes.position.array;
    for (let i = 0; i < PINE_COUNT; i++) {
      const i3 = i * 3;
      pArr[i3] = pineTreePos[i3] + (pineGalaxyPos[i3] - pineTreePos[i3]) * m;
      pArr[i3 + 1] = pineTreePos[i3 + 1] + (pineGalaxyPos[i3 + 1] - pineTreePos[i3 + 1]) * m;
      pArr[i3 + 2] = pineTreePos[i3 + 2] + (pineGalaxyPos[i3 + 2] - pineTreePos[i3 + 2]) * m;
    }
    pineGeo.attributes.position.needsUpdate = true;
    pineMat.size = 0.34 - m * 0.19;
    pineMat.opacity = 0.98 - m * 0.28;

    // Morph fairy lights
    const lArr = lightGeo.attributes.position.array;
    for (let i = 0; i < LIGHT_COUNT; i++) {
      const i3 = i * 3;
      lArr[i3] = lightTreePos[i3] + (lightGalaxyPos[i3] - lightTreePos[i3]) * m;
      lArr[i3 + 1] = lightTreePos[i3 + 1] + (lightGalaxyPos[i3 + 1] - lightTreePos[i3 + 1]) * m;
      lArr[i3 + 2] = lightTreePos[i3 + 2] + (lightGalaxyPos[i3 + 2] - lightTreePos[i3 + 2]) * m;
    }
    lightGeo.attributes.position.needsUpdate = true;
    lightMat.size = 0.20 + m * 0.10 + Math.sin(now * 0.004) * 0.025;

    // Shrink/hide solid core, fade ribbons & gifts during galaxy mode
    const treeVis = Math.max(0, 1 - m * 1.45);
    coreCone.scale.setScalar(Math.max(0.001, treeVis));
    coreCone.visible = treeVis > 0.04;
    goldRibbon.material.opacity = 0.96 * treeVis;
    redRibbon.material.opacity = 0.96 * treeVis;
    goldRibbon.visible = redRibbon.visible = treeVis > 0.02;
    giftsGroup.scale.setScalar(0.35 + 0.65 * treeVis);
    giftsGroup.visible = treeVis > 0.05;
    groundMesh.material.opacity = 0.9 * treeVis;

    // Animate top star
    topStar.rotation.y = now * 0.0012;
    const starPulse = 1.75 + Math.sin(now * 0.0035) * 0.28;
    starHalo.scale.set(starPulse, starPulse, 1);
    starGroup.position.y = (TREE_TOP + 0.18) * (1 - m) + 1.05 * m;

    // Morph ornaments
    for (const o of ornaments) {
      const ud = o.userData;
      o.position.lerpVectors(ud.treeP, ud.galP, m);
      o.scale.setScalar(ud.baseScale * (1 - m * 0.25));
    }

    // Morph polaroid frames
    if (state.highlightTimer > 0) state.highlightTimer--;
    for (const p of polaroids) {
      const ud = p.userData;
      p.position.lerpVectors(ud.treePos, ud.galPos, m);
      p.position.y += Math.sin(now * 0.0018 + ud.phase) * (0.015 + m * 0.045);

      p.rotation.x = ud.treeRot.x + (ud.galRot.x - ud.treeRot.x) * m;
      p.rotation.y = ud.treeRot.y + shortestAngleDiff(ud.treeRot.y, ud.galRot.y) * m;
      p.rotation.z = ud.treeRot.z + (ud.galRot.z - ud.treeRot.z) * m;

      ud.dropShadow.material.opacity = 0.85 * (1 - m * 0.7);
      const isHi = state.highlightIdx === ud.idx && state.highlightTimer > 0;
      const hiBoost = isHi ? 1.18 + Math.sin(now * 0.012) * 0.04 : 1.0;
      const targetScale = ud.baseScale * (1 + m * 0.22) * hiBoost;
      const curScale = p.scale.x;
      p.scale.setScalar(curScale + (targetScale - curScale) * 0.12);
    }

    // 4. Swirling 3D snow
    const sArr = snowGeo.attributes.position.array;
    const swirl = state.snowSwirl ? 1 : 0;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const i3 = i * 3;
      const sp = snowSpeeds[i] * (swirl ? 2.6 : 1.0);
      sArr[i3 + 1] -= sp;
      if (swirl) {
        const x = sArr[i3];
        const z = sArr[i3 + 2];
        const ang = 0.025;
        sArr[i3] = x * Math.cos(ang) - z * Math.sin(ang);
        sArr[i3 + 2] = x * Math.sin(ang) + z * Math.cos(ang);
      } else {
        sArr[i3] += Math.sin(now * 0.001 + i) * 0.003;
      }
      if (sArr[i3 + 1] < -3.6) {
        sArr[i3 + 1] = 7.4;
        sArr[i3] = (Math.random() - 0.5) * 14;
        sArr[i3 + 2] = (Math.random() - 0.5) * 14;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;

    // 5. Render 3D & 2D ambient overlays
    renderer.render(scene, camera);
    updateAmbientFX(now);
  }

  requestAnimationFrame(animate);
})();
