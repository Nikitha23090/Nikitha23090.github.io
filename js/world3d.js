/* ==========================================================================
   Executive Ambient Aurora Backdrop — Nikitha Reddy Portfolio v2
   Calm, sophisticated big-tech obsidian canvas with slow-drifting atmospheric
   sapphire, cyan, and warm amber-gold light blooms (zero wireframe clutter).
   ========================================================================== */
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
    chapter: "about",
    activeExp: 0,
    activeSkill: "languages",
    scrollProgress: 0,
    pointerX: 0,
    pointerY: 0,
    smoothX: 0,
    smoothY: 0,
    time: 0,
    bursts: []
  };

  // Chapter-specific atmospheric bloom palette (subtle, calm, high-craft)
  const chapterPalettes = {
    about: {
      primary: [34, 211, 238],     // crisp cyan
      secondary: [59, 130, 246],   // deep sapphire
      warm: [234, 179, 8]          // warm amber-gold
    },
    experience: {
      primary: [66, 133, 244],     // Google blue
      secondary: [114, 72, 185],   // Google Forms violet
      warm: [52, 168, 83]          // Google green
    },
    projects: {
      primary: [34, 211, 238],     // monitor cyan
      secondary: [99, 102, 241],   // indigo screen glow
      warm: [234, 179, 8]          // subtle gold
    },
    skills: {
      primary: [34, 211, 238],
      secondary: [56, 189, 248],
      warm: [52, 211, 153]
    },
    education: {
      primary: [234, 179, 8],      // IITG warm gold
      secondary: [59, 130, 246],   // deep academic blue
      warm: [34, 211, 238]
    },
    resume: {
      primary: [59, 130, 246],
      secondary: [34, 211, 238],
      warm: [234, 179, 8]
    },
    contact: {
      primary: [234, 179, 8],      // warm coffee amber
      secondary: [34, 211, 238],
      warm: [52, 211, 153]
    }
  };

  // Smoothly interpolated RGB channels so chapter transitions feel effortless
  const current = {
    p: [34, 211, 238],
    s: [59, 130, 246],
    w: [234, 179, 8]
  };

  // Sparse, whisper-soft ambient dust motes (very minimal, executive feel)
  const motes = [];
  for (let i = 0; i < 42; i++) {
    motes.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.35,
      speed: 0.002 + Math.random() * 0.004,
      phase: Math.random() * Math.PI * 2,
      tone: i % 5 === 0 ? "warm" : i % 3 === 0 ? "primary" : "neutral"
    });
  }

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function lerpColor(arr, target, factor) {
    for (let i = 0; i < 3; i++) {
      arr[i] += (target[i] - arr[i]) * factor;
    }
  }

  function rgbStr(arr, alpha) {
    return `rgba(${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])}, ${alpha})`;
  }

  function drawBloom(cx, cy, radius, rgb, alpha) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, rgbStr(rgb, alpha));
    grad.addColorStop(0.42, rgbStr(rgb, alpha * 0.38));
    grad.addColorStop(1, "rgba(7, 11, 20, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function triggerBurst(x, y, warm = false) {
    if (prefersReduced) return;
    const pal = chapterPalettes[state.chapter] || chapterPalettes.about;
    const rgb = warm ? pal.warm : pal.primary;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.35;
      const sp = 0.8 + Math.random() * 2.2;
      state.bursts.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.3,
        life: 1,
        rgb
      });
    }
  }

  function render() {
    const { width: w, height: h } = state;
    ctx.clearRect(0, 0, w, h);

    if (!prefersReduced) {
      state.time += 0.006;
      state.smoothX += (state.pointerX - state.smoothX) * 0.045;
      state.smoothY += (state.pointerY - state.smoothY) * 0.045;
    }

    const target = chapterPalettes[state.chapter] || chapterPalettes.about;
    const colorEase = prefersReduced ? 1 : 0.035;
    lerpColor(current.p, target.primary, colorEase);
    lerpColor(current.s, target.secondary, colorEase);
    lerpColor(current.w, target.warm, colorEase);

    const t = state.time;
    const maxDim = Math.max(w, h);
    const driftX = state.smoothX * 36;
    const driftY = state.smoothY * 26;

    // 1. Primary Executive Ambient Aurora Bloom (upper-right sapphire/cyan)
    drawBloom(
      w * 0.78 + Math.sin(t * 0.7) * 48 - driftX,
      h * 0.24 + Math.cos(t * 0.55) * 34 - driftY,
      maxDim * 0.52,
      current.p,
      0.115
    );

    // 2. Deep Secondary Atmospheric Bloom (lower-left slate-indigo depth)
    drawBloom(
      w * 0.2 + Math.cos(t * 0.5) * 42 + driftX * 0.7,
      h * 0.78 + Math.sin(t * 0.6) * 30 + driftY * 0.7,
      maxDim * 0.48,
      current.s,
      0.095
    );

    // 3. Subtle Warm Amber-Gold Accent Bloom (shifts gently with scroll)
    drawBloom(
      w * (0.64 - state.scrollProgress * 0.26) + Math.sin(t * 0.45 + 1.2) * 34,
      h * (0.68 - Math.sin(state.scrollProgress * Math.PI) * 0.14) + Math.cos(t * 0.4) * 24,
      maxDim * 0.36,
      current.w,
      0.068
    );

    // 4. Whisper-soft ambient dust motes (calm depth, zero geometric noise)
    for (const m of motes) {
      const my = (m.y - state.scrollProgress * 0.18 - t * m.speed + 10) % 1;
      const mx = (m.x + Math.sin(t * 0.4 + m.phase) * 0.008 + 1) % 1;
      const x = mx * w + state.smoothX * 14 * m.r;
      const y = my * h + state.smoothY * 10 * m.r;
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + m.phase));
      const fill =
        m.tone === "warm"
          ? rgbStr(current.w, 0.26 * twinkle)
          : m.tone === "primary"
            ? rgbStr(current.p, 0.28 * twinkle)
            : `rgba(226, 232, 240, ${0.18 * twinkle})`;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    // 5. Gentle interaction shimmer bursts (subtle click feedback)
    for (let i = state.bursts.length - 1; i >= 0; i--) {
      const b = state.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.life -= 0.028;
      if (b.life <= 0) {
        state.bursts.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, 1.8 * b.life, 0, Math.PI * 2);
      ctx.fillStyle = rgbStr(b.rgb, b.life * 0.65);
      ctx.fill();
    }

    window.requestAnimationFrame(render);
  }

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

  resize();
  window.requestAnimationFrame(render);

  window.NikithaWorld3D = {
    setTheme() {},
    setChapter(id) {
      if (chapterPalettes[id]) state.chapter = id;
    },
    setActiveExp(idx) {
      state.activeExp = Number(idx) || 0;
    },
    setActiveSkill(id) {
      state.activeSkill = id || "languages";
    },
    setScrollProgress(ratio) {
      state.scrollProgress = Math.max(0, Math.min(1, ratio));
    },
    triggerBurst
  };
})();
