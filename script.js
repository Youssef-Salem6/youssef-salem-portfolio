(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const cardSlideIndex = {};

  // =====================================================================
  // 1. Creative Boot Transition
  // =====================================================================
  function initBootLoader() {
    const loader = document.getElementById('bootLoader');
    if (!loader) return;
    if (prefersReducedMotion) {
      loader.classList.add('done');
      return;
    }
    setTimeout(() => loader.classList.add('done'), 720);
  }

  // =====================================================================
  // 2. 3D Animated Galaxy Sphere + Rotating Geometric Polyhedra Background
  // =====================================================================
  function initParticlesAndParallax() {
    const canvas = document.getElementById('bgParticles');
    const ctx = canvas?.getContext('2d');
    const shapes = Array.from(document.querySelectorAll('[data-depth]'));
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    let w = 0;
    let h = 0;

    // 3D Rotation Helper
    function rotate3D(p, rx, ry, rz) {
      let { x, y, z } = p;
      // Rotate Y
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      // Rotate Z
      const cosZ = Math.cos(rz);
      const sinZ = Math.sin(rz);
      return {
        x: x1 * cosZ - y2 * sinZ,
        y: x1 * sinZ + y2 * cosZ,
        z: z2,
      };
    }

    // Build 3D Galaxy Sphere: Fibonacci Spherical Lattice + Spiral Star Arms + Orbital Rings
    const galaxyStars = [];
    const sphereCount = 260;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < sphereCount; i++) {
      const y = 1 - (i / (sphereCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const jitter = 0.86 + Math.random() * 0.28;
      galaxyStars.push({
        x: Math.cos(theta) * radiusAtY * jitter,
        y: y * jitter,
        z: Math.sin(theta) * radiusAtY * jitter,
        size: Math.random() * 1.9 + 0.75,
        tone: i % 5 === 0 ? 'mint' : i % 3 === 0 ? 'teal' : 'emerald',
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }

    // Spiral Galaxy Equatorial Arms wrapping around the sphere
    const spiralCount = 180;
    for (let i = 0; i < spiralCount; i++) {
      const arm = i % 3;
      const t = (i / spiralCount) * 3.8 + 0.35;
      const angle = t * 2.1 + (arm * Math.PI * 2) / 3;
      const r = 0.65 + (i / spiralCount) * 0.95;
      const spread = (Math.random() - 0.5) * 0.18;
      galaxyStars.push({
        x: Math.cos(angle) * r + spread,
        y: (Math.random() - 0.5) * 0.14,
        z: Math.sin(angle) * r + spread,
        size: Math.random() * 1.7 + 0.65,
        tone: arm === 0 ? 'mint' : arm === 1 ? 'emerald' : 'teal',
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }

    // Geodesic Orbital Latitude/Longitude Rings on the Galaxy Sphere
    const galaxyRings = [
      { tiltX: 0.45, tiltZ: 0.25, r: 1.08, color: 'rgba(16, 185, 129, 0.22)' },
      { tiltX: -0.65, tiltZ: 0.85, r: 1.28, color: 'rgba(45, 212, 191, 0.16)' },
      { tiltX: 1.15, tiltZ: -0.4, r: 1.48, color: 'rgba(52, 211, 153, 0.12)' },
    ];

    // 3D Wireframe Geometric Samples (Cube, Octahedron, Tetrahedron, Prism)
    const POLYHEDRA_TEMPLATES = {
      octahedron: {
        verts: [
          { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
          { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
          { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
        ],
        edges: [
          [0, 2], [0, 3], [0, 4], [0, 5],
          [1, 2], [1, 3], [1, 4], [1, 5],
          [2, 4], [4, 3], [3, 5], [5, 2],
        ],
      },
      cube: {
        verts: [
          { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 },
          { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
          { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 },
          { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
        ],
      },
      tetrahedron: {
        verts: [
          { x: 0, y: 1.1, z: 0 },
          { x: 1, y: -0.65, z: 0.6 },
          { x: -1, y: -0.65, z: 0.6 },
          { x: 0, y: -0.65, z: -1.05 },
        ],
        edges: [
          [0, 1], [0, 2], [0, 3],
          [1, 2], [2, 3], [3, 1],
        ],
      },
    };

    const floatingPolyhedra = [
      { type: 'octahedron', fx: 0.12, fy: 0.24, scale: 36, speedX: 0.35, speedY: 0.52, phase: 0.4, color: 'rgba(52, 211, 153, 0.34)' },
      { type: 'cube', fx: 0.86, fy: 0.72, scale: 30, speedX: -0.28, speedY: 0.44, phase: 1.7, color: 'rgba(16, 185, 129, 0.3)' },
      { type: 'tetrahedron', fx: 0.16, fy: 0.76, scale: 32, speedX: 0.42, speedY: -0.36, phase: 2.9, color: 'rgba(45, 212, 191, 0.32)' },
      { type: 'octahedron', fx: 0.88, fy: 0.22, scale: 26, speedX: -0.38, speedY: -0.48, phase: 4.1, color: 'rgba(110, 231, 183, 0.28)' },
      { type: 'cube', fx: 0.48, fy: 0.86, scale: 24, speedX: 0.3, speedY: 0.38, phase: 5.2, color: 'rgba(16, 185, 129, 0.24)' },
    ];

    // Deep ambient background starfield
    let bgDust = [];

    function resize() {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      bgDust = Array.from({ length: 70 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.4,
        alpha: Math.random() * 0.4 + 0.12,
        speed: Math.random() * 0.2 + 0.05,
      }));
    }

    function drawPolyhedron(item, t, mxNorm, myNorm, scrollShift) {
      const tpl = POLYHEDRA_TEMPLATES[item.type];
      const cx = item.fx * w - mxNorm * 24;
      const cy = item.fy * h - myNorm * 20 + Math.sin(t * 0.9 + item.phase) * 14 - (scrollShift % 160) * 0.15;
      const rx = t * item.speedX + item.phase + myNorm * 0.5;
      const ry = t * item.speedY + item.phase + mxNorm * 0.5;
      const rz = t * 0.18;

      const projected = tpl.verts.map((v) => {
        const r = rotate3D(v, rx, ry, rz);
        const persp = 4.2 / (4.2 - r.z);
        return {
          x: cx + r.x * item.scale * persp,
          y: cy + r.y * item.scale * persp,
        };
      });

      ctx.strokeStyle = item.color;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      tpl.edges.forEach(([a, b]) => {
        ctx.moveTo(projected[a].x, projected[a].y);
        ctx.lineTo(projected[b].x, projected[b].y);
      });
      ctx.stroke();

      // Subtle glowing vertices
      ctx.fillStyle = 'rgba(167, 243, 208, 0.65)';
      projected.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function renderFrame(now) {
      const t = prefersReducedMotion ? 0 : now * 0.001;
      const scrollY = window.scrollY;
      const mxNorm = pointer.x / Math.max(1, w) - 0.5;
      const myNorm = pointer.y / Math.max(1, h) - 0.5;

      if (ctx) {
        ctx.clearRect(0, 0, w, h);

        // 1. Subtle deep ambient stardust
        bgDust.forEach((d) => {
          if (!prefersReducedMotion) {
            d.y -= d.speed;
            if (d.y < -4) d.y = h + 4;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(110, 231, 183, ${d.alpha})`;
          ctx.fill();
        });

        // 2. Central 3D Rotating Emerald Galaxy Sphere
        const sphereRadius = Math.min(w, h) * (w < 768 ? 0.34 : 0.32);
        const gcx = w * 0.5 - mxNorm * 38;
        const gcy = h * 0.5 - myNorm * 28;
        const gRotY = t * 0.16 + scrollY * 0.0008 + mxNorm * 0.55;
        const gRotX = 0.32 + Math.sin(t * 0.14) * 0.1 + myNorm * 0.45;
        const gRotZ = -0.18;

        // Luminous emerald nebula core behind the sphere
        const coreGrad = ctx.createRadialGradient(gcx, gcy, 6, gcx, gcy, sphereRadius * 1.45);
        coreGrad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
        coreGrad.addColorStop(0.45, 'rgba(20, 184, 166, 0.07)');
        coreGrad.addColorStop(1, 'rgba(6, 11, 9, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(gcx, gcy, sphereRadius * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Draw 3D orbital rings around the galaxy sphere
        galaxyRings.forEach((ring, rIdx) => {
          ctx.beginPath();
          const steps = 64;
          for (let s = 0; s <= steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const basePt = { x: Math.cos(ang) * ring.r, y: 0, z: Math.sin(ang) * ring.r };
            const tilted = rotate3D(basePt, ring.tiltX, t * (0.1 + rIdx * 0.04), ring.tiltZ);
            const world = rotate3D(tilted, gRotX, gRotY, gRotZ);
            const persp = 3.2 / (3.2 - world.z);
            const sx = gcx + world.x * sphereRadius * persp;
            const sy = gcy + world.y * sphereRadius * persp;
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Project & draw 3D galaxy sphere + spiral stars
        const projectedStars = galaxyStars.map((st) => {
          const rot = rotate3D(st, gRotX, gRotY, gRotZ);
          const persp = 3.2 / (3.2 - rot.z);
          return {
            sx: gcx + rot.x * sphereRadius * persp,
            sy: gcy + rot.y * sphereRadius * persp,
            z: rot.z,
            size: st.size * persp,
            tone: st.tone,
            twinkle: 0.65 + 0.35 * Math.sin(t * 2.2 + st.twinkleOffset),
          };
        });

        // Faint constellation chords between close front-facing sphere nodes
        ctx.lineWidth = 0.65;
        for (let i = 0; i < 90; i++) {
          const a = projectedStars[i];
          if (a.z < -0.1) continue;
          const b = projectedStars[(i + 7) % 90];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < 92) {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - d / 92) * 0.14})`;
            ctx.stroke();
          }
        }

        // Draw stars with depth-based brightness
        projectedStars.forEach((p) => {
          const depthAlpha = Math.max(0.12, Math.min(0.92, (p.z + 1.4) / 2.4)) * p.twinkle;
          if (p.tone === 'mint') {
            ctx.fillStyle = `rgba(167, 243, 208, ${depthAlpha})`;
          } else if (p.tone === 'teal') {
            ctx.fillStyle = `rgba(45, 212, 191, ${depthAlpha * 0.88})`;
          } else {
            ctx.fillStyle = `rgba(16, 185, 129, ${depthAlpha})`;
          }
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, Math.max(0.6, p.size), 0, Math.PI * 2);
          ctx.fill();
        });

        // 3. Rotating 3D Wireframe Geometric Samples
        floatingPolyhedra.forEach((poly) => drawPolyhedron(poly, t, mxNorm, myNorm, scrollY));
      }

      // Smooth parallax on floating DOM geometric shapes & code fragments
      const nx = mxNorm * 28;
      const ny = myNorm * 28;
      shapes.forEach((el) => {
        const depth = parseFloat(el.dataset.depth || '0.2');
        const tx = -nx * depth;
        const ty = -ny * depth - scrollY * depth * 0.18;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      });

      if (!prefersReducedMotion) {
        requestAnimationFrame(renderFrame);
      }
    }

    resize();
    requestAnimationFrame(renderFrame);
    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) renderFrame(0);
    }, { passive: true });
  }

  // =====================================================================
  // 3. Custom Animated Desktop Cursor + Soft Glow + Magnetic Buttons
  // =====================================================================
  function initCursorAndMagnetics() {
    if (prefersReducedMotion || isTouchDevice) return;

    const glow = document.getElementById('cursorGlow');
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const label = document.getElementById('cursorLabel');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        if (glow) glow.style.opacity = '1';
        if (dot) dot.style.opacity = '1';
        if (ring) ring.style.opacity = '1';
      }
      if (glow) {
        glow.style.left = `${mx}px`;
        glow.style.top = `${my}px`;
      }
      if (dot) {
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      visible = false;
      if (glow) glow.style.opacity = '0';
      if (dot) dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
    });

    function animateRing() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover states for custom cursor
    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('a, button, [data-cursor], .phone-frame, .tech-orb');
      if (!ring) return;
      if (target) {
        ring.classList.add('active');
        const customText = target.dataset.cursor || (target.classList.contains('phone-frame') ? 'ZOOM' : '');
        if (customText && label) {
          label.textContent = customText;
          ring.classList.add('has-label');
        } else if (label) {
          label.textContent = '';
          ring.classList.remove('has-label');
        }
      } else {
        ring.classList.remove('active', 'has-label');
        if (label) label.textContent = '';
      }
    });

    // Magnetic buttons
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.24;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.24;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // 3D Tilt Cards
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Cat reaction hooks on key CTAs
    document.querySelectorAll('[data-cat-react]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        window.GuardianCat?.react(el.dataset.catReact, el.dataset.catWhisper);
      });
    });
  }

  // =====================================================================
  // 4. Interactive Floating Tech Constellation (Skills Section)
  // =====================================================================
  const CONSTELLATION_TECH = [
    { name: 'Flutter', cat: 'mobile', x: 0.14, y: 0.24, desc: 'Cross-platform Android & iOS applications engineered with expressive widgets and smooth 60/120fps motion.' },
    { name: 'Dart', cat: 'mobile', x: 0.30, y: 0.16, desc: 'Sound null-safe Dart powering async streams, strongly typed models, and clean domain code.' },
    { name: 'BLoC / Cubit', cat: 'mobile', x: 0.48, y: 0.22, desc: 'Unidirectional, predictable state orchestration used across Hasanaty, Sehetna, and Sehetna Provider.' },
    { name: 'Provider', cat: 'mobile', x: 0.67, y: 0.18, desc: 'Lightweight scoped dependency injection and reactive state bindings.' },
    { name: 'Responsive UI', cat: 'mobile', x: 0.84, y: 0.28, desc: 'Adaptive layouts across phones & tablets with Arabic RTL polish and dynamic accessibility font scaling.' },
    { name: 'Clean Architecture', cat: 'arch', x: 0.20, y: 0.54, desc: 'Clear boundaries between presentation, domain, and data layers for long-term maintainability.' },
    { name: 'MVVM', cat: 'arch', x: 0.39, y: 0.52, desc: 'Structured view-model separation keeping UI widgets lean and reactive.' },
    { name: 'REST APIs', cat: 'arch', x: 0.58, y: 0.50, desc: 'Resilient HTTP client integration, typed DTO parsing, and explicit error/loading recovery.' },
    { name: 'Repository Pattern', cat: 'arch', x: 0.77, y: 0.56, desc: 'Unified data contracts decoupling screens from Firestore, SQLite, or REST endpoints.' },
    { name: 'Firebase', cat: 'backend', x: 0.17, y: 0.82, desc: 'Cloud Firestore real-time streams, prescription image Storage, and instant two-sided sync.' },
    { name: 'Sqflite / SQL', cat: 'backend', x: 0.41, y: 0.80, desc: 'Offline-first local SQLite persistence powering fast daily analytics in Hasanaty.' },
    { name: 'Laravel & ASP.NET', cat: 'backend', x: 0.65, y: 0.82, desc: 'Backend API integration experience spanning PHP/Laravel and ASP.NET Web APIs.' },
    { name: 'Git & GitHub', cat: 'backend', x: 0.86, y: 0.80, desc: 'Structured version control, release workflows, and collaborative delivery.' },
  ];

  function initSkillsConstellation() {
    const shell = document.getElementById('skillsConstellation');
    const nodesWrap = document.getElementById('constellationNodes');
    const canvas = document.getElementById('constellationCanvas');
    const hudTag = document.getElementById('hudTag');
    const hudTitle = document.getElementById('hudTitle');
    const hudDesc = document.getElementById('hudDesc');
    if (!shell || !nodesWrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    const mouse = { x: -999, y: -999, active: false };
    const orbs = [];

    function updateHud(title, desc, tag) {
      if (hudTag) hudTag.textContent = tag;
      if (hudTitle) hudTitle.textContent = title;
      if (hudDesc) hudDesc.textContent = desc;
    }

    // Create interactive floating node elements
    CONSTELLATION_TECH.forEach((tech, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tech-orb cat-${tech.cat}`;
      btn.innerHTML = `<span class="orb-dot"></span><span>${tech.name}</span>`;

      const selectTech = () => {
        orbs.forEach((o) => o.el.classList.toggle('active', o.el === btn));
        updateHud(tech.name, tech.desc, `${tech.cat.toUpperCase()} NODE // ACTIVE`);
        window.GuardianCat?.react('skill', `Inspecting ${tech.name}`);
      };

      btn.addEventListener('mouseenter', selectTech);
      btn.addEventListener('click', selectTech);
      nodesWrap.appendChild(btn);

      orbs.push({
        el: btn,
        baseX: tech.x,
        baseY: tech.y,
        phase: idx * 0.9,
        cx: 0,
        cy: 0,
        ox: 0,
        oy: 0,
      });
    });

    // Also hook static skill chips below to update the HUD & react with cat
    document.querySelectorAll('.skill-chip[data-skill-desc]').forEach((chip) => {
      chip.addEventListener('mouseenter', () => {
        const name = chip.textContent.replace(/[◆◈⬢]/g, '').trim();
        updateHud(name, chip.dataset.skillDesc, 'SKILL SPEC // HOVERED');
        window.GuardianCat?.react('skill', `${name} locked in`);
      });
    });

    shell.addEventListener('pointermove', (e) => {
      const r = nodesWrap.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    }, { passive: true });

    shell.addEventListener('pointerleave', () => {
      mouse.active = false;
    });

    function resizeCanvas() {
      canvas.width = shell.clientWidth;
      canvas.height = shell.clientHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    function loop(now) {
      const t = now * 0.001;
      const w = nodesWrap.clientWidth;
      const h = nodesWrap.clientHeight;

      orbs.forEach((o) => {
        const bw = o.el.offsetWidth || 100;
        const bh = o.el.offsetHeight || 36;
        const targetX = Math.max(12, Math.min(w - bw - 12, o.baseX * w - bw / 2));
        const targetY = Math.max(12, Math.min(h - bh - 12, o.baseY * h - bh / 2));

        const driftX = prefersReducedMotion ? 0 : Math.sin(t * 0.9 + o.phase) * 9;
        const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.8 + o.phase) * 7;

        let pushX = 0;
        let pushY = 0;
        if (mouse.active && !prefersReducedMotion) {
          const dx = targetX + bw / 2 - mouse.x;
          const dy = targetY + bh / 2 - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const force = (1 - dist / 130) * 14;
            pushX = (dx / dist) * force;
            pushY = (dy / dist) * force;
          }
        }

        o.ox += (driftX + pushX - o.ox) * 0.1;
        o.oy += (driftY + pushY - o.oy) * 0.1;

        const fx = Math.max(8, Math.min(w - bw - 8, targetX + o.ox));
        const fy = Math.max(8, Math.min(h - bh - 8, targetY + o.oy));
        o.cx = fx + bw / 2;
        o.cy = fy + bh / 2;
        o.el.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0)`;
      });

      // Draw glowing animated connecting lines between constellation orbs
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < orbs.length; i++) {
          for (let j = i + 1; j < orbs.length; j++) {
            const d = Math.hypot(orbs[i].cx - orbs[j].cx, orbs[i].cy - orbs[j].cy);
            if (d < 225) {
              const alpha = (1 - d / 225) * 0.34;
              ctx.beginPath();
              ctx.moveTo(orbs[i].cx, orbs[i].cy);
              ctx.lineTo(orbs[j].cx, orbs[j].cy);
              ctx.strokeStyle = i % 2 === 0 ? `rgba(16, 185, 129, ${alpha})` : `rgba(45, 212, 191, ${alpha})`;
              ctx.lineWidth = 1.1;
              ctx.stroke();
            }
          }
        }
      }

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // =====================================================================
  // 5. Hero Workbench Interactive Tabs
  // =====================================================================
  function initWorkbench() {
    const tabs = document.querySelectorAll('.wb-tab');
    const panels = document.querySelectorAll('.wb-panel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.wbTab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.wbPanel === target);
        });
        window.GuardianCat?.react('skill', `Viewing ${tab.textContent}`);
      });
    });
  }

  // =====================================================================
  // 6. Dynamic Project Cards Renderer (from data/projects.js) + Cat Perch
  // =====================================================================
  function getLinkIcon(icon) {
    if (icon === 'play') {
      return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.436V3.25c0-.56.23-1.067.609-1.436Zm11.244 11.245 2.79 2.79-11.08 6.322 8.29-9.112Zm3.926-1.894c.74.422.74 1.248 0 1.67l-1.998 1.14-3.035-3.035 3.035-3.035 1.998 1.14v2.12ZM6.563 1.829l11.08 6.322-2.79 2.79-8.29-9.112Z"/></svg>';
    }
    if (icon === 'apple') {
      return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.82 1.14-1.97 1.01-3.11-.98.04-2.17.65-2.87 1.47-.63.72-1.18 1.89-1.03 3 .11.01 2.21.06 2.89-1.36Z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
  }

  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    projects.forEach((project) => {
      cardSlideIndex[project.id] = 0;

      const card = document.createElement('article');
      card.className = 'project-card tilt-card reveal';
      card.dataset.category = project.category.join(' ');
      card.dataset.projectId = project.id;

      const previewHtml =
        project.previewType === 'phone'
          ? `
            <div class="project-preview">
              <div class="preview-stage">
                <button type="button" class="preview-nav prev" aria-label="Previous screenshot">&#8249;</button>
                <div class="phone-frame" data-lightbox-open="${project.id}" title="Click to expand screenshots">
                  <img class="preview-img" src="${project.screenshots[0].src}" alt="${project.screenshots[0].caption}" loading="lazy" />
                </div>
                <button type="button" class="preview-nav next" aria-label="Next screenshot">&#8250;</button>
              </div>
              <div class="preview-caption">${project.screenshots[0].caption}</div>
              <div class="preview-thumbs">
                ${project.screenshots
                  .map(
                    (s, idx) => `
                  <button type="button" class="thumb-btn ${idx === 0 ? 'active' : ''}" data-thumb-index="${idx}" aria-label="Screen ${idx + 1}">
                    <img src="${s.src}" alt="" loading="lazy" />
                  </button>`
                  )
                  .join('')}
              </div>
            </div>`
          : `
            <div class="project-preview">
              <div class="web-preview-box">
                <div class="web-bar">
                  <div class="window-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                  <div class="web-url">${project.liveDomain}</div>
                </div>
                <div class="web-stage">
                  <span class="web-stage-badge">LIVE WEB PORTAL</span>
                  <h4>${project.name}</h4>
                  <p>${project.tagline}</p>
                  <span class="web-note">Representative preview card — open live site below</span>
                </div>
              </div>
            </div>`;

      const logoHtml = project.logo
        ? `<img src="${project.logo}" alt="${project.name} logo" class="project-logo ${project.logoLightBg ? 'logo-light' : ''}" />`
        : '';

      const linksHtml = project.links
        .map(
          (l) => `
          <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn btn-${l.type === 'primary' ? 'secondary' : 'ghost'} btn-sm">
            ${getLinkIcon(l.icon)}
            <span>${l.label}</span>
          </a>`
        )
        .join('');

      card.innerHTML = `
        ${previewHtml}
        <div class="project-body">
          <div class="project-meta-row">
            <span class="project-idx">PROJECT // ${project.index}</span>
            <span class="status-badge status-${project.status.tone}">${project.status.label}</span>
          </div>

          <div class="project-heading">
            ${logoHtml}
            <div>
              <h3>${project.name} <span class="project-native">(${project.nativeName})</span></h3>
              <p class="project-cat">${project.categoryLabel}</p>
            </div>
          </div>

          <p class="project-summary">${project.summary}</p>

          <div class="project-tags">
            ${project.technologies.map((t) => `<span>${t}</span>`).join('')}
          </div>

          <div class="project-footer">
            <button type="button" class="btn btn-primary btn-sm" data-cursor="READ" data-open-case="${project.id}">
              <span>Read Case Study</span>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            ${linksHtml}
          </div>
        </div>
      `;

      // Perch Chibi Wattson onto the hovered project card!
      card.addEventListener('mouseenter', () => {
        window.GuardianCat?.perchOnProject(card);
        window.GuardianCat?.react('project', `Fence deployed on ${project.name} ⚡`);
      });

      card.addEventListener('mouseleave', () => {
        window.GuardianCat?.clearProjectPerch();
      });

      if (project.previewType === 'phone') {
        const imgEl = card.querySelector('.preview-img');
        const capEl = card.querySelector('.preview-caption');
        const thumbs = card.querySelectorAll('.thumb-btn');
        const prevBtn = card.querySelector('.preview-nav.prev');
        const nextBtn = card.querySelector('.preview-nav.next');
        const frame = card.querySelector('.phone-frame');

        const setSlide = (idx) => {
          cardSlideIndex[project.id] = idx;
          const shot = project.screenshots[idx];
          imgEl.style.opacity = '0.35';
          setTimeout(() => {
            imgEl.src = shot.src;
            imgEl.alt = shot.caption;
            imgEl.style.opacity = '1';
          }, 90);
          capEl.textContent = shot.caption;
          thumbs.forEach((t, i) => t.classList.toggle('active', i === idx));
        };

        prevBtn?.addEventListener('click', () => {
          const next = (cardSlideIndex[project.id] - 1 + project.screenshots.length) % project.screenshots.length;
          setSlide(next);
        });

        nextBtn?.addEventListener('click', () => {
          const next = (cardSlideIndex[project.id] + 1) % project.screenshots.length;
          setSlide(next);
        });

        thumbs.forEach((t) => {
          t.addEventListener('click', () => setSlide(Number(t.dataset.thumbIndex)));
        });

        frame?.addEventListener('click', () => openLightbox(project.id, cardSlideIndex[project.id]));
      }

      card.querySelector('[data-open-case]')?.addEventListener('click', () => {
        window.GuardianCat?.react('case-study', `Opening ${project.name} Case Study`);
        openCaseStudy(project.id);
      });

      grid.appendChild(card);
    });
  }

  // =====================================================================
  // 7. Case Study Drawer Modal & Lightbox
  // =====================================================================
  const caseModal = document.getElementById('caseModal');
  const caseBackdrop = document.getElementById('caseBackdrop');
  const caseClose = document.getElementById('caseClose');
  const caseCategory = document.getElementById('caseCategory');
  const caseTitle = document.getElementById('caseModalTitle');
  const caseBody = document.getElementById('caseBody');

  function openCaseStudy(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    caseCategory.textContent = `CASE STUDY // ${project.index} — ${project.categoryLabel.toUpperCase()}`;
    caseTitle.textContent = `${project.name} (${project.nativeName})`;

    const cs = project.caseStudy;
    const linksHtml = project.links.length
      ? project.links
          .map(
            (l) => `
          <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn btn-${l.type === 'primary' ? 'primary' : 'secondary'} btn-sm">
            ${getLinkIcon(l.icon)}
            <span>${l.label}</span>
          </a>`
          )
          .join('')
      : `<span class="status-badge status-${project.status.tone}">${project.status.label}</span>`;

    caseBody.innerHTML = `
      <div class="cs-block"><h3>Project Overview</h3><p>${cs.overview}</p></div>
      <div class="cs-block">
        <h3>Problem &amp; Solution</h3>
        <div class="cs-ps-grid">
          <div class="cs-ps-box"><span>PROBLEM</span><p>${cs.problemAndSolution.problem}</p></div>
          <div class="cs-ps-box"><span>SOLUTION</span><p>${cs.problemAndSolution.solution}</p></div>
        </div>
      </div>
      <div class="cs-block"><h3>Main Features</h3><ul class="cs-list">${cs.features.map((f) => `<li>${f}</li>`).join('')}</ul></div>
      <div class="cs-block"><h3>Technologies Used</h3><div class="project-tags">${project.technologies.map((t) => `<span>${t}</span>`).join('')}</div></div>
      <div class="cs-block"><h3>Architecture &amp; Implementation</h3><p>${cs.architecture}</p></div>
      <div class="cs-block"><h3>My Contribution</h3><p>${cs.contribution}</p></div>
      <div class="cs-block">
        <h3>Available Screenshots (${project.screenshots.length})</h3>
        <div class="cs-gallery">
          ${project.screenshots.map((s, idx) => `<button type="button" class="cs-shot" data-cs-shot="${idx}" title="${s.caption}"><img src="${s.src}" alt="${s.caption}" loading="lazy" /></button>`).join('')}
        </div>
      </div>
      <div class="cs-block"><h3>Relevant Links</h3><div class="cs-links">${linksHtml}</div></div>
    `;

    caseBody.querySelectorAll('[data-cs-shot]').forEach((btn) => {
      btn.addEventListener('click', () => openLightbox(project.id, Number(btn.dataset.csShot)));
    });

    caseModal.classList.add('open');
    caseModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCaseStudy() {
    caseModal.classList.remove('open');
    caseModal.setAttribute('aria-hidden', 'true');
    if (!lightbox.classList.contains('open')) document.body.style.overflow = '';
  }

  caseClose?.addEventListener('click', closeCaseStudy);
  caseBackdrop?.addEventListener('click', closeCaseStudy);

  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxProject = document.getElementById('lightboxProject');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxStrip = document.getElementById('lightboxStrip');

  let activeLightboxProject = null;
  let activeLightboxIdx = 0;

  function openLightbox(projectId, startIndex = 0) {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !project.screenshots.length) return;

    activeLightboxProject = project;
    activeLightboxIdx = startIndex;
    lightboxProject.textContent = project.name;
    lightboxStrip.innerHTML = '';

    project.screenshots.forEach((shot, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn' + (i === activeLightboxIdx ? ' active' : '');
      btn.innerHTML = `<img src="${shot.src}" alt="" />`;
      btn.addEventListener('click', () => {
        activeLightboxIdx = i;
        updateLightboxView();
      });
      lightboxStrip.appendChild(btn);
    });

    updateLightboxView();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function updateLightboxView() {
    if (!activeLightboxProject) return;
    const shots = activeLightboxProject.screenshots;
    const current = shots[activeLightboxIdx];
    lightboxImg.src = current.src;
    lightboxImg.alt = current.caption;
    lightboxCaption.textContent = current.caption;
    lightboxCounter.textContent = `${activeLightboxIdx + 1} / ${shots.length}`;
    lightboxStrip.querySelectorAll('.thumb-btn').forEach((b, i) => b.classList.toggle('active', i === activeLightboxIdx));
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    activeLightboxProject = null;
    if (!caseModal.classList.contains('open')) document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (!activeLightboxProject) return;
    const len = activeLightboxProject.screenshots.length;
    activeLightboxIdx = (activeLightboxIdx + delta + len) % len;
    updateLightboxView();
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
  lightboxNext?.addEventListener('click', () => stepLightbox(1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox.classList.contains('open')) closeLightbox();
      else if (caseModal.classList.contains('open')) closeCaseStudy();
    }
    if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  // =====================================================================
  // 8. Project Filters & Engineering Mindset Blueprint
  // =====================================================================
  function initFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.filter;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.project-card').forEach((card) => {
          const cats = (card.dataset.category || '').split(' ');
          card.classList.toggle('is-hidden', !(filter === 'all' || cats.includes(filter)));
        });
      });
    });
  }

  const PRINCIPLES = {
    'clean-code': {
      code: 'BLUEPRINT // 01',
      title: 'Clean & Maintainable Code',
      nodes: [
        { label: 'Feature-First Folders', meta: 'data / domain / presentation' },
        { label: 'Single-Responsibility Widgets', meta: 'Stateless + Immutable Models' },
        { label: 'Strict Linting & Naming', meta: 'Predictable Refactoring' },
      ],
      takeaway: 'Clean code is an engineering multiplier: keeping widgets small, state classes explicit, and business logic isolated ensures new requirements land safely without regressions.',
    },
    'scalable-arch': {
      code: 'BLUEPRINT // 02',
      title: 'Scalable Application Architecture',
      nodes: [
        { label: 'Flutter Presentation Layer', meta: 'UI + Theme + RTL Layout' },
        { label: 'BLoC / Cubit State Engine', meta: 'Unidirectional State Flow' },
        { label: 'Repository & Data Sources', meta: 'Firestore • REST • Sqflite' },
      ],
      takeaway: 'Decoupling UI from persistence lets an app evolve from offline Sqflite storage to multi-sided real-time Firestore streams without rewriting screens.',
    },
    'reliable-api': {
      code: 'BLUEPRINT // 03',
      title: 'Reliable API & Real-Time Integration',
      nodes: [
        { label: 'Typed Request / Response DTOs', meta: 'REST • Laravel • ASP.NET' },
        { label: 'Stream Lifecycle Management', meta: 'Firestore Real-Time Sync' },
        { label: 'Explicit Failure Handling', meta: 'Loading / Retry / Offline States' },
      ],
      takeaway: 'Mobile apps operate on unpredictable networks. Handling timeouts, cancellations, and stream subscriptions cleanly turns fragile API calls into trustworthy user flows.',
    },
    'perf-ux': {
      code: 'BLUEPRINT // 04',
      title: 'Performance & User Experience',
      nodes: [
        { label: 'Scoped BlocBuilder Rebuilds', meta: 'Smooth 60/120fps Frames' },
        { label: 'Offline-First Caching', meta: 'Instant Sqflite Reads' },
        { label: 'Adaptive Typography & RTL', meta: 'Accessible Arabic & English UI' },
      ],
      takeaway: 'Great mobile UX feels immediate. From independent Quran font scaling in Hasanaty to instant local dashboards, performance is built into the widget tree from day one.',
    },
    'problem-solving': {
      code: 'BLUEPRINT // 05',
      title: 'Real-World Problem Solving',
      nodes: [
        { label: 'Patient Prescription Upload', meta: 'Sehetna Client App' },
        { label: 'Real-Time Lab Dispatch', meta: 'Cloud Firestore Match' },
        { label: 'Dynamic Quote Acceptance', meta: 'Sehetna Provider App' },
      ],
      takeaway: 'Architecture exists to serve reality. Modeling real operational constraints — such as fixed specialty fees vs. prescription-based lab quotes — produces software people actually use.',
    },
  };

  function initMindset() {
    const items = document.querySelectorAll('.mindset-item');
    const panel = document.getElementById('mindsetBlueprint');
    if (!panel) return;

    function renderPrinciple(key) {
      const data = PRINCIPLES[key];
      if (!data) return;
      panel.innerHTML = `
        <div class="bp-header">
          <div>
            <span class="bp-code">${data.code}</span>
            <h3 class="bp-title">${data.title}</h3>
          </div>
          <span class="mono" style="font-size:0.72rem;color:#34D399;">SYSTEM SPEC</span>
        </div>
        <div class="bp-diagram">
          ${data.nodes.map((n, i) => `<div class="bp-node"><strong>${n.label}</strong><span>${n.meta}</span></div>${i < data.nodes.length - 1 ? '<div class="bp-connector">↓</div>' : ''}`).join('')}
        </div>
        <div class="bp-takeaway">${data.takeaway}</div>
      `;
    }

    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.principle;
        items.forEach((el) => {
          const active = el === btn;
          el.classList.toggle('active', active);
          el.setAttribute('aria-selected', String(active));
        });
        renderPrinciple(key);
        window.GuardianCat?.react('skill', `Blueprint: ${PRINCIPLES[key].title}`);
      });
    });

    renderPrinciple('clean-code');
  }

  // =====================================================================
  // 9. Sticky Navigation, Scroll Progress Bar & Cat Section Sync
  // =====================================================================
  function initNavigationAndScrollSync() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.getElementById('navLinks');
    const indicator = document.getElementById('navIndicator');
    const menuToggle = document.getElementById('menuToggle');
    const progressBar = document.getElementById('scrollProgress');
    const links = Array.from(document.querySelectorAll('.nav-link'));

    const allSections = ['home', 'about', 'skills', 'projects', 'mindset', 'experience', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function moveIndicator(activeLink) {
      if (!indicator || !activeLink || window.innerWidth <= 768) return;
      indicator.style.width = `${activeLink.offsetWidth}px`;
      indicator.style.transform = `translateX(${activeLink.offsetLeft - 5}px)`;
      indicator.style.opacity = '1';
    }

    function onScroll() {
      const scrollY = window.scrollY;
      navbar.classList.toggle('scrolled', scrollY > 20);

      // Update continuous top scroll progress bar
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) {
        progressBar.style.width = `${Math.min(100, (scrollY / maxScroll) * 100).toFixed(2)}%`;
      }

      const scrollPos = scrollY + 210;
      let activeSection = 'home';

      for (const sec of allSections) {
        if (scrollPos >= sec.offsetTop) activeSection = sec.id;
      }

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
        activeSection = 'contact';
      }

      // Sync the persistent 3D Guardian Cat to the active section!
      window.GuardianCat?.setSection(activeSection);

      // Map 'mindset' back to 'projects' in the top nav bar so indicator stays valid
      const navTarget = activeSection === 'mindset' ? 'projects' : activeSection;
      let activeEl = null;
      links.forEach((link) => {
        const isCurrent = link.dataset.section === navTarget;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) activeEl = link;
      });
      if (activeEl) moveIndicator(activeEl);
    }

    menuToggle?.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    links.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle?.setAttribute('aria-expanded', 'false');
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    requestAnimationFrame(onScroll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
  }

  // =====================================================================
  // 10. Scroll Reveal & Toast Utility
  // =====================================================================
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function initUtilityActions() {
    const copyBtn = document.getElementById('copyPhoneBtn');
    copyBtn?.addEventListener('click', async () => {
      const phone = copyBtn.dataset.phone || '+201014737125';
      try {
        await navigator.clipboard.writeText(phone);
        showToast('Copied phone number: +20 101 473 7125');
      } catch {
        showToast('Phone: +20 101 473 7125');
      }
    });

    document.querySelectorAll('[data-placeholder-toast]').forEach((btn) => {
      btn.addEventListener('click', () => showToast(btn.dataset.placeholderToast));
    });
  }

  // =====================================================================
  // 11. Interactive TechText Instances (React Bits Port)
  // =====================================================================
  function initTechTextWordmarks() {
    if (!window.TechText) return;

    const heroHost = document.getElementById('heroTechText');
    if (heroHost) {
      window.TechText.mount(heroHost, {
        text: 'YOUSSEF SALEM',
        fontFamily: 'Space Grotesk',
        fontWeight: 700,
        fontSize: 82,
        letterSpacing: -0.04,
        align: 'left',
        color: '#F8FAFC',
        accentColor: '#34D399',
        reveal: 'letter',
        dashLength: 4,
        dashGap: 2,
        strokeWidth: 1.5,
        specks: 15,
        selection: true,
        labels: true,
        draggable: true,
        bounce: 0.45,
        clickKick: true,
        intro: 'metrics',
        introDuration: 1.8,
        guides: false,
        sweep: true,
        speed: 0.9,
      });
    }

    const showcaseHost = document.getElementById('showcaseTechText');
    if (showcaseHost) {
      let currentReveal = 'letter';
      let currentGuides = true;

      const instance = window.TechText.mount(showcaseHost, {
        text: 'FLUTTER ARCHITECT',
        fontFamily: 'Space Grotesk',
        fontWeight: 600,
        fontSize: 150,
        letterSpacing: -0.05,
        align: 'center',
        color: '#F8FAFC',
        accentColor: '#10B981',
        reveal: currentReveal,
        reach: 200,
        softness: 0.7,
        dashLength: 4,
        dashGap: 2,
        strokeWidth: 1.5,
        specks: 15,
        selection: true,
        labels: true,
        draggable: true,
        bounce: 0.4,
        clickKick: true,
        intro: 'assemble',
        introDuration: 2,
        guides: currentGuides,
        sweep: true,
        speed: 1,
      });

      document.querySelectorAll('[data-tt-reveal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentReveal = btn.dataset.ttReveal;
          document.querySelectorAll('[data-tt-reveal]').forEach((b) => b.classList.toggle('active', b === btn));
          instance?.update({ reveal: currentReveal });
        });
      });

      const guidesBtn = document.querySelector('[data-tt-guides]');
      guidesBtn?.addEventListener('click', () => {
        currentGuides = !currentGuides;
        guidesBtn.classList.toggle('active', currentGuides);
        guidesBtn.textContent = `Guides: ${currentGuides ? 'On' : 'Off'}`;
        instance?.update({ guides: currentGuides });
      });
    }
  }

  // =====================================================================
  // 12. Hero DitherVeil Cat Head (React Bits WebGL2 Port)
  // =====================================================================
  function initHeroDitherCat() {
    if (!window.DitherVeil) return;
    const host = document.getElementById('heroDitherCat');
    if (!host) return;

    const veil = window.DitherVeil.mount(host, {
      src: 'assets/images/wattson-hero-chibi.jpg',
      fit: 'contain',
      pattern: 'floyd',
      pixelSize: 2,
      levels: 2,
      palette: 'duotone',
      inkColor: '#060B09',
      paperColor: '#34D399',
      contrast: 1.16,
      brightness: 0.02,
      revealRadius: 185,
      softness: 0.6,
      linger: 1,
      rimColor: '#10B981',
      rim: 0.14,
      reverse: false,
      wander: false,
      clickBurst: true,
    });

    const tag = document.querySelector('.guardian-sanctuary .tag-tl');
    document.querySelectorAll('[data-dither-pattern]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pattern = btn.dataset.ditherPattern;
        document.querySelectorAll('[data-dither-pattern]').forEach((b) => b.classList.toggle('active', b === btn));
        if (tag) tag.textContent = `DITHER_VEIL // ${pattern.toUpperCase()}`;
        veil?.update({ pattern });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initBootLoader();
    initTechTextWordmarks();
    initHeroDitherCat();
    renderProjects();
    initWorkbench();
    initSkillsConstellation();
    initFilters();
    initMindset();
    initNavigationAndScrollSync();
    initReveal();
    initUtilityActions();
    initParticlesAndParallax();
    initCursorAndMagnetics();
  });
})();
