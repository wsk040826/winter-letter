(function () {
  "use strict";

  /* =========================================================================
   * 1. All 14 High-Resolution Photos (100% file:// & https:// compatible)
   * ======================================================================= */
  const PHOTOS = [
    { src: "photos/02.jpg", title: "Winter Light", note: "夜色与你，都刚刚好", focusY: 0.36 },
    { src: "photos/05.jpg", title: "Soft Snow", note: "冬日里的毛绒绒", focusY: 0.24 },
    { src: "photos/01.jpg", title: "Golden Glow", note: "灯火暖融融的一刻", focusY: 0.25 },
    { src: "photos/13.jpg", title: "Pink Dusk", note: "湖畔的粉色暮色", focusY: 0.30 },
    { src: "photos/08.jpg", title: "Sweet Smile", note: "眉眼弯弯的温柔", focusY: 0.32 },
    { src: "photos/11.jpg", title: "Blooming Joy", note: "藏在紫色花海里", focusY: 0.28 },
    { src: "photos/03.jpg", title: "Evening Breeze", note: "晚风轻拂的湖面", focusY: 0.26 },
    { src: "photos/10.jpg", title: "Cozy Moments", note: "一起分享的好味道", focusY: 0.24 },
    { src: "photos/06.jpg", title: "Little Sparkle", note: "比个耶的好心情", focusY: 0.34 },
    { src: "photos/09.jpg", title: "Sunny Shore", note: "风和日丽的水岸", focusY: 0.36, landscape: true },
    { src: "photos/14.jpg", title: "Softly, Softly", note: "俏皮可爱的瞬间", focusY: 0.30 },
    { src: "photos/07.jpg", title: "Starry Walk", note: "散步时的微光", focusY: 0.22 },
    { src: "photos/12.jpg", title: "Warm Hugs", note: "干净清爽的微笑", focusY: 0.28 },
    { src: "photos/04.jpg", title: "Pure Happiness", note: "笑得超开心的一天", focusY: 0.20 },
  ];

  const BLESSINGS = [
    {
      card: "Warm Wishes",
      dark: true,
      en1: "May your Christmas be",
      en2: "filled with joy, happiness,",
      en3: "and warm holiday cheer.",
      cn: "愿你平安喜乐，岁岁常欢愉",
    },
    {
      card: "Peace & Love",
      dark: true,
      en1: "Every winter night shines",
      en2: "a little brighter with all",
      en3: "our precious memories.",
      cn: "把每一帧温柔，都珍藏进冬日星河",
    },
    {
      card: "A Little Joy",
      dark: false,
      en1: "Wishing you soft snow,",
      en2: "bright stars overhead, and",
      en3: "sweetness in every day.",
      cn: "愿新雪如约而至，万事皆胜意",
    },
    {
      card: "Winter Stars",
      dark: true,
      en1: "May gentle starlight",
      en2: "guide your winter dreams",
      en3: "into a wonderful new year.",
      cn: "愿你永远闪闪发光，所念皆如愿",
    },
    {
      card: "Cozy Moments",
      dark: false,
      en1: "Wrapped in winter warmth,",
      en2: "laughter, and the magic",
      en3: "of being together.",
      cn: "岁末将至，温暖与美好常伴左右",
    },
    {
      card: "Holiday Cheer",
      dark: true,
      en1: "Here is to sparkling lights,",
      en2: "warm hugs, and endless",
      en3: "reasons to smile.",
      cn: "开心不止圣诞，浪漫不止今冬",
    },
    {
      card: "Christmas Eve",
      dark: true,
      en1: "Underneath the mistletoe",
      en2: "and golden ribbons, every",
      en3: "wish belongs to you.",
      cn: "圣诞快乐，致最珍贵的你",
    },
    {
      card: "Soft Snow",
      dark: false,
      en1: "Like snowflakes falling",
      en2: "softly in the pink dusk,",
      en3: "may peace embrace you.",
      cn: "凛冬散尽，星河长明，喜乐安宁",
    },
  ];

  /* =========================================================================
   * 2. DOM Elements & State
   * ======================================================================= */
  const canvas = document.getElementById("albumCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stageEl = document.getElementById("stage");
  const hintEl = document.getElementById("hint");
  const toastEl = document.getElementById("toast");

  const audioBtn = document.getElementById("audioBtn");
  const cameraBtn = document.getElementById("cameraBtn");
  const expandBtn = document.getElementById("expandBtn");
  const stormBtn = document.getElementById("stormBtn");
  const wishBtn = document.getElementById("wishBtn");
  const autoBtn = document.getElementById("autoBtn");
  const prevBtn = document.getElementById("prevBtn");
  const memoryBtn = document.getElementById("memoryBtn");
  const nextBtn = document.getElementById("nextBtn");

  const camHud = document.getElementById("camHud");
  const camVideo = document.getElementById("camVideo");
  const camStatus = document.getElementById("camStatus");

  let viewW = 800;
  let viewH = 600;
  let dpr = 2;

  const state = {
    expanded: false,
    expandMix: 0,       // 0 = tree, 1 = nebula
    zoomed: false,
    zoomMix: 0,         // 0 = in orbit, 1 = front-center zoomed
    activePhoto: 0,
    prevPhoto: 0,
    slideOffset: 0,     // smooth horizontal slide animation (-1..1)
    wishing: false,
    wishMix: 0,         // 0 = off, 1 = blessing mode
    wishIndex: 0,
    wishSlide: 0,
    stormEnergy: 0,     // 0..1 decaying swirl storm burst
    autoTour: false,
    autoTimer: 0,
    autoPhase: 0,

    rotY: 0,            // continuous 3D rotation angle
    rotVel: 0.16,       // rad/sec
    targetRotY: null,

    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragLastX: 0,
    swipeDeltaX: 0,

    musicOn: false,
    cameraOn: false,
  };

  let toastTimer = null;
  function showToast(msg, ms = 2100) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, ms);
  }

  function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
  }

  function smoothstep(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }

  /* =========================================================================
   * 3. Offscreen High-DPI Botanical Tree & Jewel Ornament Sprites
   * ======================================================================= */
  // Deterministic PRNG so the pine tree branches look richly sculpted every run
  let seed = 20261225;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function lerpRgb(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
    const gg = Math.round(c1[1] + (c2[1] - c1[1]) * k);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
    return `rgb(${r},${gg},${b})`;
  }

  function bakeBotanicalTree() {
    const tw = 1100;
    const th = 1360;
    const c = document.createElement("canvas");
    c.width = tw;
    c.height = th;
    const g = c.getContext("2d");

    const cx = tw * 0.5;
    const topY = 108;
    const botY = 1220;
    const treeH = botY - topY;
    const maxR = 438;

    // Soft warm inner ambient core shadow so zero gaps ever appear
    const coreGrad = g.createLinearGradient(cx, topY, cx, botY);
    coreGrad.addColorStop(0, "#073b24");
    coreGrad.addColorStop(0.5, "#052d1b");
    coreGrad.addColorStop(1, "#031e12");
    g.fillStyle = coreGrad;
    g.beginPath();
    g.moveTo(cx, topY + 18);
    g.lineTo(cx - maxR * 0.76, botY - 36);
    g.quadraticCurveTo(cx, botY + 18, cx + maxR * 0.76, botY - 36);
    g.closePath();
    g.fill();

    // Generate frond descriptors once, then 2-pass paint:
    // Pass 1 = deep under-foliage cushions; Pass 2 = 25,000+ razor-sharp botanical needles on top!
    const fronds = [];
    const tiers = 48;
    for (let layer = 0; layer < tiers; layer++) {
      const t = layer / (tiers - 1);
      const yBase = topY + Math.pow(t, 0.96) * treeH;
      const tierWave = 1 + 0.075 * Math.sin(t * Math.PI * 13);
      const rSpan = (12 + Math.pow(t, 0.94) * maxR) * tierWave;
      const frondCount = Math.max(4, Math.round(5 + t * 31));

      for (let j = 0; j < frondCount; j++) {
        const u = frondCount === 1 ? 0 : (j / (frondCount - 1)) * 2 - 1;
        const droop = Math.abs(u) * Math.abs(u) * (22 + t * 28);
        fronds.push({
          t,
          u,
          fx: cx + u * rSpan + (rand() - 0.5) * 18 * (0.3 + t),
          fy: yBase + droop + (rand() - 0.5) * 13,
          frondLen: 26 + t * 42 + rand() * 14,
          dirAngle: Math.PI * 0.5 + u * 0.76 + (rand() - 0.5) * 0.16,
        });
      }
    }

    // Pass 1: Soft deep forest depth cushions
    for (const f of fronds) {
      const cush = g.createRadialGradient(f.fx, f.fy, 2, f.fx, f.fy, f.frondLen * 0.72);
      cush.addColorStop(0, "rgba(4, 38, 22, 0.88)");
      cush.addColorStop(0.65, "rgba(9, 64, 38, 0.45)");
      cush.addColorStop(1, "rgba(9, 64, 38, 0)");
      g.fillStyle = cush;
      g.beginPath();
      g.arc(f.fx, f.fy, f.frondLen * 0.72, 0, Math.PI * 2);
      g.fill();
    }

    // Pass 2: Crisp layered botanical pine needles & warm embedded fairy bokeh
    g.lineCap = "round";
    for (const f of fronds) {
      const needles = 26;
      const edgeBright = Math.abs(f.u);
      for (let k = 0; k < needles; k++) {
        const spread = ((k / (needles - 1)) - 0.5) * 1.52;
        const na = f.dirAngle + spread + (rand() - 0.5) * 0.08;
        const nLen = f.frondLen * (0.55 + 0.52 * rand()) * (1 - Math.abs(spread) * 0.18);
        const nx = f.fx + Math.cos(na) * nLen;
        const ny = f.fy + Math.sin(na) * nLen;

        const shadePick = rand();
        let stroke;
        if (shadePick < 0.22) stroke = "#052e1b";
        else if (shadePick < 0.50) stroke = "#0c5433";
        else if (shadePick < 0.77) stroke = edgeBright > 0.5 ? "#1f8c5b" : "#157348";
        else if (shadePick < 0.92) stroke = "#42b07d";
        else stroke = "rgba(224, 249, 236, 0.72)";

        g.strokeStyle = stroke;
        g.lineWidth = 1.35 + rand() * 1.15;
        g.beginPath();
        g.moveTo(f.fx, f.fy);
        g.lineTo(nx, ny);
        g.stroke();
      }

      if (rand() > 0.86 && f.t > 0.08) {
        const lx = f.fx + (rand() - 0.5) * 16;
        const ly = f.fy + (rand() - 0.5) * 12;
        const lr = 12 + rand() * 16;
        const lg = g.createRadialGradient(lx, ly, 0, lx, ly, lr);
        lg.addColorStop(0, "rgba(255, 250, 215, 0.92)");
        lg.addColorStop(0.32, "rgba(255, 218, 118, 0.44)");
        lg.addColorStop(1, "rgba(255, 200, 90, 0)");
        g.fillStyle = lg;
        g.beginPath();
        g.arc(lx, ly, lr, 0, Math.PI * 2);
        g.fill();
      }
    }
    return c;
  }

  function bakePineTuftSprite() {
    const s = 96;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2, cy = s / 2;
    const bg = g.createRadialGradient(cx, cy, 2, cx, cy, s * 0.42);
    bg.addColorStop(0, "rgba(10, 66, 40, 0.65)");
    bg.addColorStop(1, "rgba(10, 66, 40, 0)");
    g.fillStyle = bg;
    g.beginPath();
    g.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
    g.fill();

    g.lineCap = "round";
    for (let i = 0; i < 20; i++) {
      const a = Math.PI * 0.5 + ((i / 19) - 0.5) * 1.7;
      const len = s * (0.24 + (i % 3) * 0.07);
      g.strokeStyle = i % 5 === 0 ? "rgba(215, 246, 230, 0.65)" : i % 2 === 0 ? "#24915f" : "#0e5e39";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy - 6);
      g.lineTo(cx + Math.cos(a) * len, cy - 6 + Math.sin(a) * len);
      g.stroke();
    }
    return c;
  }

  function bakeBaubleSprite(cHighlight, cMid, cDark, cRim) {
    const s = 96;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2, cy = s / 2 + 3, r = s * 0.36;

    // Soft ambient shadow
    const sh = g.createRadialGradient(cx + 3, cy + 5, r * 0.3, cx + 3, cy + 5, r * 1.25);
    sh.addColorStop(0, "rgba(20, 10, 15, 0.32)");
    sh.addColorStop(1, "rgba(20, 10, 15, 0)");
    g.fillStyle = sh;
    g.beginPath();
    g.arc(cx + 3, cy + 5, r * 1.25, 0, Math.PI * 2);
    g.fill();

    // Gold cap & loop
    g.strokeStyle = "#e7c16a";
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(cx, cy - r - 5, 4.5, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#dfb353";
    g.fillRect(cx - 5.5, cy - r - 3, 11, 6);

    // Glossy sphere body
    const grad = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.08, cx, cy, r);
    grad.addColorStop(0, cHighlight);
    grad.addColorStop(0.45, cMid);
    grad.addColorStop(0.88, cDark);
    grad.addColorStop(1, cRim);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();

    // Specular reflection glint
    g.fillStyle = "rgba(255, 255, 255, 0.72)";
    g.beginPath();
    g.ellipse(cx - r * 0.34, cy - r * 0.36, r * 0.22, r * 0.13, -0.55, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function bakeCandyCaneSprite() {
    const w = 108, h = 144;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");

    // Candy cane tube in an isolated layer so source-atop striping stays crisp
    const tube = document.createElement("canvas");
    tube.width = w;
    tube.height = h;
    const tg = tube.getContext("2d");
    tg.lineCap = "round";
    tg.lineJoin = "round";

    const path = new Path2D();
    path.moveTo(30, 50);
    path.arc(52, 50, 22, Math.PI, 0, false);
    path.lineTo(74, 124);

    tg.strokeStyle = "#fff9ee";
    tg.lineWidth = 16;
    tg.stroke(path);

    tg.globalCompositeOperation = "source-atop";
    tg.fillStyle = "#d91636";
    for (let y = -24; y < 156; y += 22) {
      tg.beginPath();
      tg.moveTo(0, y);
      tg.lineTo(w, y + 26);
      tg.lineTo(w, y + 37);
      tg.lineTo(0, y + 11);
      tg.closePath();
      tg.fill();
    }
    // Thin rose-pink accent pinstripe beside red stripe
    tg.fillStyle = "#ff85a6";
    for (let y = -24; y < 156; y += 22) {
      tg.beginPath();
      tg.moveTo(0, y + 12);
      tg.lineTo(w, y + 38);
      tg.lineTo(w, y + 41);
      tg.lineTo(0, y + 15);
      tg.closePath();
      tg.fill();
    }

    tg.globalCompositeOperation = "source-over";
    tg.strokeStyle = "rgba(255, 255, 255, 0.55)";
    tg.lineWidth = 4;
    tg.stroke(path);

    // Drop shadow + cane composite
    g.save();
    g.shadowColor = "rgba(35, 10, 20, 0.30)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    g.drawImage(tube, 0, 0);
    g.restore();

    // Cute green holly leaves + gold/pink bow tied at the neck of the candy cane!
    const bx = 73, by = 74;
    g.fillStyle = "#159156";
    g.beginPath();
    g.ellipse(bx - 11, by - 4, 10, 5, -0.45, 0, Math.PI * 2);
    g.ellipse(bx + 11, by - 4, 10, 5, 0.45, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#f2bf49";
    g.beginPath();
    g.ellipse(bx - 8, by + 2, 8, 5, 0.3, 0, Math.PI * 2);
    g.ellipse(bx + 8, by + 2, 8, 5, -0.3, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#d91636";
    g.beginPath();
    g.arc(bx, by, 4.5, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function bakeGingerbreadSprite() {
    const s = 120;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2;

    g.save();
    g.shadowColor = "rgba(35, 12, 18, 0.28)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;

    // Warm baked gingerbread body
    const cookieGrad = g.createRadialGradient(cx - 8, 44, 6, cx, 60, 52);
    cookieGrad.addColorStop(0, "#d88d44");
    cookieGrad.addColorStop(0.7, "#b56924");
    cookieGrad.addColorStop(1, "#8c4c14");
    g.fillStyle = cookieGrad;
    g.strokeStyle = "#b56924";
    g.lineCap = "round";
    g.lineJoin = "round";

    // Arms & legs
    g.lineWidth = 18;
    g.strokeStyle = "#b86b25";
    g.beginPath();
    g.moveTo(26, 56);
    g.lineTo(94, 56);
    g.moveTo(cx, 66);
    g.lineTo(38, 100);
    g.moveTo(cx, 66);
    g.lineTo(82, 100);
    g.stroke();

    // Torso & head
    g.beginPath();
    g.arc(cx, 32, 19, 0, Math.PI * 2);
    g.roundRect ? g.roundRect(cx - 14, 46, 28, 28, 10) : g.rect(cx - 14, 46, 28, 28);
    g.fill();
    g.restore();

    // White royal icing trim on cuffs & ankles
    g.strokeStyle = "#fff8ee";
    g.lineWidth = 3.5;
    [
      [27, 50, 27, 62],
      [93, 50, 93, 62],
      [35, 93, 46, 98],
      [85, 93, 74, 98],
    ].forEach(([x1, y1, x2, y2]) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    });

    // Cute face: eyes, rosy cheeks & icing smile
    g.fillStyle = "#3b1e0e";
    g.beginPath();
    g.arc(cx - 6.5, 29, 2.3, 0, Math.PI * 2);
    g.arc(cx + 6.5, 29, 2.3, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "rgba(244, 108, 138, 0.78)";
    g.beginPath();
    g.arc(cx - 11, 34, 3.4, 0, Math.PI * 2);
    g.arc(cx + 11, 34, 3.4, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = "#fff8ee";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(cx, 33, 6.5, 0.25, Math.PI - 0.25);
    g.stroke();

    // Cute red bow-tie & emerald/crimson candy buttons
    g.fillStyle = "#e02448";
    g.beginPath();
    g.moveTo(cx, 48);
    g.lineTo(cx - 8, 44);
    g.lineTo(cx - 8, 52);
    g.closePath();
    g.moveTo(cx, 48);
    g.lineTo(cx + 8, 44);
    g.lineTo(cx + 8, 52);
    g.closePath();
    g.fill();

    g.fillStyle = "#189c5e";
    g.beginPath();
    g.arc(cx, 60, 3.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ff5c8a";
    g.beginPath();
    g.arc(cx, 70, 3.6, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function bakeJingleBellSprite() {
    const s = 116;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2;

    g.save();
    g.shadowColor = "rgba(35, 12, 18, 0.28)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;

    // Twin golden bells tilted left & right
    [
      { x: cx - 15, y: 68, rot: 0.28 },
      { x: cx + 15, y: 68, rot: -0.28 },
    ].forEach((b) => {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.rot);
      const bg = g.createRadialGradient(-6, -10, 2, 0, 0, 24);
      bg.addColorStop(0, "#fff8c8");
      bg.addColorStop(0.45, "#f0c24f");
      bg.addColorStop(0.9, "#b37916");
      bg.addColorStop(1, "#875608");
      g.fillStyle = bg;
      g.beginPath();
      g.arc(0, -4, 16, Math.PI, 0);
      g.quadraticCurveTo(18, 12, 22, 16);
      g.lineTo(-22, 16);
      g.quadraticCurveTo(-18, 12, -16, -4);
      g.closePath();
      g.fill();

      // Bell clapper
      g.fillStyle = "#8c580a";
      g.beginPath();
      g.arc(0, 18, 5.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });
    g.restore();

    // Emerald holly leaves + vibrant crimson ribbon bow on top
    g.fillStyle = "#158f54";
    g.beginPath();
    g.ellipse(cx - 16, 40, 14, 7, -0.4, 0, Math.PI * 2);
    g.ellipse(cx + 16, 40, 14, 7, 0.4, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#d9183b";
    g.beginPath();
    g.ellipse(cx - 11, 46, 11, 7, 0.25, 0, Math.PI * 2);
    g.ellipse(cx + 11, 46, 11, 7, -0.25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ff7a9e";
    g.beginPath();
    g.arc(cx, 45, 5.5, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function bakeStockingSprite() {
    const s = 116;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");

    g.save();
    g.shadowColor = "rgba(35, 10, 20, 0.28)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;

    // Plush crimson stocking body
    const sg = g.createLinearGradient(32, 26, 84, 98);
    sg.addColorStop(0, "#eb264a");
    sg.addColorStop(0.6, "#c41434");
    sg.addColorStop(1, "#8f0b23");
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(42, 34);
    g.lineTo(74, 34);
    g.lineTo(72, 74);
    g.quadraticCurveTo(72, 94, 52, 96);
    g.lineTo(34, 96);
    g.quadraticCurveTo(22, 96, 22, 83);
    g.quadraticCurveTo(22, 72, 36, 70);
    g.lineTo(42, 68);
    g.closePath();
    g.fill();

    // Emerald toe & heel accents
    g.fillStyle = "#168c54";
    g.beginPath();
    g.arc(29, 84, 9, Math.PI * 0.45, Math.PI * 1.55);
    g.fill();

    // Fluffy snowy white plush cuff at top
    g.fillStyle = "#fffaf2";
    g.beginPath();
    if (g.roundRect) g.roundRect(37, 22, 42, 18, 9);
    else g.rect(37, 22, 42, 18);
    g.fill();
    g.restore();

    // Little gold star embroidered on stocking
    drawFacetedStar(g, 57, 58, 9, 4, 0.1);
    return c;
  }

  function bakeRibbonBowSprite(cMain, cLight, cKnot) {
    const s = 104;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2, cy = 46;

    g.save();
    g.shadowColor = "rgba(40, 10, 22, 0.26)";
    g.shadowBlur = 7;
    g.shadowOffsetY = 3;

    // Flowing ribbon tails
    g.fillStyle = cMain;
    [-1, 1].forEach((side) => {
      g.beginPath();
      g.moveTo(cx + side * 4, cy + 4);
      g.lineTo(cx + side * 26, cy + 38);
      g.lineTo(cx + side * 16, cy + 38);
      g.lineTo(cx + side * 12, cy + 46);
      g.lineTo(cx + side * 2, cy + 16);
      g.closePath();
      g.fill();

      // Plump bow wing
      g.beginPath();
      g.moveTo(cx, cy);
      g.quadraticCurveTo(cx + side * 34, cy - 24, cx + side * 36, cy);
      g.quadraticCurveTo(cx + side * 34, cy + 22, cx, cy + 4);
      g.closePath();
      g.fill();
    });
    g.restore();

    // Satin inner sheen
    g.fillStyle = cLight;
    [-1, 1].forEach((side) => {
      g.beginPath();
      g.ellipse(cx + side * 19, cy - 1, 9, 5, side * -0.15, 0, Math.PI * 2);
      g.fill();
    });

    g.fillStyle = cKnot;
    g.beginPath();
    g.arc(cx, cy + 1, 7.5, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  function bakePineconeSprite() {
    const s = 100;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2;

    g.save();
    g.shadowColor = "rgba(30, 12, 16, 0.28)";
    g.shadowBlur = 6;
    g.shadowOffsetY = 3;

    const rows = [
      { y: 74, n: 3, w: 10, h: 11 },
      { y: 63, n: 4, w: 11, h: 12 },
      { y: 51, n: 5, w: 11, h: 12 },
      { y: 40, n: 4, w: 10, h: 11 },
      { y: 30, n: 3, w: 8, h: 10 },
    ];
    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.n; i++) {
        const u = row.n === 1 ? 0 : (i / (row.n - 1)) - 0.5;
        const sx = cx + u * row.n * 8.2;
        const sy = row.y;
        g.fillStyle = (rIdx + i) % 2 === 0 ? "#8a4e24" : "#6b3816";
        g.beginPath();
        g.ellipse(sx, sy, row.w * 0.65, row.h * 0.72, u * 0.35, 0, Math.PI * 2);
        g.fill();
        // Frosted snow tip on each pinecone scale
        g.fillStyle = "rgba(255, 250, 245, 0.82)";
        g.beginPath();
        g.arc(sx, sy - row.h * 0.32, row.w * 0.32, Math.PI, 0);
        g.fill();
      }
    });
    g.restore();
    return c;
  }

  // Pre-bake 3 Jewelry-Grade Filigree Ice-Crystal Snowflake Sprites!
  function bakeFiligreeSnowflakeSprite(variant) {
    const s = 160;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const cx = s / 2, cy = s / 2, R = 64;

    // Soft dreamy pearlescent ice aura
    const glow = g.createRadialGradient(cx, cy, 2, cx, cy, R * 0.95);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.42)");
    glow.addColorStop(0.45, "rgba(255, 244, 250, 0.16)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, R * 0.95, 0, Math.PI * 2);
    g.fill();

    g.save();
    g.translate(cx, cy);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.shadowColor = "rgba(185, 70, 118, 0.22)";
    g.shadowBlur = 6;

    // Central hexagonal ice-crystal plate
    for (let ring = 0; ring < 2; ring++) {
      const hr = ring === 0 ? R * 0.22 : R * 0.36;
      if (ring === 1 && variant === 2) continue;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + (ring === 1 ? Math.PI / 6 : 0);
        const px = Math.cos(a) * hr;
        const py = Math.sin(a) * hr;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.strokeStyle = ring === 0 ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.72)";
      g.lineWidth = ring === 0 ? 2.4 : 1.7;
      g.stroke();
      if (ring === 0) {
        g.fillStyle = "rgba(255, 255, 255, 0.24)";
        g.fill();
      }
    }

    // 6 ornate dendritic arms + secondary filigree inter-arms
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);

      // Primary crystal spine
      g.strokeStyle = "rgba(255, 255, 255, 0.96)";
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -R);
      g.stroke();

      // 3 pairs of feathery fern-branchlets along spine
      const branches =
        variant === 0
          ? [
              [0.36, 0.26],
              [0.58, 0.32],
              [0.78, 0.20],
            ]
          : variant === 1
          ? [
              [0.44, 0.30],
              [0.70, 0.24],
            ]
          : [
              [0.34, 0.22],
              [0.54, 0.28],
              [0.74, 0.22],
              [0.88, 0.12],
            ];

      branches.forEach(([pos, len], bIdx) => {
        const by = -R * pos;
        const bl = R * len;
        g.lineWidth = bIdx === 1 ? 2.2 : 1.8;
        g.strokeStyle = "rgba(255, 255, 255, 0.90)";
        [-1, 1].forEach((sSign) => {
          const bx = sSign * Math.sin(Math.PI / 3) * bl;
          const bEndY = by - Math.cos(Math.PI / 3) * bl;
          g.beginPath();
          g.moveTo(0, by);
          g.lineTo(bx, bEndY);
          g.stroke();

          // Tiny sub-twigs on main fern branch
          if (len >= 0.25) {
            g.lineWidth = 1.3;
            g.beginPath();
            g.moveTo(bx * 0.55, by + (bEndY - by) * 0.55);
            g.lineTo(bx * 0.55, by + (bEndY - by) * 0.55 - R * 0.11);
            g.stroke();
          }
        });
      });

      // Diamond jewel tip at end of spine
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.moveTo(0, -R - 5);
      g.lineTo(4, -R + 2);
      g.lineTo(0, -R + 8);
      g.lineTo(-4, -R + 2);
      g.closePath();
      g.fill();

      // Delicate shorter inter-arm ray at 30 deg
      g.rotate(Math.PI / 6);
      g.strokeStyle = "rgba(255, 255, 255, 0.72)";
      g.lineWidth = 1.6;
      const subR = variant === 1 ? R * 0.54 : R * 0.44;
      g.beginPath();
      g.moveTo(0, -R * 0.16);
      g.lineTo(0, -subR);
      g.stroke();
      g.fillStyle = "rgba(255, 255, 255, 0.88)";
      g.beginPath();
      g.arc(0, -subR - 2, 2.4, 0, Math.PI * 2);
      g.fill();

      g.restore();
    }

    // Center crystal gem dot
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(0, 0, 3.8, 0, Math.PI * 2);
    g.fill();

    g.restore();
    return c;
  }

  function drawFacetedStar(g, cx, cy, outerR, innerR, rot = 0) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    for (let i = 0; i < 10; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % 10];
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.closePath();
      if (i % 2 === 0) {
        g.fillStyle = i === 0 || i === 8 ? "#fff3b8" : "#f5cb64";
      } else {
        g.fillStyle = i === 3 || i === 5 ? "#b57918" : "#d69a2c";
      }
      g.fill();
    }
    // Crisp warm gold rim
    g.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.closePath();
    g.strokeStyle = "rgba(255, 248, 214, 0.72)";
    g.lineWidth = Math.max(0.8, outerR * 0.035);
    g.stroke();
  }

  function bakeMiniStarSprite() {
    const s = 80;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const halo = g.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s * 0.46);
    halo.addColorStop(0, "rgba(255, 236, 160, 0.55)");
    halo.addColorStop(1, "rgba(255, 220, 120, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(s / 2, s / 2, s * 0.46, 0, Math.PI * 2);
    g.fill();
    drawFacetedStar(g, s / 2, s / 2, s * 0.30, s * 0.135, 0);
    return c;
  }

  const treeSprite = bakeBotanicalTree();
  const tuftSprite = bakePineTuftSprite();
  const baubleSprites = {
    red: bakeBaubleSprite("#ff9aa8", "#cc1630", "#6e0615", "#9e1428"),
    gold: bakeBaubleSprite("#fff9d9", "#e5b84f", "#8a5e10", "#b88422"),
    teal: bakeBaubleSprite("#a8f7e6", "#188f78", "#063d32", "#116655"),
    pearl: bakeBaubleSprite("#ffffff", "#efe5d6", "#a69784", "#cfc3b2"),
    pink: bakeBaubleSprite("#ffdbe9", "#e84d8a", "#871442", "#b82c64"),
    ice: bakeBaubleSprite("#f0fbff", "#5fb8e6", "#185680", "#3988b8"),
  };
  const candySprite = bakeCandyCaneSprite();
  const gingerbreadSprite = bakeGingerbreadSprite();
  const bellSprite = bakeJingleBellSprite();
  const stockingSprite = bakeStockingSprite();
  const pineconeSprite = bakePineconeSprite();
  const bowRedSprite = bakeRibbonBowSprite("#d91842", "#ff88a8", "#9e0b2b");
  const bowPinkSprite = bakeRibbonBowSprite("#e84c88", "#ffc2da", "#b3245c");
  const miniStarSprite = bakeMiniStarSprite();
  const snowflakeSprites = [
    bakeFiligreeSnowflakeSprite(0),
    bakeFiligreeSnowflakeSprite(1),
    bakeFiligreeSnowflakeSprite(2),
  ];

  /* =========================================================================
   * 4. Pre-Baked Crisp Polaroid Sprites + Live High-Res Photo Loading
   * ======================================================================= */
  // Progressive multi-step downsampling so small Polaroids on the tree are razor-sharp
  function drawCrispCoverImage(targetCtx, img, dx, dy, dw, dh, focusY) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;

    const scale = Math.max(dw / iw, dh / ih);
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (iw - sw) * 0.5;
    const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * focusY));

    // Step-down halving if source crop is > 2.2x target size
    if (sw > dw * 2.2) {
      let curW = Math.round(sw);
      let curH = Math.round(sh);
      let tmp = document.createElement("canvas");
      tmp.width = curW;
      tmp.height = curH;
      let tctx = tmp.getContext("2d");
      tctx.imageSmoothingEnabled = true;
      tctx.imageSmoothingQuality = "high";
      tctx.drawImage(img, sx, sy, sw, sh, 0, 0, curW, curH);

      while (curW * 0.5 > dw * 1.15) {
        const nextW = Math.max(Math.round(dw), Math.round(curW * 0.5));
        const nextH = Math.max(Math.round(dh), Math.round(curH * 0.5));
        const nextC = document.createElement("canvas");
        nextC.width = nextW;
        nextC.height = nextH;
        const nctx = nextC.getContext("2d");
        nctx.imageSmoothingEnabled = true;
        nctx.imageSmoothingQuality = "high";
        nctx.drawImage(tmp, 0, 0, curW, curH, 0, 0, nextW, nextH);
        tmp = nextC;
        curW = nextW;
        curH = nextH;
      }
      targetCtx.drawImage(tmp, 0, 0, curW, curH, dx, dy, dw, dh);
    } else {
      targetCtx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }
  }

  function buildPolaroidCardSprite(photo) {
    const cw = 420;
    const ch = 536;
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";

    // Warm cream-ivory Instax paper
    g.fillStyle = "#fff7e2";
    g.fillRect(0, 0, cw, ch);

    const pad = 22;
    const pw = cw - pad * 2;
    const ph = 426;

    if (photo.img && photo.loaded) {
      drawCrispCoverImage(g, photo.img, pad, pad, pw, ph, photo.focusY);
    } else {
      const pg = g.createLinearGradient(0, pad, 0, pad + ph);
      pg.addColorStop(0, "#f7d5e3");
      pg.addColorStop(1, "#ecc0d2");
      g.fillStyle = pg;
      g.fillRect(pad, pad, pw, ph);
    }

    // Subtle inner photo border
    g.strokeStyle = "rgba(95, 58, 42, 0.14)";
    g.lineWidth = 2;
    g.strokeRect(pad, pad, pw, ph);

    // Outer paper rim
    g.strokeStyle = "rgba(165, 128, 104, 0.25)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, cw - 2, ch - 2);

    // Italic Georgia caption on bottom chin
    g.fillStyle = "#7a533e";
    g.font = "italic 23px Georgia, 'Times New Roman', serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(photo.title, cw * 0.5, pad + ph + (ch - pad - ph) * 0.52);

    return c;
  }

  // Load all 14 images WITHOUT crossOrigin so file:// local double-click AND https:// both work 100%!
  PHOTOS.forEach((p) => {
    p.loaded = false;
    p.cardSprite = buildPolaroidCardSprite(p);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      p.img = img;
      p.loaded = true;
      p.cardSprite = buildPolaroidCardSprite(p);
    };
    img.src = p.src;
  });

  /* =========================================================================
   * 5. 3D Scene Layout: Tree Geometry, Ornaments, Gifts, Ribbons & 14 Polaroids
   *    Normalized space: tree apex y = -0.54, tree base y = +0.44, max radius = 0.39
   * ======================================================================= */
  const Y_APEX = -0.53;
  const Y_BASE = 0.43;
  const TREE_H = Y_BASE - Y_APEX;
  const R_MAX = 0.385;

  function coneRadius(t) {
    // t = 0 at apex, 1 at base
    return 0.014 + Math.pow(Math.max(0, t), 0.94) * R_MAX;
  }

  // 1) Live 3D parallax pine tufts & twinkling lights
  const liveTufts = [];
  for (let i = 0; i < 86; i++) {
    const t = 0.08 + Math.pow(i / 86, 0.85) * 0.90;
    const theta = i * 2.39996;
    liveTufts.push({
      t,
      theta,
      rMul: 0.90 + (i % 4) * 0.04,
      size: 0.055 + t * 0.045,
      nebR: 0.25 + (i / 86) * 0.55,
      nebY: (rand() - 0.5) * 0.72,
    });
  }

  const fairyOrbs = [];
  for (let i = 0; i < 92; i++) {
    const t = 0.05 + Math.pow(rand(), 0.82) * 0.93;
    fairyOrbs.push({
      t,
      theta: rand() * Math.PI * 2,
      rMul: 0.72 + rand() * 0.30,
      phase: rand() * Math.PI * 2,
      speed: 1.8 + rand() * 2.6,
      size: 0.012 + rand() * 0.016,
      nebR: 0.22 + rand() * 0.72,
      nebY: (rand() - 0.5) * 0.82,
    });
  }

  // 2) Rich, Colorful Assortment of Holiday Ornaments!
  //    (6-color jewel baubles, striped candy canes with bows, gingerbread men,
  //     twin golden jingle bells, plush stockings, frosted pinecones, satin bows & 3D stars)
  const baubles = [];
  const colorKeys = ["red", "gold", "teal", "pink", "pearl", "ice"];
  for (let i = 0; i < 42; i++) {
    const t = 0.08 + (i / 42) * 0.87;
    const theta = i * 2.39996 + 0.5;
    const nebAngle = (i / 42) * Math.PI * 2 + (i % 3) * 0.2;
    baubles.push({
      kind: "bauble",
      sprite: baubleSprites[colorKeys[i % colorKeys.length]],
      t,
      theta,
      rMul: 0.97 + (i % 3) * 0.04,
      size: 0.036 + (i % 4) * 0.008 + t * 0.010,
      nebR: 0.46 + (i % 5) * 0.075,
      nebY: Math.sin(nebAngle * 1.7 + i) * 0.38 - 0.04,
      nebTheta: nebAngle,
      delay: (i % 8) * 0.03,
    });
  }

  // 14 Prominent Striped Peppermint Candy Canes
  for (let i = 0; i < 14; i++) {
    const t = 0.14 + (i / 14) * 0.80;
    const theta = i * 1.82 + 0.25; // well distributed across front & sides!
    baubles.push({
      kind: "candy",
      sprite: candySprite,
      t,
      theta,
      rMul: 1.04,
      size: 0.068 + (i % 2) * 0.010,
      tilt: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 3) * 0.08),
      nebR: 0.50 + (i % 3) * 0.08,
      nebY: ((i / 13) - 0.5) * 0.70,
      nebTheta: (i / 14) * Math.PI * 2 + 0.35,
      delay: 0.04 + (i % 5) * 0.03,
    });
  }

  // Diverse Specialty Ornaments: Gingerbread Men, Twin Golden Bells, Stockings, Satin Bows, Frosted Pinecones
  const specialtySpecs = [
    { kind: "ginger", sprite: gingerbreadSprite, count: 8, baseSize: 0.064, phase: 0.72 },
    { kind: "bell", sprite: bellSprite, count: 8, baseSize: 0.062, phase: 1.38 },
    { kind: "stocking", sprite: stockingSprite, count: 7, baseSize: 0.064, phase: 2.05 },
    { kind: "bow", sprite: bowRedSprite, altSprite: bowPinkSprite, count: 9, baseSize: 0.058, phase: 0.14 },
    { kind: "pinecone", sprite: pineconeSprite, count: 8, baseSize: 0.054, phase: 2.75 },
  ];

  specialtySpecs.forEach((spec, sIdx) => {
    for (let i = 0; i < spec.count; i++) {
      const t = 0.16 + ((i + 0.4) / spec.count) * 0.78;
      const theta = spec.phase + i * ((Math.PI * 2) / spec.count) + (sIdx % 2) * 0.32;
      const spr = spec.altSprite && i % 2 === 1 ? spec.altSprite : spec.sprite;
      baubles.push({
        kind: spec.kind,
        sprite: spr,
        t,
        theta,
        rMul: 1.035,
        size: spec.baseSize + t * 0.008,
        tilt: ((i % 3) - 1) * 0.16,
        nebR: 0.44 + ((i + sIdx) % 4) * 0.08,
        nebY: Math.sin(theta * 1.4 + sIdx) * 0.38 - 0.02,
        nebTheta: theta + 0.25,
        delay: 0.03 + ((i + sIdx) % 6) * 0.028,
      });
    }
  });

  // 16 Faceted Miniature 3D Gold Stars & Crystalline Tree Charms
  for (let i = 0; i < 16; i++) {
    const t = 0.10 + (i / 16) * 0.82;
    const theta = i * 2.39996 + 1.85;
    baubles.push({
      kind: "star",
      sprite: i % 4 === 3 ? snowflakeSprites[i % 3] : miniStarSprite,
      t,
      theta,
      rMul: 1.05,
      size: i % 4 === 3 ? 0.048 : 0.044 + (i % 3) * 0.008,
      nebR: 0.42 + (i % 4) * 0.09,
      nebY: Math.cos(i * 1.3) * 0.40 - 0.04,
      nebTheta: (i / 16) * Math.PI * 2 + 0.8,
      delay: (i % 6) * 0.025,
    });
  }

  // 3) 7 Stationary Wrapped 3D Gift Boxes resting peacefully at the snowy base ("礼物保持不动")
  const GIFTS = [
    { x: -0.37, yOff: 0.010, z: 0.18, w: 0.078, h: 0.068, box: ["#f2cb7c", "#d9a448", "#b37e24"], rib: "#fff4d8", angle: -0.55 },
    { x: -0.26, yOff: 0.034, z: 0.32, w: 0.098, h: 0.090, box: ["#f0c675", "#d49c3d", "#a8731c"], rib: "#fff5dc", angle: -0.35 },
    { x: -0.09, yOff: 0.038, z: 0.36, w: 0.066, h: 0.060, box: ["#1b8a57", "#0f6b40", "#084a2a"], rib: "#f5d380", angle: -0.15 },
    { x: 0.07,  yOff: 0.040, z: 0.35, w: 0.082, h: 0.074, box: ["#d6243e", "#ab1228", "#7a0919"], rib: "#f7dc94", angle: 0.18 },
    { x: 0.25,  yOff: 0.034, z: 0.33, w: 0.102, h: 0.094, box: ["#198553", "#0d663c", "#074527"], rib: "#f5d484", angle: 0.38 },
    { x: 0.38,  yOff: 0.012, z: 0.20, w: 0.074, h: 0.068, box: ["#e64980", "#bf245b", "#8c113d"], rib: "#fff4e0", angle: 0.52 },
  ];

  // 4) All 14 Polaroid Slots:
  //    First 8 form the iconic staggered left/right cascade on the front hemisphere;
  //    Next 6 grace the sides & back hemisphere and rotate smoothly to the front;
  //    In Nebula mode ("展开星河"), ALL 14 blossom into a balanced two-ring elliptical halo!
  const TREE_SLOTS = [
    { t: 0.24, theta: -0.46, tilt: -0.04 }, // 1 upper-left
    { t: 0.30, theta: 0.46, tilt: 0.09 },   // 2 upper-right
    { t: 0.43, theta: -0.62, tilt: -0.05 }, // 3 mid-upper-left
    { t: 0.50, theta: 0.58, tilt: 0.08 },   // 4 mid-upper-right
    { t: 0.61, theta: -0.70, tilt: 0.06 },  // 5 mid-lower-left
    { t: 0.69, theta: 0.62, tilt: -0.04 },  // 6 mid-lower-right
    { t: 0.80, theta: -0.66, tilt: -0.09 }, // 7 lower-left
    { t: 0.86, theta: 0.52, tilt: 0.03 },   // 8 lower-right
    // Back & side 6 slots (evenly distributed around back hemisphere)
    { t: 0.28, theta: 2.32, tilt: -0.06 },  // 9
    { t: 0.38, theta: -2.28, tilt: 0.07 },  // 10
    { t: 0.52, theta: 3.10, tilt: -0.05 },  // 11
    { t: 0.63, theta: 2.08, tilt: 0.06 },   // 12
    { t: 0.74, theta: -2.06, tilt: -0.07 }, // 13
    { t: 0.84, theta: 2.98, tilt: 0.05 },   // 14
  ];

  // Nebula 14-card 2-tier elliptical constellation (normalized -1..1 so it fits 100% inside both portrait & landscape screens!)
  const NEBULA_SLOTS = [];
  for (let i = 0; i < 14; i++) {
    if (i < 9) {
      const screenAngle = (i / 9) * Math.PI * 2 - Math.PI * 0.5;
      NEBULA_SLOTS.push({
        ux: Math.cos(screenAngle) * 0.92,
        uy: Math.sin(screenAngle) * 0.88 - 0.02,
        nz: 0.34,
        tilt: ((i % 3) - 1) * 0.075,
        scale: 0.96,
      });
    } else {
      const k = i - 9;
      const screenAngle = (k / 5) * Math.PI * 2 - Math.PI * 0.28;
      NEBULA_SLOTS.push({
        ux: Math.cos(screenAngle) * 0.46,
        uy: Math.sin(screenAngle) * 0.45 - 0.01,
        nz: 0.44,
        tilt: (k % 2 === 0 ? 1 : -1) * 0.055,
        scale: 0.90,
      });
    }
  }

  const polaroidCards = PHOTOS.map((photo, idx) => ({
    idx,
    photo,
    treeSlot: TREE_SLOTS[idx],
    nebSlot: NEBULA_SLOTS[idx],
    hitBox: { x: 0, y: 0, w: 0, h: 0, z: 0, tilt: 0 },
    lastScreen: { x: 0, y: 0, w: 80, h: 100, tilt: 0 },
  }));

  // 5) Exquisite Multi-Layer Filigree Crystalline Snowflakes & Dreamy Bokeh Motes
  const snowflakes = [];
  for (let i = 0; i < 80; i++) {
    const isCrystal = i < 32;
    snowflakes.push({
      x: Math.random(),
      y: Math.random(),
      r: isCrystal ? 11 + Math.random() * 17 : 1.4 + Math.random() * 3.0,
      crystal: isCrystal,
      variant: i % 3,
      vy: isCrystal ? 0.020 + Math.random() * 0.036 : 0.025 + Math.random() * 0.045,
      vx: (Math.random() - 0.5) * 0.018,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.65,
      wobblePhase: Math.random() * Math.PI * 2,
      alpha: isCrystal ? 0.52 + Math.random() * 0.42 : 0.28 + Math.random() * 0.52,
    });
  }

  /* =========================================================================
   * 6. Super-Sampled High-DPI Resize Handling
   * ======================================================================= */
  function resize() {
    const rect = stageEl.getBoundingClientRect();
    viewW = Math.max(300, rect.width);
    viewH = Math.max(320, rect.height);
    // Super-sample at >= 2.25x even on 1x desktop monitors for print-sharp edges & text!
    dpr = Math.max(2.25, Math.min(window.devicePixelRatio || 1, 3));
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
  }
  window.addEventListener("resize", resize);
  resize();

  /* =========================================================================
   * 7. Vector Drawing Helpers (3D Ribbons, 3D Gifts, Snowflakes, Postcards)
   * ======================================================================= */
  function drawCrystalSnowflake(g, x, y, r, rot, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    g.lineWidth = Math.max(1.1, r * 0.13);
    g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      g.moveTo(0, -r * 0.56);
      g.lineTo(-r * 0.26, -r * 0.78);
      g.moveTo(0, -r * 0.56);
      g.lineTo(r * 0.26, -r * 0.78);
      g.stroke();
    }
    g.restore();
  }

  function draw3DGiftBox(g, cx, cy, w, h, colors, ribColor, rotAngle, tilt) {
    g.save();
    g.translate(cx, cy);
    g.rotate(tilt);

    // Warm golden reflection pool on snow floor
    const glow = g.createRadialGradient(0, h * 0.55, 2, 0, h * 0.55, w * 0.95);
    glow.addColorStop(0, "rgba(255, 224, 150, 0.42)");
    glow.addColorStop(0.5, "rgba(160, 60, 95, 0.14)");
    glow.addColorStop(1, "rgba(255, 224, 150, 0)");
    g.fillStyle = glow;
    g.beginPath();
    g.ellipse(0, h * 0.56, w * 0.92, h * 0.26, 0, 0, Math.PI * 2);
    g.fill();

    // Subtle 3D left/right face split shift from rotation
    const split = Math.max(-0.26, Math.min(0.26, Math.sin(rotAngle) * 0.18));
    const hw = w * 0.5;
    const hh = h * 0.5;
    const midX = split * w;
    const skewY = h * 0.09;

    // Left face
    g.fillStyle = colors[1];
    g.beginPath();
    g.moveTo(-hw, -hh + skewY * 0.3);
    g.lineTo(midX, -hh + skewY);
    g.lineTo(midX, hh + skewY * 0.8);
    g.lineTo(-hw, hh - skewY * 0.2);
    g.closePath();
    g.fill();

    // Right face
    g.fillStyle = colors[2];
    g.beginPath();
    g.moveTo(midX, -hh + skewY);
    g.lineTo(hw, -hh + skewY * 0.3);
    g.lineTo(hw, hh - skewY * 0.2);
    g.lineTo(midX, hh + skewY * 0.8);
    g.closePath();
    g.fill();

    // Top diamond lid surface
    const lidW = hw * 1.05;
    const lidTopY = -hh - skewY * 0.75;
    g.fillStyle = colors[0];
    g.beginPath();
    g.moveTo(0, lidTopY);
    g.lineTo(lidW, -hh + skewY * 0.22);
    g.lineTo(midX, -hh + skewY * 1.05);
    g.lineTo(-lidW, -hh + skewY * 0.22);
    g.closePath();
    g.fill();

    // Vertical satin ribbons on left & right faces
    const rw = Math.max(3, w * 0.15);
    g.fillStyle = ribColor;
    const lx = (-hw + midX) * 0.5;
    g.fillRect(lx - rw * 0.5, -hh + skewY * 0.5, rw, h * 0.96);
    const rx = (hw + midX) * 0.5;
    g.fillRect(rx - rw * 0.45, -hh + skewY * 0.5, rw * 0.9, h * 0.96);

    // Lid rim overhang highlight
    g.strokeStyle = "rgba(255, 255, 255, 0.35)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-lidW, -hh + skewY * 0.22);
    g.lineTo(midX, -hh + skewY * 1.05);
    g.lineTo(lidW, -hh + skewY * 0.22);
    g.stroke();

    // Cute 3D double ribbon bow on top
    g.strokeStyle = ribColor;
    g.lineWidth = Math.max(2, w * 0.075);
    g.beginPath();
    g.ellipse(-w * 0.13, -hh - skewY * 0.2, w * 0.13, h * 0.09, -0.35, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(w * 0.13, -hh - skewY * 0.2, w * 0.13, h * 0.09, 0.35, 0, Math.PI * 2);
    g.stroke();

    g.restore();
  }

  // Build ZERO-OVERLAP parallel double-helix 3D ribbon quads with continuous liquid-silk shading
  function queueSpiralRibbon(opts, rotY, exp, cx, cy, unit, maxNebRx, backQ, frontQ) {
    const { turns, phase, t0, t1, w0, w1, palette } = opts;
    const segs = 210;
    const pts = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const t = t0 + (t1 - t0) * u;
      const theta = phase + u * Math.PI * 2 * turns + rotY;

      // Exact conical double-helix: identical `turns` + `Math.PI` phase offset guarantees
      // Gold and Red stripes ALWAYS stay halfway interleaved and NEVER cross or overlap!
      const treeR = coneRadius(t) * 1.045;
      const treeY = Y_APEX + t * TREE_H;

      const nebR = (0.26 + u * 0.44) * maxNebRx;
      const nebY = (t - 0.48) * 0.78;

      const r = treeR + (nebR - treeR) * exp;
      const y3 = treeY + (nebY - treeY) * exp;
      const x3 = Math.sin(theta) * r;
      const z3 = Math.cos(theta) * r * (1 - exp * 0.25);

      const persp = 1 / (1 - z3 * 0.24);
      const sx = cx + x3 * unit * persp;
      const sy = cy + y3 * unit * persp;
      // Natural foreshortening at left/right edge turnarounds (`|cos(theta)| -> 0`) prevents ribbon self-folding!
      const edgeForeshorten = 0.42 + 0.58 * Math.abs(Math.cos(theta));
      const widthThin = (1 - exp * 0.26) * edgeForeshorten;
      const halfW = (w0 + (w1 - w0) * u) * unit * persp * 0.5 * widthThin;

      pts.push({ sx, sy, z3, theta, halfW });
    }

    const goldShadow = [152, 106, 26];
    const goldMid = [228, 180, 80];
    const goldSpec = [255, 245, 196];

    const redShadow = [108, 10, 24];
    const redMid = [202, 24, 52];
    const redSpec = [250, 96, 118];

    for (let i = 0; i < segs; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const midZ = (p1.z3 + p2.z3) * 0.5;
      const midTheta = (p1.theta + p2.theta) * 0.5;

      const nx = Math.sin(midTheta);
      const nz = Math.cos(midTheta);
      const diffuse = Math.max(0, Math.min(1, (nx * 0.48 + nz * 0.76 + 0.85) / 1.75));
      const spec = Math.pow(Math.max(0, nx * 0.35 + nz * 0.90), 6);

      let fill;
      if (palette === "gold") {
        const base = [
          goldShadow[0] + (goldMid[0] - goldShadow[0]) * diffuse,
          goldShadow[1] + (goldMid[1] - goldShadow[1]) * diffuse,
          goldShadow[2] + (goldMid[2] - goldShadow[2]) * diffuse,
        ];
        fill = lerpRgb(base, goldSpec, spec * 0.85);
      } else {
        const base = [
          redShadow[0] + (redMid[0] - redShadow[0]) * diffuse,
          redShadow[1] + (redMid[1] - redShadow[1]) * diffuse,
          redShadow[2] + (redMid[2] - redShadow[2]) * diffuse,
        ];
        fill = lerpRgb(base, redSpec, spec * 0.78);
      }

      const edgeStroke = palette === "gold" ? "rgba(255, 246, 205, 0.58)" : "rgba(255, 172, 188, 0.38)";
      const item = {
        z: midZ,
        draw(g) {
          g.beginPath();
          g.moveTo(p1.sx, p1.sy - p1.halfW);
          g.lineTo(p2.sx, p2.sy - p2.halfW);
          g.lineTo(p2.sx, p2.sy + p2.halfW);
          g.lineTo(p1.sx, p1.sy + p1.halfW);
          g.closePath();
          g.fillStyle = fill;
          g.fill();
          g.strokeStyle = fill;
          g.lineWidth = 0.7;
          g.stroke();

          g.strokeStyle = edgeStroke;
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(p1.sx, p1.sy - p1.halfW);
          g.lineTo(p2.sx, p2.sy - p2.halfW);
          g.stroke();
        },
      };

      if (midZ < -0.01) backQ.push(item);
      else frontQ.push(item);
    }
  }

  function drawHolidayPostcard(g, cx, cy, w, h, tilt, title, isDark, isSelected) {
    g.save();
    g.translate(cx, cy);
    g.rotate(tilt);

    // Drop shadow
    g.shadowColor = isSelected ? "rgba(255, 232, 168, 0.65)" : "rgba(75, 16, 40, 0.28)";
    g.shadowBlur = isSelected ? 22 : 14;
    g.shadowOffsetY = 5;

    g.fillStyle = isDark ? "#88294a" : "#fbf0d4";
    g.fillRect(-w / 2, -h / 2, w, h);

    g.shadowColor = "transparent";
    g.shadowBlur = 0;
    g.shadowOffsetY = 0;

    // Outer & inner foil borders
    const borderCol = isDark ? "rgba(247, 219, 156, 0.78)" : "rgba(184, 138, 68, 0.68)";
    g.strokeStyle = borderCol;
    g.lineWidth = isSelected ? 1.8 : 1.1;
    const p1 = Math.max(3, w * 0.045);
    g.strokeRect(-w / 2 + p1, -h / 2 + p1, w - p1 * 2, h - p1 * 2);
    const p2 = p1 + 2.5;
    g.lineWidth = 0.7;
    g.strokeRect(-w / 2 + p2, -h / 2 + p2, w - p2 * 2, h - p2 * 2);

    // Small 5-point gold star
    drawFacetedStar(g, 0, -h * 0.18, Math.max(4, h * 0.095), Math.max(2, h * 0.042), 0);

    // Italic serif postcard title
    g.fillStyle = isDark ? "#fff4dc" : "#6e3447";
    const fs = Math.max(9, Math.round(w * 0.115));
    g.font = `italic ${fs}px Georgia, "Times New Roman", serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(title, 0, h * 0.08);

    // Tiny decorative gold rule
    g.strokeStyle = borderCol;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-w * 0.16, h * 0.26);
    g.lineTo(w * 0.16, h * 0.26);
    g.stroke();

    g.restore();
  }

  function drawZoomedHighResPolaroid(g, card, x, y, w, h, tilt, alpha) {
    if (alpha <= 0.01) return;
    const photo = card.photo;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(tilt);

    // Lush soft gallery shadow
    g.shadowColor = "rgba(58, 12, 32, 0.36)";
    g.shadowBlur = 38;
    g.shadowOffsetY = 14;

    g.fillStyle = "#fff7e2";
    g.fillRect(-w / 2, -h / 2, w, h);

    g.shadowColor = "transparent";
    g.shadowBlur = 0;
    g.shadowOffsetY = 0;

    const pad = w * 0.048;
    const chin = h * 0.135;
    const pw = w - pad * 2;
    const ph = h - pad - chin;
    const px = -w / 2 + pad;
    const py = -h / 2 + pad;

    if (photo.img && photo.loaded) {
      const iw = photo.img.naturalWidth || photo.img.width;
      const ih = photo.img.naturalHeight || photo.img.height;
      const scale = Math.max(pw / iw, ph / ih);
      const sw = pw / scale;
      const sh = ph / scale;
      const sx = (iw - sw) * 0.5;
      const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * photo.focusY));
      g.drawImage(photo.img, sx, sy, sw, sh, px, py, pw, ph);
    } else {
      g.drawImage(photo.cardSprite, -w / 2, -h / 2, w, h);
    }

    g.strokeStyle = "rgba(95, 58, 42, 0.15)";
    g.lineWidth = 1.2;
    g.strokeRect(px, py, pw, ph);

    // Editorial italic Georgia caption + subtle Chinese note
    const chinCenterY = py + ph + chin * 0.46;
    g.fillStyle = "#704a36";
    g.font = `italic ${Math.round(w * 0.062)}px Georgia, "Times New Roman", serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(photo.title, 0, chinCenterY - h * 0.012);

    g.fillStyle = "rgba(128, 76, 94, 0.78)";
    g.font = `${Math.round(w * 0.036)}px "Songti SC", "STSong", "Microsoft YaHei", serif`;
    g.fillText(photo.note, 0, chinCenterY + h * 0.030);

    g.restore();
  }

  /* =========================================================================
   * 8. UI State Synchronizer & Interactive Actions
   * ======================================================================= */
  function syncButtons() {
    expandBtn.textContent = state.expanded ? "聚成树形" : "展开星河";
    expandBtn.setAttribute("aria-pressed", "false");

    wishBtn.textContent = state.wishing ? "收祝福" : "送祝福";
    wishBtn.setAttribute("aria-pressed", String(state.wishing));

    autoBtn.textContent = state.autoTour ? "停止" : "演示";
    autoBtn.setAttribute("aria-pressed", String(state.autoTour));

    if (state.zoomed) {
      memoryBtn.textContent = `收起 ${state.activePhoto + 1} / ${PHOTOS.length}`;
      memoryBtn.setAttribute("aria-pressed", "true");
    } else {
      memoryBtn.textContent = "看照片";
      memoryBtn.setAttribute("aria-pressed", "false");
    }

    hintEl.textContent = state.wishing
      ? "左右切换祝福  ·  再次点击画面返回"
      : "轻点相框看大图 · 左右滑动换照片 · 再点收起";
  }

  function setExpanded(val) {
    state.expanded = val;
    if (!val && state.zoomed) {
      state.zoomed = false;
    }
    syncButtons();
  }

  function openPhotoZoom(index) {
    state.prevPhoto = state.activePhoto;
    state.activePhoto = ((index % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
    state.wishing = false;
    state.expanded = true;
    state.zoomed = true;
    state.slideOffset = 0;
    syncButtons();
  }

  function stepPhoto(dir) {
    const nextIdx = ((state.activePhoto + dir) % PHOTOS.length + PHOTOS.length) % PHOTOS.length;
    if (state.wishing) {
      state.wishIndex = ((state.wishIndex + dir) % BLESSINGS.length + BLESSINGS.length) % BLESSINGS.length;
      state.wishSlide = dir * 0.35;
      playBellChime(659.25);
      return;
    }
    if (state.zoomed) {
      state.prevPhoto = state.activePhoto;
      state.activePhoto = nextIdx;
      state.slideOffset = dir;
      syncButtons();
    } else {
      // If not zoomed yet, open zoomed view at next/prev photo just like the reference!
      openPhotoZoom(nextIdx);
      state.slideOffset = dir * 0.6;
    }
  }

  function triggerStorm() {
    state.stormEnergy = 1.0;
    state.rotVel = (state.rotVel >= 0 ? 1 : -1) * 2.6;
    playBellChime(783.99);
  }

  function toggleWish(force) {
    const next = typeof force === "boolean" ? force : !state.wishing;
    state.wishing = next;
    if (next) {
      state.zoomed = false;
      state.autoTour = false;
      playBellChime(523.25);
    }
    syncButtons();
  }

  function toggleAutoTour(force) {
    const next = typeof force === "boolean" ? force : !state.autoTour;
    state.autoTour = next;
    state.autoTimer = 0;
    state.autoPhase = 0;
    if (next) {
      state.wishing = false;
      state.expanded = true;
      openPhotoZoom(state.activePhoto);
      showToast("自动巡览已开启 ✨");
    }
    syncButtons();
  }

  expandBtn.addEventListener("click", () => {
    if (state.autoTour) state.autoTour = false;
    if (state.wishing) state.wishing = false;
    setExpanded(!state.expanded);
  });

  stormBtn.addEventListener("click", triggerStorm);
  wishBtn.addEventListener("click", () => toggleWish());
  autoBtn.addEventListener("click", () => toggleAutoTour());
  prevBtn.addEventListener("click", () => {
    if (state.autoTour) state.autoTour = false;
    stepPhoto(-1);
    syncButtons();
  });
  nextBtn.addEventListener("click", () => {
    if (state.autoTour) state.autoTour = false;
    stepPhoto(1);
    syncButtons();
  });
  memoryBtn.addEventListener("click", () => {
    if (state.autoTour) state.autoTour = false;
    if (state.zoomed) {
      state.zoomed = false;
      syncButtons();
    } else {
      openPhotoZoom(state.activePhoto);
    }
  });

  /* =========================================================================
   * 9. Canvas Pointer / Touch / Swipe & Hit-Testing
   * ======================================================================= */
  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function hitTestPolaroid(px, py) {
    // Test front-most drawn Polaroids first
    const candidates = polaroidCards
      .filter((c) => c.hitBox.w > 10)
      .sort((a, b) => b.hitBox.z - a.hitBox.z);

    for (const c of candidates) {
      const hb = c.hitBox;
      const dx = px - hb.x;
      const dy = py - hb.y;
      const cos = Math.cos(-hb.tilt);
      const sin = Math.sin(-hb.tilt);
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      if (Math.abs(lx) <= hb.w * 0.54 && Math.abs(ly) <= hb.h * 0.54) {
        return c.idx;
      }
    }
    return -1;
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pt = getCanvasPoint(e);
    state.dragging = true;
    state.dragMoved = false;
    state.dragStartX = pt.x;
    state.dragStartY = pt.y;
    state.dragLastX = pt.x;
    state.swipeDeltaX = 0;
    if (state.autoTour) {
      state.autoTour = false;
      syncButtons();
    }
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = getCanvasPoint(e);
    if (!state.dragging) {
      // Subtle pointer cursor feedback over clickable Polaroids
      const hit = !state.wishing && (state.zoomed || hitTestPolaroid(pt.x, pt.y) >= 0);
      canvas.style.cursor = hit ? "pointer" : "grab";
      return;
    }

    const dx = pt.x - state.dragLastX;
    state.dragLastX = pt.x;
    const totalDx = pt.x - state.dragStartX;
    const totalDy = pt.y - state.dragStartY;

    if (Math.hypot(totalDx, totalDy) > 7) {
      state.dragMoved = true;
    }

    if (state.zoomed || state.wishing) {
      state.swipeDeltaX = totalDx;
    } else {
      state.rotY += dx * 0.0075;
      state.rotVel = Math.max(-2.5, Math.min(2.5, dx * 0.22));
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    const pt = getCanvasPoint(e);
    const totalDx = pt.x - state.dragStartX;

    if (state.dragMoved) {
      if ((state.zoomed || state.wishing) && Math.abs(totalDx) > 42) {
        stepPhoto(totalDx < 0 ? 1 : -1);
      }
      state.swipeDeltaX = 0;
      return;
    }

    state.swipeDeltaX = 0;

    // Tap action
    if (state.wishing) {
      toggleWish(false);
      return;
    }

    if (state.zoomed) {
      // Tapping zoomed card or backdrop closes zoom seamlessly
      state.zoomed = false;
      syncButtons();
      return;
    }

    const hitIdx = hitTestPolaroid(pt.x, pt.y);
    if (hitIdx >= 0) {
      openPhotoZoom(hitIdx);
      return;
    }

    // Tapping tree foliage toggles tree <-> nebula just like the reference!
    setExpanded(!state.expanded);
  });

  canvas.addEventListener("pointercancel", () => {
    state.dragging = false;
    state.swipeDeltaX = 0;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") stepPhoto(-1);
    else if (e.key === "ArrowRight") stepPhoto(1);
    else if (e.key === "Escape") {
      if (state.zoomed) {
        state.zoomed = false;
        syncButtons();
      } else if (state.wishing) {
        toggleWish(false);
      }
    }
  });

  /* =========================================================================
   * 10. Built-in Warm Celesta / Christmas Music Box Synthesizer
   * ======================================================================= */
  let audioCtx = null;
  let melodyTimer = null;
  let melodyIdx = 0;

  const FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, R: 0,
  };

  const SONG = [
    ["D4", 1], ["G4", 1], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["Fs4", 0.5],
    ["E4", 1], ["E4", 1], ["E4", 1], ["A4", 1], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
    ["Fs4", 1], ["D4", 1], ["D4", 1], ["B4", 1], ["B4", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5],
    ["G4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5], ["E4", 1], ["A4", 1], ["Fs4", 1], ["G4", 2.2], ["R", 0.8],
    ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 3], ["R", 1],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 3], ["R", 1],
  ];

  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function playNote(freq, dur, vol = 0.07) {
    if (!audioCtx || !freq) return;
    const t0 = audioCtx.currentTime;
    const o1 = audioCtx.createOscillator();
    const o2 = audioCtx.createOscillator();
    const g1 = audioCtx.createGain();
    const g2 = audioCtx.createGain();

    o1.type = "sine";
    o1.frequency.setValueAtTime(freq, t0);
    o2.type = "triangle";
    o2.frequency.setValueAtTime(freq * 2, t0);

    g2.gain.setValueAtTime(0.16, t0);
    g2.gain.exponentialRampToValueAtTime(0.001, t0 + dur * 0.55);

    g1.gain.setValueAtTime(0.0001, t0);
    g1.gain.linearRampToValueAtTime(vol, t0 + 0.014);
    g1.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.55, dur * 1.5));

    o1.connect(g1);
    o2.connect(g2);
    g2.connect(g1);
    g1.connect(audioCtx.destination);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + Math.max(0.6, dur * 1.55));
    o2.stop(t0 + Math.max(0.6, dur * 1.55));
  }

  function playBellChime(root = 523.25) {
    if (!audioCtx || audioCtx.state !== "running") return;
    [root, root * 1.25, root * 1.5].forEach((f, i) => {
      setTimeout(() => playNote(f, 0.45, 0.035), i * 70);
    });
  }

  function tickMelody() {
    if (!state.musicOn) return;
    const [n, beats] = SONG[melodyIdx % SONG.length];
    melodyIdx++;
    const beatMs = 335;
    const dur = (beats * beatMs) / 1000;
    if (FREQ[n]) {
      playNote(FREQ[n], dur, 0.072);
      if (beats >= 1.5) playNote(FREQ[n] * 0.5, dur * 1.25, 0.024);
    }
    melodyTimer = setTimeout(tickMelody, beats * beatMs);
  }

  audioBtn.addEventListener("click", () => {
    initAudio();
    state.musicOn = !state.musicOn;
    audioBtn.setAttribute("aria-pressed", String(state.musicOn));
    if (state.musicOn) {
      tickMelody();
      showToast("圣诞八音盒已开启 ♫");
    } else {
      clearTimeout(melodyTimer);
    }
  });

  /* =========================================================================
   * 11. Offline Camera Motion Gesture Control
   * ======================================================================= */
  let camStream = null;
  let camRaf = null;
  const motionC = document.createElement("canvas");
  motionC.width = 64;
  motionC.height = 48;
  const motionCtx = motionC.getContext("2d", { willReadFrequently: true });
  let prevPixels = null;
  let prevMotionX = null;
  let lastGestureAt = 0;

  function stopCamera() {
    state.cameraOn = false;
    cameraBtn.setAttribute("aria-pressed", "false");
    cameraBtn.textContent = "开启手势";
    camHud.hidden = true;
    cancelAnimationFrame(camRaf);
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
    prevPixels = null;
    prevMotionX = null;
  }

  function pollCameraGesture() {
    if (!state.cameraOn) return;
    if (camVideo.readyState >= 2) {
      motionCtx.drawImage(camVideo, 0, 0, 64, 48);
      const data = motionCtx.getImageData(0, 0, 64, 48).data;
      if (prevPixels) {
        let sumX = 0;
        let active = 0;
        for (let y = 0; y < 48; y += 2) {
          for (let x = 0; x < 64; x += 2) {
            const k = (y * 64 + x) * 4;
            const diff =
              Math.abs(data[k] - prevPixels[k]) +
              Math.abs(data[k + 1] - prevPixels[k + 1]) +
              Math.abs(data[k + 2] - prevPixels[k + 2]);
            if (diff > 78) {
              sumX += 64 - x;
              active++;
            }
          }
        }
        const now = performance.now();
        if (active > 250 && now - lastGestureAt > 1500) {
          lastGestureAt = now;
          setExpanded(!state.expanded);
          camStatus.textContent = state.expanded ? "已展开星河 ✨" : "已聚成树形 🎄";
        } else if (active > 24) {
          const cx = sumX / active;
          if (prevMotionX !== null) {
            const dx = cx - prevMotionX;
            if (Math.abs(dx) > 4.5) {
              if ((state.zoomed || state.wishing) && Math.abs(dx) > 9.5 && now - lastGestureAt > 780) {
                lastGestureAt = now;
                stepPhoto(dx < 0 ? 1 : -1);
              } else {
                state.rotVel = dx * 0.25;
              }
              camStatus.textContent = dx > 0 ? "向右挥动 →" : "← 向左挥动";
            }
          }
          prevMotionX = cx;
        } else {
          prevMotionX = null;
        }
      }
      prevPixels = new Uint8ClampedArray(data);
    }
    camRaf = requestAnimationFrame(pollCameraGesture);
  }

  cameraBtn.addEventListener("click", async () => {
    if (state.cameraOn) {
      stopCamera();
      showToast("手势控制已关闭");
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("当前环境不支持摄像头手势");
      return;
    }
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 240 }, height: { ideal: 180 } },
        audio: false,
      });
      camVideo.srcObject = camStream;
      await camVideo.play();
      state.cameraOn = true;
      cameraBtn.setAttribute("aria-pressed", "true");
      cameraBtn.textContent = "关闭手势";
      camHud.hidden = false;
      camStatus.textContent = "左右挥手旋转 · 大幅挥动展开";
      showToast("手势已开启，试试左右挥手 👋");
      pollCameraGesture();
    } catch (_) {
      showToast("未获取摄像头权限，可直接触屏滑动");
    }
  });

  /* =========================================================================
   * 12. Main Silky 60/120fps Render Loop
   * ======================================================================= */
  let prevTime = performance.now();

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);
    const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;

    // 1) Auto Tour sequencer
    if (state.autoTour) {
      state.autoTimer += dt;
      if (state.autoTimer > 3.2) {
        state.autoTimer = 0;
        stepPhoto(1);
      }
    }

    // 2) Critically-damped spring interpolation
    state.expandMix = damp(state.expandMix, state.expanded ? 1 : 0, 5.4, dt);
    state.zoomMix = damp(state.zoomMix, state.zoomed ? 1 : 0, 7.5, dt);
    state.wishMix = damp(state.wishMix, state.wishing ? 1 : 0, 6.2, dt);
    state.slideOffset = damp(state.slideOffset, 0, 9.5, dt);
    state.wishSlide = damp(state.wishSlide, 0, 8.5, dt);
    state.stormEnergy = Math.max(0, state.stormEnergy - dt * 0.24);

    if (!state.dragging) {
      const targetVel = state.wishing ? 0.08 : state.zoomed ? 0.10 : state.expanded ? 0.14 : 0.17;
      state.rotVel = damp(state.rotVel, targetVel, state.stormEnergy > 0.05 ? 1.4 : 3.2, dt);
      state.rotY += state.rotVel * dt;
    }

    const exp = smoothstep(state.expandMix);
    const zm = smoothstep(state.zoomMix);
    const wm = smoothstep(state.wishMix);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const cx = viewW * 0.5;
    const cy = viewH * 0.51;
    const unit = Math.min(viewW * 1.06, viewH * 0.80);

    // 3) Dreamy Rosy Stage Backdrop & Glowing Snowy Horizon Floor
    ctx.fillStyle = "#ffe3ee";
    ctx.fillRect(0, 0, viewW, viewH);

    const bgGlow = ctx.createRadialGradient(cx, cy * 0.92, unit * 0.04, cx, cy * 0.95, Math.max(viewW, viewH) * 0.68);
    bgGlow.addColorStop(0, "#f29ab9");
    bgGlow.addColorStop(0.46, "#f7b5ce");
    bgGlow.addColorStop(0.80, "#fcd1e2");
    bgGlow.addColorStop(1, "#ffe3ee");
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, viewW, viewH);

    // Translucent snowy horizon mist floor beneath the tree
    const floorY = cy + Y_BASE * unit * 0.94;
    const floorGrad = ctx.createLinearGradient(0, floorY - unit * 0.05, 0, viewH);
    floorGrad.addColorStop(0, "rgba(255, 240, 246, 0)");
    floorGrad.addColorStop(0.24, "rgba(255, 244, 249, 0.68)");
    floorGrad.addColorStop(0.65, "rgba(255, 232, 242, 0.85)");
    floorGrad.addColorStop(1, "#ffe3ee");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY - unit * 0.05, viewW, viewH - floorY + unit * 0.05);

    // Warm golden under-tree light pool on snow
    const underGlow = ctx.createRadialGradient(cx, floorY + unit * 0.04, 4, cx, floorY + unit * 0.04, unit * 0.48);
    underGlow.addColorStop(0, "rgba(255, 230, 165, 0.44)");
    underGlow.addColorStop(0.45, "rgba(255, 242, 220, 0.25)");
    underGlow.addColorStop(1, "rgba(255, 235, 242, 0)");
    ctx.fillStyle = underGlow;
    ctx.fillRect(0, floorY - unit * 0.2, viewW, unit * 0.5);

    // Delicate orbital rings in expanded nebula / wish mode
    const orbitAlpha = Math.max(exp * 0.34, wm * 0.26);
    if (orbitAlpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 242, 224, ${orbitAlpha})`;
      ctx.lineWidth = 1.1;
      [0.44, 0.64, 0.82].forEach((rx, idx) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy - unit * 0.02, unit * rx, unit * (0.20 + idx * 0.08), (idx - 1) * 0.09, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 4) Build Back (z < 0) and Front (z >= 0) 3D Render Queues around the Botanical Tree
    const backQueue = [];
    const frontQueue = [];
    const maxNebRx = Math.min(1.05, (viewW * 0.44) / Math.max(1, unit * 0.70));

    // 4a. Dual Parallel Interleaved 3D Spiral Ribbons (Gold & Crimson — 180° out of phase, ZERO overlap!)
    queueSpiralRibbon(
      {
        turns: 4.5,
        phase: -0.35,
        t0: 0.06,
        t1: 0.92,
        w0: 0.011,
        w1: 0.025,
        palette: "gold",
      },
      state.rotY,
      exp,
      cx,
      cy,
      unit,
      maxNebRx,
      backQueue,
      frontQueue
    );

    queueSpiralRibbon(
      {
        turns: 4.5,
        phase: -0.35 + Math.PI,
        t0: 0.06,
        t1: 0.92,
        w0: 0.010,
        w1: 0.022,
        palette: "red",
      },
      state.rotY,
      exp,
      cx,
      cy,
      unit,
      maxNebRx,
      backQueue,
      frontQueue
    );

    // 4b. Live 3D Pine Tufts (for organic rotational parallax)
    for (const tf of liveTufts) {
      const theta = tf.theta + state.rotY;
      const r = coneRadius(tf.t) * tf.rMul * (1 - exp * 0.10);
      const y3 = Y_APEX + tf.t * TREE_H;
      const x3 = Math.sin(theta) * r;
      const z3 = Math.cos(theta) * r;
      const persp = 1 / (1 - z3 * 0.22);
      const sx = cx + x3 * unit * persp;
      const sy = cy + y3 * unit * persp;
      const sz = tf.size * unit * persp;

      const cmd = {
        z: z3,
        draw(g) {
          g.save();
          g.globalAlpha = 0.55 * (1 - exp * 0.25);
          g.drawImage(tuftSprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
          g.restore();
        },
      };
      if (z3 < 0) backQueue.push(cmd);
      else frontQueue.push(cmd);
    }

    // 4c. Twinkling Warm Golden Fairy Lights
    for (const fo of fairyOrbs) {
      const theta = fo.theta + state.rotY * (1 - exp * 0.25);
      const treeR = coneRadius(fo.t) * fo.rMul;
      const treeY = Y_APEX + fo.t * TREE_H;
      const r = treeR + (fo.nebR - treeR) * exp;
      const y3 = treeY + (fo.nebY - treeY) * exp;
      const x3 = Math.sin(theta) * r * (1 + exp * 0.3);
      const z3 = Math.cos(theta) * r;
      const persp = 1 / (1 - z3 * 0.24);
      const sx = cx + x3 * unit * persp;
      const sy = cy + y3 * unit * persp;
      const pulse = 0.55 + 0.45 * Math.sin(now * 0.001 * fo.speed + fo.phase);
      const rad = fo.size * unit * persp * (0.75 + 0.55 * pulse);

      const cmd = {
        z: z3 + 0.01,
        draw(g) {
          const lg = g.createRadialGradient(sx, sy, 0, sx, sy, rad);
          lg.addColorStop(0, `rgba(255, 252, 224, ${0.95 * pulse})`);
          lg.addColorStop(0.35, `rgba(255, 218, 120, ${0.55 * pulse})`);
          lg.addColorStop(1, "rgba(255, 200, 90, 0)");
          g.fillStyle = lg;
          g.beginPath();
          g.arc(sx, sy, rad, 0, Math.PI * 2);
          g.fill();
        },
      };
      if (z3 < 0) backQueue.push(cmd);
      else frontQueue.push(cmd);
    }

    // 4d. Glossy Baubles, Candy Canes & Mini Faceted Gold Stars
    for (const b of baubles) {
      const localExp = smoothstep((state.expandMix - b.delay) / Math.max(0.01, 1 - b.delay));
      const treeTheta = b.theta + state.rotY;
      const nebTheta = b.nebTheta + state.rotY * 0.45;
      const treeR = coneRadius(b.t) * b.rMul;
      const treeY = Y_APEX + b.t * TREE_H;

      const xTree = Math.sin(treeTheta) * treeR;
      const zTree = Math.cos(treeTheta) * treeR;
      const xNeb = Math.sin(nebTheta) * b.nebR * 1.24;
      const zNeb = Math.cos(nebTheta) * b.nebR * 0.78;

      const x3 = xTree + (xNeb - xTree) * localExp;
      const y3 = treeY + (b.nebY - treeY) * localExp;
      const z3 = zTree + (zNeb - zTree) * localExp;
      const persp = 1 / (1 - z3 * 0.25);
      const sx = cx + x3 * unit * persp;
      const sy = cy + y3 * unit * persp;
      const sz = b.size * unit * persp * (1 + localExp * 0.14);

      const cmd = {
        z: z3 + 0.02,
        draw(g) {
          g.save();
          if (z3 < -0.05) g.globalAlpha = 0.72;
          g.translate(sx, sy);
          if (b.tilt) g.rotate(b.tilt + Math.sin(now * 0.0015 + b.t * 5) * 0.06);
          if (b.kind === "candy") {
            g.drawImage(b.sprite, -sz * 0.4, -sz * 0.55, sz * 0.8, sz * 1.1);
          } else {
            g.drawImage(b.sprite, -sz * 0.5, -sz * 0.5, sz, sz);
          }
          g.restore();
        },
      };
      if (z3 < 0) backQueue.push(cmd);
      else frontQueue.push(cmd);
    }

    // 4e. Stationary Wrapped 3D Gift Boxes resting calmly on the snowy floor ("礼物保持不动")
    GIFTS.forEach((gf) => {
      const persp = 1 / (1 - gf.z * 0.20);
      const sx = cx + gf.x * unit * persp;
      const sy = cy + (Y_BASE + gf.yOff) * unit * persp;
      const bw = gf.w * unit * persp;
      const bh = gf.h * unit * persp;

      frontQueue.push({
        z: gf.z + 0.14,
        draw(g) {
          g.save();
          if (wm > 0.02) g.globalAlpha = Math.max(0.28, 1 - wm * 0.65);
          draw3DGiftBox(g, sx, sy, bw, bh, gf.box, gf.rib, gf.angle, 0);
          g.restore();
        },
      });
    });

    // 4f. All 14 Polaroid Photo Cards (hidden smoothly during Blessing Postcard Mode)
    const polaroidVis = 1 - wm;
    if (polaroidVis > 0.01) {
      const nebSpanX = Math.min(viewW * 0.36, unit * 0.56);
      const nebSpanY = Math.min(viewH * 0.33, unit * 0.38);

      polaroidCards.forEach((card) => {
        const ts = card.treeSlot;
        const ns = card.nebSlot;

        const theta = ts.theta + state.rotY;
        const treeR = coneRadius(ts.t) * 0.96 + 0.035;
        const xTree = Math.sin(theta) * treeR;
        const yTree = Y_APEX + ts.t * TREE_H;
        const zTree = Math.cos(theta) * treeR;

        const treePersp = 1 / (1 - zTree * 0.25);
        const sxTree = cx + xTree * unit * treePersp;
        const syTree = cy + yTree * unit * treePersp;

        // Viewport-safe orbital coordinates in nebula mode so zero cards ever clip on narrow phones
        const driftX = Math.sin(now * 0.0011 + card.idx * 0.9) * 5;
        const driftY = Math.cos(now * 0.0013 + card.idx * 0.7) * 5;
        const sxNeb = cx + ns.ux * nebSpanX + driftX;
        const syNeb = cy + ns.uy * nebSpanY + driftY;

        const sx = sxTree + (sxNeb - sxTree) * exp;
        const sy = syTree + (syNeb - syTree) * exp;
        const z3 = zTree + (ns.nz + 0.35 - zTree) * exp;

        const treeCardW = unit * 0.128 * treePersp;
        const nebCardW = Math.min(viewW * 0.185, unit * 0.145) * ns.scale;
        const cw = treeCardW + (nebCardW - treeCardW) * exp;
        const ch = cw * 1.275;
        const tilt = ts.tilt + (ns.tilt - ts.tilt) * exp;

        const backDim = zTree < -0.04 ? Math.max(0.25, 0.78 + zTree * 1.1) : 1.0;
        const cardAlpha = polaroidVis * (backDim + (1 - backDim) * exp);

        card.lastScreen = { x: sx, y: sy, w: cw, h: ch, tilt };

        if (cardAlpha > 0.35 && !(zm > 0.4 && card.idx === state.activePhoto)) {
          card.hitBox = { x: sx, y: sy, w: cw, h: ch, z: z3, tilt };
        } else {
          card.hitBox = { x: 0, y: 0, w: 0, h: 0, z: -9, tilt: 0 };
        }

        if (zm > 0.01 && card.idx === state.activePhoto) {
          return;
        }

        const cmd = {
          z: z3 + 0.18,
          draw(g) {
            g.save();
            g.globalAlpha = cardAlpha;
            g.translate(sx, sy);
            g.rotate(tilt);

            g.shadowColor = "rgba(68, 16, 38, 0.26)";
            g.shadowBlur = 14;
            g.shadowOffsetY = 6;
            g.drawImage(card.photo.cardSprite, -cw * 0.5, -ch * 0.5, cw, ch);
            g.restore();
          },
        };

        if (zTree < -0.04 && exp < 0.35) backQueue.push(cmd);
        else frontQueue.push(cmd);
      });
    } else {
      polaroidCards.forEach((c) => {
        c.hitBox = { x: 0, y: 0, w: 0, h: 0, z: -9, tilt: 0 };
      });
    }

    // 5) Draw Back 3D Queue -> Center Botanical Pine Tree -> Top 3D Star -> Front 3D Queue
    backQueue.sort((a, b) => a.z - b.z);
    for (const item of backQueue) item.draw(ctx);

    // Draw Pre-Baked Lush Botanical Evergreen Tree
    const treeScale = 1 - exp * 0.11;
    const spriteH = TREE_H * 1.21 * unit * treeScale;
    const spriteW = spriteH * (treeSprite.width / treeSprite.height);
    const treeCenterY = cy + ((Y_APEX + Y_BASE) * 0.5) * unit + unit * 0.01;
    ctx.save();
    ctx.globalAlpha = 1 - exp * 0.08;
    ctx.drawImage(treeSprite, cx - spriteW * 0.5, treeCenterY - spriteH * 0.5, spriteW, spriteH);
    ctx.restore();

    // Draw Top Glowing 10-Facet Beveled 3D Golden Star
    const starY = cy + (Y_APEX - 0.025) * unit * treeScale;
    const starR = unit * 0.072 * (1 - exp * 0.06);
    const starHalo = ctx.createRadialGradient(cx, starY, starR * 0.1, cx, starY, starR * 2.4);
    starHalo.addColorStop(0, "rgba(255, 245, 190, 0.82)");
    starHalo.addColorStop(0.4, "rgba(255, 214, 112, 0.32)");
    starHalo.addColorStop(1, "rgba(255, 210, 110, 0)");
    ctx.fillStyle = starHalo;
    ctx.beginPath();
    ctx.arc(cx, starY, starR * 2.4, 0, Math.PI * 2);
    ctx.fill();
    drawFacetedStar(ctx, cx, starY, starR, starR * 0.43, Math.sin(now * 0.0012) * 0.06);

    frontQueue.sort((a, b) => a.z - b.z);
    for (const item of frontQueue) item.draw(ctx);

    // 6) Exquisite Filigree Ice-Crystal Snowflakes & Dreamy Bokeh Motes
    const stormMul = 1 + state.stormEnergy * 4.8;
    for (const sf of snowflakes) {
      sf.y += sf.vy * dt * stormMul;
      sf.x += (sf.vx + state.stormEnergy * 0.36 + Math.sin(now * 0.0014 + sf.wobblePhase) * 0.015) * dt;
      sf.rot += sf.vrot * dt * stormMul;
      if (sf.y > 1.07) {
        sf.y = -0.07;
        sf.x = Math.random();
      }
      if (sf.x > 1.07) sf.x -= 1.14;
      if (sf.x < -0.07) sf.x += 1.14;

      const fx = sf.x * viewW;
      const fy = sf.y * viewH;
      if (sf.crystal) {
        const spr = snowflakeSprites[sf.variant];
        const sz = sf.r * 2.1;
        const twinkle = 0.85 + 0.15 * Math.sin(now * 0.003 + sf.wobblePhase);
        ctx.save();
        ctx.globalAlpha = sf.alpha * twinkle;
        ctx.translate(fx, fy);
        ctx.rotate(sf.rot);
        ctx.drawImage(spr, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${sf.alpha})`;
        ctx.beginPath();
        ctx.arc(fx, fy, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7) Romantic Dusty Mauve-Plum Vignette Overlay (for Photo Zoom & Blessing Modes)
    const dimMix = Math.max(zm, wm);
    if (dimMix > 0.01) {
      const vig = ctx.createRadialGradient(cx, cy, unit * 0.1, cx, cy, Math.max(viewW, viewH) * 0.78);
      vig.addColorStop(0, `rgba(136, 56, 90, ${0.46 * dimMix})`);
      vig.addColorStop(0.7, `rgba(122, 46, 78, ${0.62 * dimMix})`);
      vig.addColorStop(1, `rgba(150, 72, 104, ${0.42 * dimMix})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // 8) Foreground In-Canvas Silky High-Res Polaroid Zoom Layer
    if (zm > 0.01) {
      const activeCard = polaroidCards[state.activePhoto];
      const from = activeCard.lastScreen;
      const isLand = !!activeCard.photo.landscape;

      const maxZoomH = viewH * 0.80;
      const maxZoomW = viewW * 0.84;
      const aspect = isLand ? 1.14 : 0.775; // w / h
      let targetH = maxZoomH;
      let targetW = targetH * aspect;
      if (targetW > maxZoomW) {
        targetW = maxZoomW;
        targetH = targetW / aspect;
      }

      const dragShift = state.dragging ? state.swipeDeltaX * 0.85 : 0;
      const slideShift = state.slideOffset * viewW * 0.42;

      const zx = from.x + (cx + dragShift + slideShift - from.x) * zm;
      const zy = from.y + (cy - from.y) * zm;
      const zw = from.w + (targetW - from.w) * zm;
      const zh = from.h + (targetH - from.h) * zm;
      const zTilt = from.tilt * (1 - zm) + (dragShift / viewW) * 0.12 * zm;

      drawZoomedHighResPolaroid(ctx, activeCard, zx, zy, zw, zh, zTilt, 1);
    }

    // 9) Foreground Holiday Postcard Arcs & Editorial Bilingual Blessing Layer
    if (wm > 0.01) {
      ctx.save();
      ctx.globalAlpha = wm;

      const cardW = Math.min(viewW * 0.20, unit * 0.22, 128);
      const cardH = cardW * 0.68;
      const arcSpanX = Math.min(viewW * 0.38, unit * 0.44);

      // Top 4-card arc & Bottom 4-card arc (exact layout from reference!)
      for (let i = 0; i < 8; i++) {
        const isTop = i < 4;
        const col = i % 4; // 0..3
        const u = (col / 3) * 2 - 1; // -1..1
        const tx = cx + u * arcSpanX;
        const arcCurve = (1 - u * u) * (isTop ? -unit * 0.035 : unit * 0.035);
        const baseY = isTop ? cy - unit * 0.34 : cy + unit * 0.34;
        const flyOffset = (1 - wm) * (isTop ? -60 : 60);
        const ty = baseY + arcCurve + flyOffset;
        const tilt = isTop ? u * 0.14 : -u * 0.14;
        const bItem = BLESSINGS[i];
        drawHolidayPostcard(ctx, tx, ty, cardW, cardH, tilt, bItem.card, bItem.dark, i === state.wishIndex);
      }

      // Large Center Editorial Serif English + Chinese Blessing Text
      const activeBless = BLESSINGS[state.wishIndex];
      const textShiftX = (state.dragging ? state.swipeDeltaX * 0.45 : 0) + state.wishSlide * viewW * 0.28;
      const textRiseY = (1 - wm) * 18;

      ctx.save();
      ctx.translate(cx + textShiftX, cy - unit * 0.03 + textRiseY);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(68, 14, 36, 0.48)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 3;

      const enSize = Math.max(20, Math.min(36, Math.round(Math.min(viewW * 0.072, unit * 0.072))));
      const lineGap = enSize * 1.24;
      ctx.fillStyle = "#fff5dc";
      ctx.font = `400 ${enSize}px Georgia, "Times New Roman", serif`;
      ctx.fillText(activeBless.en1, 0, -lineGap * 1.05);
      ctx.fillText(activeBless.en2, 0, -lineGap * 0.05);
      ctx.font = `italic 400 ${enSize}px Georgia, "Times New Roman", serif`;
      ctx.fillText(activeBless.en3, 0, lineGap * 0.95);

      const cnSize = Math.max(14, Math.min(20, Math.round(enSize * 0.54)));
      ctx.fillStyle = "rgba(255, 244, 232, 0.94)";
      ctx.font = `400 ${cnSize}px "Songti SC", "STSong", "Noto Serif SC", "Microsoft YaHei", serif`;
      ctx.fillText(activeBless.cn, 0, lineGap * 2.1);
      ctx.restore();

      ctx.restore();
    }

    ctx.restore();
  }

  syncButtons();
  requestAnimationFrame(renderFrame);
})();
