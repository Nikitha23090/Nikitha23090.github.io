(() => {
  const canvas = document.getElementById("world-3d");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    scrollProgress: 0,
    chapter: "about",
    activeSkill: null,
    activeExp: 0,
    theme: document.documentElement.getAttribute("data-theme") || "dark",
    pointerX: 0,
    pointerY: 0,
    smoothX: 0,
    smoothY: 0,
    time: 0,
    bursts: []
  };

  window.NikithaWorld3D = {
    setChapter(chapter) {
      state.chapter = chapter || "about";
    },
    setScrollProgress(p) {
      state.scrollProgress = Math.max(0, Math.min(1, p));
    },
    setTheme(theme) {
      state.theme = theme === "light" ? "light" : "dark";
    },
    setActiveSkill(layer) {
      state.activeSkill = layer || null;
    },
    setActiveExp(idx) {
      state.activeExp = Number(idx) || 0;
    },
    triggerBurst(x, y, warm = false) {
      if (prefersReduced) return;
      const cx = x ?? state.width * 0.72;
      const cy = y ?? state.height * 0.55;
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.35;
        const speed = 1.1 + Math.random() * 2.6;
        state.bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (warm ? 1.2 : 0),
          life: 1,
          decay: 0.015 + Math.random() * 0.014,
          r: 2 + Math.random() * 3.2,
          warm
        });
      }
    }
  };

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      state.pointerX = (e.clientX / state.width - 0.5) * 2;
      state.pointerY = (e.clientY / state.height - 0.5) * 2;
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------
     3D Math & Perspective Helpers
     ------------------------------------------------------------------ */
  function rotate3D(p, rx, ry, rz) {
    let { x, y, z } = p;
    // Rotate X
    const cy1 = Math.cos(rx);
    const sy1 = Math.sin(rx);
    let y1 = y * cy1 - z * sy1;
    let z1 = y * sy1 + z * cy1;
    y = y1;
    z = z1;
    // Rotate Y
    const cx1 = Math.cos(ry);
    const sx1 = Math.sin(ry);
    let x2 = x * cx1 + z * sx1;
    let z2 = -x * sx1 + z * cx1;
    x = x2;
    z = z2;
    // Rotate Z
    if (rz) {
      const cz1 = Math.cos(rz);
      const sz1 = Math.sin(rz);
      const x3 = x * cz1 - y * sz1;
      const y3 = x * sz1 + y * cz1;
      x = x3;
      y = y3;
    }
    return { x, y, z };
  }

  function project(p, originX, originY, fov = 680) {
    const camZ = 520;
    const scale = fov / Math.max(80, camZ + p.z);
    return {
      x: originX + p.x * scale,
      y: originY + p.y * scale,
      scale,
      z: p.z
    };
  }

  /* ------------------------------------------------------------------
     Ambient 3D Starfield / Dust Particles
     ------------------------------------------------------------------ */
  const stars = Array.from({ length: 110 }, (_, i) => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1200,
    z: Math.random() * 900 - 200,
    size: 0.9 + Math.random() * 1.9,
    hue: i % 5 === 0 ? "gold" : i % 3 === 0 ? "cyan" : "base",
    phase: Math.random() * Math.PI * 2
  }));

  /* ------------------------------------------------------------------
     3D Geometry Builders
     ------------------------------------------------------------------ */
  // Geodesic-style Icosahedron vertices & edges
  const phi = (1 + Math.sqrt(5)) / 2;
  const icoVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const icoEdges = [];
  for (let i = 0; i < icoVerts.length; i++) {
    for (let j = i + 1; j < icoVerts.length; j++) {
      const d = Math.hypot(
        icoVerts[i].x - icoVerts[j].x,
        icoVerts[i].y - icoVerts[j].y,
        icoVerts[i].z - icoVerts[j].z
      );
      if (d < 1.15) icoEdges.push([i, j]);
    }
  }

  // Octahedron for Education Monolith Crowns
  const octVerts = [
    { x: 0, y: -1.35, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 0, z: -1 },
    { x: 0, y: 1.35, z: 0 }
  ];
  const octEdges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1]
  ];

  // Skills 4-Cluster 3D Tech Constellation
  const skillClusters = [
    { id: "languages", cx: -115, cy: -85, cz: -30, colorKey: "cyan", nodes: 5 },
    { id: "frameworks", cx: 115, cy: -55, cz: 35, colorKey: "gold", nodes: 5 },
    { id: "systems", cx: -85, cy: 95, cz: 45, colorKey: "blue", nodes: 5 },
    { id: "ai", cx: 95, cy: 90, cz: -45, colorKey: "emerald", nodes: 6 }
  ].map((cluster) => {
    const pts = [{ x: cluster.cx, y: cluster.cy, z: cluster.cz, isHub: true }];
    for (let i = 0; i < cluster.nodes; i++) {
      const a = (Math.PI * 2 * i) / cluster.nodes;
      const elev = ((i % 2) * 2 - 1) * 26;
      pts.push({
        x: cluster.cx + Math.cos(a) * 56,
        y: cluster.cy + elev,
        z: cluster.cz + Math.sin(a) * 56,
        isHub: false
      });
    }
    return { ...cluster, pts };
  });

  // Rising warm coffee-steam bokeh motes for Contact
  const coffeeMotes = Array.from({ length: 34 }, () => ({
    x: 0.56 + Math.random() * 0.36,
    y: Math.random(),
    r: 1.5 + Math.random() * 4.2,
    vy: 0.0005 + Math.random() * 0.001,
    sway: Math.random() * Math.PI * 2,
    warm: Math.random() > 0.3
  }));

  function palette() {
    if (state.theme === "light") {
      return {
        cyan: "11, 110, 104",
        gold: "194, 114, 34",
        emerald: "16, 138, 96",
        blue: "26, 115, 232",
        red: "217, 48, 37",
        star: "30, 56, 82"
      };
    }
    return {
      cyan: "34, 211, 238",
      gold: "234, 179, 8",
      emerald: "52, 211, 153",
      blue: "96, 165, 250",
      red: "248, 113, 113",
      star: "203, 213, 225"
    };
  }

  function drawRing3D(cx, cy, radius, tiltX, tiltY, rotZ, rgb, alpha, lineWidth = 1.35) {
    const steps = 64;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (Math.PI * 2 * i) / steps;
      const p = rotate3D(
        { x: Math.cos(a) * radius, y: Math.sin(a) * radius, z: 0 },
        tiltX,
        tiltY,
        rotZ
      );
      const proj = project(p, cx, cy);
      if (i === 0) ctx.moveTo(proj.x, proj.y);
      else ctx.lineTo(proj.x, proj.y);
    }
    ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Orbiting luminous satellite dot on ring
    const satA = state.time * 0.9 + rotZ;
    const satP = rotate3D(
      { x: Math.cos(satA) * radius, y: Math.sin(satA) * radius, z: 0 },
      tiltX,
      tiltY,
      rotZ
    );
    const satProj = project(satP, cx, cy);
    ctx.beginPath();
    ctx.arc(satProj.x, satProj.y, Math.max(2, 3.6 * satProj.scale), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, alpha * 2.2)})`;
    ctx.fill();
  }

  function drawGeodesic(cx, cy, radius, rx, ry, rgb, alpha) {
    const transformed = icoVerts.map((v) =>
      project(rotate3D({ x: v.x * radius, y: v.y * radius, z: v.z * radius }, rx, ry, 0), cx, cy)
    );
    ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const [a, b] of icoEdges) {
      ctx.moveTo(transformed[a].x, transformed[a].y);
      ctx.lineTo(transformed[b].x, transformed[b].y);
    }
    ctx.stroke();

    for (const pt of transformed) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1.4, 2.3 * pt.scale), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.95, alpha * 1.9)})`;
      ctx.fill();
    }
  }

  function drawEducationMonoliths(cx, cy, colors) {
    const pillars = [
      { ox: -130, h: 175, w: 34, rgb: colors.cyan, phase: 0 },
      { ox: 0, h: 235, w: 42, rgb: colors.gold, phase: 1.4 },
      { ox: 130, h: 160, w: 32, rgb: colors.emerald, phase: 2.8 }
    ];

    // Encircling Gold & Cyan Orbital Ring
    drawRing3D(
      cx,
      cy + 20,
      215,
      1.12 + state.smoothY * 0.16,
      state.smoothX * 0.22,
      state.time * 0.18,
      colors.gold,
      state.theme === "light" ? 0.34 : 0.42,
      1.6
    );
    drawRing3D(
      cx,
      cy + 15,
      175,
      1.26 - state.smoothY * 0.12,
      -state.smoothX * 0.18,
      -state.time * 0.24,
      colors.cyan,
      state.theme === "light" ? 0.26 : 0.34,
      1.2
    );

    for (const p of pillars) {
      const x = cx + p.ox + state.smoothX * 18;
      const baseY = cy + 125;
      const topY = baseY - p.h;

      // Translucent tapered 3D glass prism pillar
      const grad = ctx.createLinearGradient(x, topY, x, baseY);
      grad.addColorStop(0, `rgba(${p.rgb}, ${state.theme === "light" ? 0.28 : 0.32})`);
      grad.addColorStop(1, `rgba(${p.rgb}, 0.03)`);

      ctx.beginPath();
      ctx.moveTo(x - p.w * 0.72, topY);
      ctx.lineTo(x + p.w * 0.72, topY);
      ctx.lineTo(x + p.w, baseY);
      ctx.lineTo(x - p.w, baseY);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `rgba(${p.rgb}, ${state.theme === "light" ? 0.4 : 0.46})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Center vertical ridge highlight
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, baseY);
      ctx.strokeStyle = `rgba(${p.rgb}, 0.25)`;
      ctx.stroke();

      // Floating Spinning Octahedron Crystal Crown
      const bob = Math.sin(state.time * 1.6 + p.phase) * 7;
      const crystalY = topY - 38 + bob;
      const radius = p.w * 0.56;
      const pts = octVerts.map((v) =>
        project(
          rotate3D(
            { x: v.x * radius, y: v.y * radius, z: v.z * radius },
            0.35 + state.smoothY * 0.3,
            state.time * 0.9 + p.phase + state.smoothX * 0.5,
            0
          ),
          x,
          crystalY
        )
      );
      ctx.strokeStyle = `rgba(${p.rgb}, ${state.theme === "light" ? 0.72 : 0.85})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const [a, b] of octEdges) {
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
      }
      ctx.stroke();
    }
  }

  // Smooth per-layer animation state for 4-layer 3D isometric stack + constellation
  const isoStackDefs = [
    { id: "languages", code: "01", label: "01 · LANGUAGES", baseY: -102, colorKey: "cyan", nodes: 5, expand: 0 },
    { id: "frameworks", code: "02", label: "02 · FRAMEWORKS & UI", baseY: -34, colorKey: "gold", nodes: 5, expand: 0 },
    { id: "systems", code: "03", label: "03 · DATABASES & SYSTEMS", baseY: 34, colorKey: "blue", nodes: 5, expand: 0 },
    { id: "ai", code: "04", label: "04 · AI, AGENTS & CI/CD", baseY: 102, colorKey: "emerald", nodes: 6, expand: 0 }
  ];

  function drawSkillsConstellation(cx, cy, colors) {
    const activeId = state.activeSkill;
    const activeIdx = isoStackDefs.findIndex((l) => l.id === activeId);
    const rotY = Math.sin(state.time * 0.25) * 0.14 + state.smoothX * 0.28;
    const rotX = 0.44 + state.smoothY * 0.14;
    const isLight = state.theme === "light";

    // Smoothly interpolate each layer's maximize/expand value
    for (const layer of isoStackDefs) {
      const target = layer.id === activeId ? 1 : 0;
      layer.expand += (target - layer.expand) * (prefersReduced ? 1 : 0.12);
    }

    // Central vertical telemetry spine + rising signal pulses
    const topSpine = project(rotate3D({ x: 0, y: -158, z: 0 }, rotX, rotY, 0), cx, cy);
    const botSpine = project(rotate3D({ x: 0, y: 158, z: 0 }, rotX, rotY, 0), cx, cy);
    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = `rgba(${colors.cyan}, ${isLight ? 0.28 : 0.32})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(topSpine.x, topSpine.y);
    ctx.lineTo(botSpine.x, botSpine.y);
    ctx.stroke();
    ctx.restore();

    // Two luminous signal orbs gliding up the central spine
    for (let k = 0; k < 2; k++) {
      const t = ((state.time * 0.28 + k * 0.5) % 1);
      const sy = 148 - t * 296;
      const sp = project(rotate3D({ x: 0, y: sy, z: 0 }, rotX, rotY, 0), cx, cy);
      const sRgb = k === 0 ? colors.cyan : colors.gold;
      const sFade = Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${sRgb}, ${0.9 * sFade})`;
      ctx.fill();
    }

    // Draw layers from bottom (04) to top (01), with the maximized active layer drawn last on top
    const drawOrder = [3, 2, 1, 0];
    if (activeIdx >= 0) {
      drawOrder.splice(drawOrder.indexOf(activeIdx), 1);
      drawOrder.push(activeIdx);
    }

    for (const idx of drawOrder) {
      const layer = isoStackDefs[idx];
      const rgb = colors[layer.colorKey] || colors.cyan;
      const exp = layer.expand;
      const hasSelection = activeIdx >= 0;
      const isDimmed = hasSelection && idx !== activeIdx;
      const alphaMult = isDimmed ? 0.26 : 0.85 + exp * 0.15;

      // Spread non-selected layers smoothly away from the maximized layer
      let spreadOffset = 0;
      if (hasSelection && idx !== activeIdx) {
        spreadOffset = idx < activeIdx ? -24 : 24;
      }

      const bob = Math.sin(state.time * 1.45 + idx * 0.9) * (3.5 + exp * 2.5);
      const yPos = layer.baseY + spreadOffset + bob;

      // Maximize scale smoothly up to 1.32x when selected!
      const halfSize = 98 * (1 + exp * 0.32);
      const thickness = 11 * (1 + exp * 0.45);

      const cornersTop = [
        { x: 0, y: yPos, z: -halfSize },
        { x: halfSize, y: yPos, z: 0 },
        { x: 0, y: yPos, z: halfSize },
        { x: -halfSize, y: yPos, z: 0 }
      ].map((p) => project(rotate3D(p, rotX, rotY, 0), cx, cy));

      const cornersBot = [
        { x: 0, y: yPos + thickness, z: -halfSize },
        { x: halfSize, y: yPos + thickness, z: 0 },
        { x: 0, y: yPos + thickness, z: halfSize },
        { x: -halfSize, y: yPos + thickness, z: 0 }
      ].map((p) => project(rotate3D(p, rotX, rotY, 0), cx, cy));

      const centerP = project(rotate3D({ x: 0, y: yPos, z: 0 }, rotX, rotY, 0), cx, cy);

      // Orbiting 3D Tech Constellation Ring & Satellite Nodes around this layer
      const orbitR = halfSize * (1.28 + exp * 0.14);
      const satPts = [];
      for (let n = 0; n < layer.nodes; n++) {
        const ang = state.time * (0.35 + idx * 0.06) + (Math.PI * 2 * n) / layer.nodes;
        const nY = yPos + Math.sin(ang * 2 + idx) * (8 + exp * 5);
        const raw = { x: Math.cos(ang) * orbitR, y: nY, z: Math.sin(ang) * orbitR };
        satPts.push(project(rotate3D(raw, rotX, rotY, 0), cx, cy));
      }

      // Constellation rods connecting layer hub to orbiting satellite nodes
      ctx.strokeStyle = `rgba(${rgb}, ${(0.28 + exp * 0.34) * alphaMult})`;
      ctx.lineWidth = 1 + exp * 0.7;
      ctx.beginPath();
      for (let n = 0; n < satPts.length; n++) {
        const pt = satPts[n];
        const nextPt = satPts[(n + 1) % satPts.length];
        ctx.moveTo(centerP.x, centerP.y);
        ctx.lineTo(pt.x, pt.y);
        if (exp > 0.15) {
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(nextPt.x, nextPt.y);
        }
      }
      ctx.stroke();

      // Ambient halo glow when maximized
      if (exp > 0.05) {
        const halo = ctx.createRadialGradient(centerP.x, centerP.y, 6, centerP.x, centerP.y, halfSize * 1.45);
        halo.addColorStop(0, `rgba(${rgb}, ${0.28 * exp})`);
        halo.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(centerP.x, centerP.y, halfSize * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }

      // Extruded 3D Front-Left Side Wall
      ctx.beginPath();
      ctx.moveTo(cornersTop[3].x, cornersTop[3].y);
      ctx.lineTo(cornersTop[2].x, cornersTop[2].y);
      ctx.lineTo(cornersBot[2].x, cornersBot[2].y);
      ctx.lineTo(cornersBot[3].x, cornersBot[3].y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${rgb}, ${(isLight ? 0.2 : 0.26 + exp * 0.22) * alphaMult})`;
      ctx.fill();

      // Extruded 3D Front-Right Side Wall
      ctx.beginPath();
      ctx.moveTo(cornersTop[2].x, cornersTop[2].y);
      ctx.lineTo(cornersTop[1].x, cornersTop[1].y);
      ctx.lineTo(cornersBot[1].x, cornersBot[1].y);
      ctx.lineTo(cornersBot[2].x, cornersBot[2].y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${rgb}, ${(isLight ? 0.3 : 0.38 + exp * 0.24) * alphaMult})`;
      ctx.fill();

      // Top Glass Plane of Isometric Layer
      ctx.beginPath();
      ctx.moveTo(cornersTop[0].x, cornersTop[0].y);
      ctx.lineTo(cornersTop[1].x, cornersTop[1].y);
      ctx.lineTo(cornersTop[2].x, cornersTop[2].y);
      ctx.lineTo(cornersTop[3].x, cornersTop[3].y);
      ctx.closePath();
      ctx.fillStyle = isLight
        ? `rgba(255, 255, 255, ${(0.76 + exp * 0.16) * alphaMult})`
        : `rgba(12, 22, 38, ${(0.76 + exp * 0.16) * alphaMult})`;
      ctx.fill();
      ctx.fillStyle = `rgba(${rgb}, ${(0.1 + exp * 0.16) * alphaMult})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${rgb}, ${(0.55 + exp * 0.45) * alphaMult})`;
      ctx.lineWidth = 1.3 + exp * 1.1;
      ctx.stroke();

      // Satellite Constellation Nodes
      for (const pt of satPts) {
        const nr = (3.0 + exp * 2.2) * pt.scale;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(2, nr), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${0.9 * alphaMult})`;
        ctx.fill();
      }

      // Crisp Monospace Layer Label centered on top face
      ctx.save();
      ctx.font = `${exp > 0.3 ? "700" : "600"} ${(10 + exp * 2.5).toFixed(1)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLight
        ? `rgba(15, 23, 42, ${0.92 * alphaMult})`
        : `rgba(241, 245, 249, ${0.95 * alphaMult})`;
      ctx.fillText(layer.label, centerP.x, centerP.y);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------
     Main 60fps Render Loop
     ------------------------------------------------------------------ */
  function render() {
    ctx.clearRect(0, 0, state.width, state.height);

    if (!prefersReduced) {
      state.time += 0.012;
      state.smoothX += (state.pointerX - state.smoothX) * 0.06;
      state.smoothY += (state.pointerY - state.smoothY) * 0.06;
    }

    const colors = palette();
    const isWide = state.width > 860;
    const k = isWide
      ? Math.max(0.66, Math.min(1.12, Math.min(state.width / 1440, state.height / 900)))
      : Math.max(0.54, Math.min(0.84, state.width / 620));
    const focusX = isWide ? state.width * 0.74 : state.width * 0.52;
    const focusY = isWide ? state.height * 0.53 : state.height * 0.45;

    // 1. Continuous 3D Starfield / Depth Particles (flies gently along Z on scroll)
    const scrollZ = state.scrollProgress * 550;
    for (const s of stars) {
      let z = ((s.z - scrollZ) % 900 + 900) % 900 - 150;
      const p = project(
        {
          x: s.x + state.smoothX * 42,
          y: s.y + state.smoothY * 32,
          z
        },
        state.width * 0.5,
        state.height * 0.5
      );
      if (p.x < -10 || p.x > state.width + 10 || p.y < -10 || p.y > state.height + 10) continue;
      const twinkle = 0.45 + 0.55 * Math.sin(state.time * 1.4 + s.phase);
      const rgb = s.hue === "gold" ? colors.gold : s.hue === "cyan" ? colors.cyan : colors.star;
      const alpha = Math.min(0.75, p.scale * 0.42 * twinkle);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.6, s.size * p.scale * 0.75), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.fill();
    }

    // 2. Chapter-Specific Live Interactive 3D Landmarks
    const ch = state.chapter;

    if (ch === "about") {
      drawRing3D(
        focusX,
        focusY,
        (isWide ? 196 : 132) * k,
        0.92 + state.smoothY * 0.24,
        0.35 + state.smoothX * 0.3,
        state.time * 0.22,
        colors.cyan,
        0.38,
        1.4
      );
      drawRing3D(
        focusX,
        focusY,
        (isWide ? 158 : 108) * k,
        -0.78 + state.smoothY * 0.2,
        -0.4 + state.smoothX * 0.25,
        -state.time * 0.18,
        colors.gold,
        0.34,
        1.2
      );
    } else if (ch === "experience") {
      const roleColors = [colors.cyan, colors.blue, colors.emerald];
      const activeRgb = roleColors[state.activeExp % roleColors.length];
      drawRing3D(
        focusX - (isWide ? 24 * k : 0),
        focusY + 8,
        (isWide ? 182 : 124) * k,
        0.85 + state.smoothY * 0.28,
        state.smoothX * 0.35,
        state.time * 0.34,
        activeRgb,
        0.42,
        1.5
      );
      drawRing3D(
        focusX - (isWide ? 24 * k : 0),
        focusY + 8,
        (isWide ? 134 : 92) * k,
        -0.95 + state.smoothY * 0.2,
        -0.3 + state.smoothX * 0.28,
        -state.time * 0.42,
        colors.gold,
        0.34,
        1.15
      );
      drawGeodesic(
        focusX - (isWide ? 155 * k : 0),
        focusY - (isWide ? 115 * k : 95),
        36 * k,
        state.time * 0.4 + state.smoothY * 0.4,
        state.time * 0.55 + state.smoothX * 0.4,
        colors.emerald,
        0.4
      );
    } else if (ch === "projects") {
      drawGeodesic(
        focusX - (isWide ? 165 * k : 68),
        focusY - 118 * k,
        40 * k,
        state.time * 0.35 + state.smoothY * 0.35,
        state.time * 0.48 + state.smoothX * 0.45,
        colors.cyan,
        0.38
      );
      drawRing3D(
        focusX,
        focusY + 8,
        (isWide ? 208 : 136) * k,
        1.15 + state.smoothY * 0.16,
        state.smoothX * 0.22,
        state.time * 0.16,
        colors.gold,
        0.28,
        1.15
      );
    } else if (ch === "skills") {
      // Subtle orbiting ambient ring behind the main 4-layer Skills interactive showcase
      drawRing3D(
        state.width * 0.5,
        state.height * 0.52,
        290 * k,
        1.18 + state.smoothY * 0.14,
        state.smoothX * 0.18,
        state.time * 0.16,
        colors.cyan,
        0.18,
        1.1
      );
      drawRing3D(
        state.width * 0.5,
        state.height * 0.52,
        245 * k,
        -1.08 + state.smoothY * 0.12,
        -state.smoothX * 0.16,
        -state.time * 0.2,
        colors.gold,
        0.15,
        1.0
      );
    } else if (ch === "education") {
      // Subtle golden & cyan academic orbital rings framing the 3D graduate & campus scene
      drawRing3D(
        focusX,
        focusY + 6,
        (isWide ? 210 : 138) * k,
        1.08 + state.smoothY * 0.18,
        state.smoothX * 0.24,
        state.time * 0.18,
        colors.gold,
        0.34,
        1.35
      );
      drawRing3D(
        focusX,
        focusY + 6,
        (isWide ? 168 : 112) * k,
        -0.88 + state.smoothY * 0.16,
        -0.32 + state.smoothX * 0.22,
        -state.time * 0.22,
        colors.cyan,
        0.26,
        1.1
      );
      drawGeodesic(
        focusX - (isWide ? 165 * k : 68),
        focusY - 120 * k,
        32 * k,
        state.time * 0.35 + state.smoothY * 0.35,
        state.time * 0.5 + state.smoothX * 0.4,
        colors.gold,
        0.4
      );
    } else if (ch === "resume") {
      drawGeodesic(
        focusX,
        focusY,
        74 * k,
        state.time * 0.22 + state.smoothY * 0.28,
        state.time * 0.3 + state.smoothX * 0.35,
        colors.cyan,
        0.25
      );
      drawRing3D(
        focusX,
        focusY,
        136 * k,
        1.05 + state.smoothY * 0.15,
        state.smoothX * 0.2,
        state.time * 0.2,
        colors.gold,
        0.26,
        1.15
      );
    } else if (ch === "contact") {
      drawRing3D(
        focusX,
        focusY + 6,
        (isWide ? 182 : 126) * k,
        1.0 + state.smoothY * 0.18,
        state.smoothX * 0.25,
        state.time * 0.2,
        colors.gold,
        0.34,
        1.25
      );
      for (const m of coffeeMotes) {
        if (!prefersReduced) {
          m.y -= m.vy;
          if (m.y < 0.08) m.y = 0.94;
        }
        const mx = m.x * state.width + Math.sin(state.time * 1.4 + m.sway) * 16 + state.smoothX * 14;
        const my = m.y * state.height;
        const fade = Math.sin(m.y * Math.PI);
        const rgb = m.warm ? colors.gold : colors.cyan;
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 3.2);
        g.addColorStop(0, `rgba(${rgb}, ${0.52 * fade})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Interactive Click Sparkle Bursts
    for (let i = state.bursts.length - 1; i >= 0; i--) {
      const b = state.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.97;
      b.vy *= 0.97;
      b.life -= b.decay;
      if (b.life <= 0) {
        state.bursts.splice(i, 1);
        continue;
      }
      const rgb = b.warm ? colors.gold : colors.cyan;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${b.life * 0.85})`;
      ctx.fill();
    }

    if (!prefersReduced) {
      window.requestAnimationFrame(render);
    }
  }

  render();
})();
