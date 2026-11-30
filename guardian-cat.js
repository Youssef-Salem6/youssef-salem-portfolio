/**
 * Interactive 3D Guardian Black Cat — Three.js WebGL Character Engine
 * Signature companion for Youssef Salem's Agentfolio Experience.
 *
 * Features:
 * - Procedurally sculpted futuristic obsidian-black 3D feline with cyan/violet rim lighting
 * - Real-time dual eye tracking & 3D head yaw/pitch/roll with smooth spring damping
 * - Natural randomized blinking + idle double-blinks + section-specific expressions
 * - Articulated 7-segment tail with organic wave kinematics & playful hover reactions
 * - Independent ear twitches & interactive click/pet purr-pulse
 * - Scroll-synchronized choreography across Hero, About, Skills, Projects, Mindset, Experience & Contact
 * - Mobile touch tracking & non-blocking corner dock + reduced-motion support
 */

import * as THREE from './vendor/three.module.min.js';

const SECTION_MOODS = {
  home: {
    whisper: 'Guardian online • Move cursor',
    eyeGlow: 2.35,
    pupilScaleX: 0.95,
    upperLid: 0.0,
    lowerLid: 0.0,
    tailSpeed: 1.8,
    headTilt: 0.04,
    rimColor: 0x10b981,
  },
  about: {
    whisper: 'Reading architect profile...',
    eyeGlow: 2.1,
    pupilScaleX: 1.05,
    upperLid: 0.06,
    lowerLid: 0.05,
    tailSpeed: 1.4,
    headTilt: 0.14,
    rimColor: 0x34d399,
  },
  skills: {
    whisper: 'Watching tech constellation',
    eyeGlow: 2.65,
    pupilScaleX: 1.15,
    upperLid: 0.0,
    lowerLid: 0.0,
    tailSpeed: 2.9,
    headTilt: -0.08,
    rimColor: 0x2dd4bf,
  },
  projects: {
    whisper: 'Perched on your projects',
    eyeGlow: 2.4,
    pupilScaleX: 0.9,
    upperLid: 0.05,
    lowerLid: 0.08,
    tailSpeed: 1.9,
    headTilt: 0.06,
    rimColor: 0x10b981,
  },
  mindset: {
    whisper: 'Analyzing system blueprint',
    eyeGlow: 2.6,
    pupilScaleX: 0.72,
    upperLid: 0.16,
    lowerLid: 0.04,
    tailSpeed: 1.5,
    headTilt: -0.05,
    rimColor: 0x22c55e,
  },
  experience: {
    whisper: 'Following engineering timeline',
    eyeGlow: 2.15,
    pupilScaleX: 0.95,
    upperLid: 0.04,
    lowerLid: 0.04,
    tailSpeed: 1.6,
    headTilt: 0.08,
    rimColor: 0x10b981,
  },
  contact: {
    whisper: 'Ready to build something great?',
    eyeGlow: 2.5,
    pupilScaleX: 1.12,
    upperLid: 0.04,
    lowerLid: 0.24,
    tailSpeed: 2.4,
    headTilt: 0.12,
    rimColor: 0x34d399,
  },
};

function createIrisTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Radial glowing emerald / jade green gradient
  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.49);
  grad.addColorStop(0.0, '#ECFDF5');
  grad.addColorStop(0.30, '#34D399');
  grad.addColorStop(0.68, '#059669');
  grad.addColorStop(0.92, '#064E3B');
  grad.addColorStop(1.0, '#02120C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle futuristic radial iris striations
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 48; i++) {
    ctx.rotate((Math.PI * 2) / 48);
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(size * 0.45, 0);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(209, 250, 229, 0.36)' : 'rgba(52, 211, 153, 0.2)';
    ctx.lineWidth = i % 3 === 0 ? 2 : 1;
    ctx.stroke();
  }
  ctx.restore();

  // Inner luminous ring
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.48)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class GuardianCatController {
  constructor() {
    this.container = document.getElementById('guardianCompanion');
    this.canvas = document.getElementById('guardianCanvas');
    this.whisperEl = document.getElementById('guardianWhisper');
    this.hitbox = document.getElementById('guardianHitbox');

    if (!this.container || !this.canvas) return;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth <= 900;

    // Pointer tracking state (screen pixels)
    this.pointer = {
      x: window.innerWidth * 0.35,
      y: window.innerHeight * 0.45,
      lastMoveTime: performance.now(),
    };

    // Smooth interpolated eye & head targets
    this.look = {
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      headX: 0,
      headY: 0,
      headTilt: 0.04,
      targetTilt: 0.04,
    };

    // Scroll choreography state
    this.pose = {
      x: window.innerWidth - 360,
      y: 130,
      scale: 1,
      rotY: -0.22,
      tx: window.innerWidth - 360,
      ty: 130,
      tScale: 1,
      tRotY: -0.22,
    };

    this.currentSection = 'home';
    this.hoveredProjectEl = null;
    this.excitedUntil = 0;
    this.petPulse = 0;
    this.customWhisperUntil = 0;

    // Blink & Ear twitch timers
    this.blink = {
      value: 0,
      state: 'open', // open | closing | opening
      nextTime: performance.now() + 2600,
      doubleBlinkPending: false,
    };

    this.earTwitch = {
      left: 0,
      right: 0,
      nextTime: performance.now() + 3400,
    };

    this.tailSegments = [];
    this.floatingOrbs = [];

    this.initRenderer();
    if (!this.renderer) return;

    this.initScene();
    this.buildGuardianCat();
    this.bindEvents();
    this.syncHeroVisibility();
    this.computeTargetPose(true);
    this.startLoop();

    // Expose reaction API for buttons, skills, projects & case studies
    window.GuardianCat = {
      react: (type, whisperText) => this.triggerReaction(type, whisperText),
      setSection: (sectionId) => this.setSection(sectionId),
      perchOnProject: (cardEl) => {
        this.hoveredProjectEl = cardEl;
        this.computeTargetPose(false);
      },
      clearProjectPerch: () => {
        this.hoveredProjectEl = null;
        this.computeTargetPose(false);
      },
    };
  }

  initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(320, 340, false);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.2;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    } catch {
      this.container.classList.add('fallback-mode');
      this.renderer = null;
    }
  }

  initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(34, 320 / 340, 0.1, 40);
    this.camera.position.set(0, 0.55, 5.4);
    this.camera.lookAt(0, 0.25, 0);

    // Subtle cool ambient fill
    const ambient = new THREE.AmbientLight(0xa7f3d0, 0.52);
    this.scene.add(ambient);

    // Key light from front-upper-left
    const keyLight = new THREE.DirectionalLight(0xd1fae5, 1.45);
    keyLight.position.set(-2.6, 3.6, 4.2);
    this.scene.add(keyLight);

    // Electric Emerald Rim Light (Signature Silhouette Edge)
    this.rimCyan = new THREE.PointLight(0x10b981, 9.0, 14);
    this.rimCyan.position.set(2.8, 2.2, -1.5);
    this.scene.add(this.rimCyan);

    // Cyber Teal Rim Light (Left Contrast Edge)
    this.rimViolet = new THREE.PointLight(0x2dd4bf, 5.6, 12);
    this.rimViolet.position.set(-2.9, 1.4, -1.8);
    this.scene.add(this.rimViolet);

    // Holographic pedestal under-glow
    this.underGlow = new THREE.PointLight(0x10b981, 2.6, 7);
    this.underGlow.position.set(0, -1.35, 1.2);
    this.scene.add(this.underGlow);
  }

  buildGuardianCat() {
    this.catRoot = new THREE.Group();
    this.catRoot.position.y = -0.35;
    this.scene.add(this.catRoot);

    // Sculpted Materials
    this.furMat = new THREE.MeshPhysicalMaterial({
      color: 0x08100e,
      roughness: 0.4,
      metalness: 0.14,
      clearcoat: 0.28,
      clearcoatRoughness: 0.46,
      sheen: 0.68,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0x10b981),
    });

    const furDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x040908,
      roughness: 0.35,
      metalness: 0.18,
      clearcoat: 0.35,
    });

    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x0f2620,
      metalness: 0.82,
      roughness: 0.24,
    });

    this.cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 2.3,
      roughness: 0.15,
      metalness: 0.1,
    });

    this.violetGlowMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: new THREE.Color(0x14b8a6),
      emissiveIntensity: 1.75,
      roughness: 0.2,
    });

    // ---------------------------------------------------------
    // Holographic Floating Pedestal Ring
    // ---------------------------------------------------------
    const ringGeo = new THREE.TorusGeometry(0.95, 0.018, 14, 64);
    this.pedestalRing = new THREE.Mesh(ringGeo, this.cyanGlowMat);
    this.pedestalRing.rotation.x = Math.PI / 2;
    this.pedestalRing.position.y = -0.96;
    this.catRoot.add(this.pedestalRing);

    const outerRingGeo = new THREE.TorusGeometry(1.18, 0.009, 12, 64);
    this.outerRing = new THREE.Mesh(outerRingGeo, this.violetGlowMat);
    this.outerRing.rotation.x = Math.PI / 2;
    this.outerRing.position.y = -0.99;
    this.catRoot.add(this.outerRing);

    // ---------------------------------------------------------
    // Sleek Seated Body, Chest, Haunches & Front Paws
    // ---------------------------------------------------------
    this.bodyGroup = new THREE.Group();
    this.catRoot.add(this.bodyGroup);

    // Core seated torso (gracefully tapered pear silhouette)
    const torsoGeo = new THREE.SphereGeometry(0.62, 32, 28);
    const torso = new THREE.Mesh(torsoGeo, this.furMat);
    torso.scale.set(0.88, 1.18, 0.84);
    torso.position.set(0, -0.22, -0.06);
    this.bodyGroup.add(torso);

    // Sleek upper chest contour
    const chestGeo = new THREE.SphereGeometry(0.45, 28, 24);
    const chest = new THREE.Mesh(chestGeo, this.furMat);
    chest.scale.set(0.86, 0.98, 0.78);
    chest.position.set(0, 0.18, 0.12);
    this.bodyGroup.add(chest);

    // Folded hind haunches (left & right)
    [-1, 1].forEach((side) => {
      const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.37, 24, 20), this.furMat);
      haunch.scale.set(0.76, 1.05, 1.02);
      haunch.position.set(side * 0.42, -0.52, -0.14);
      this.bodyGroup.add(haunch);
    });

    // Graceful front legs + paws resting cleanly
    [-1, 1].forEach((side) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.78, 18), this.furMat);
      leg.position.set(side * 0.22, -0.46, 0.34);
      leg.rotation.x = 0.07;
      this.bodyGroup.add(leg);

      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), furDarkMat);
      paw.scale.set(1.05, 0.62, 1.32);
      paw.position.set(side * 0.22, -0.84, 0.43);
      this.bodyGroup.add(paw);
    });

    // Futuristic Cyber-Collar + Floating Cyan Crystal Tag
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.048, 16, 40), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.16;
    collar.position.set(0, 0.42, 0.08);
    this.bodyGroup.add(collar);

    const collarAccent = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.012, 12, 40), this.cyanGlowMat);
    collarAccent.rotation.x = Math.PI / 2 + 0.16;
    collarAccent.position.set(0, 0.42, 0.08);
    this.bodyGroup.add(collarAccent);

    this.collarGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), this.cyanGlowMat);
    this.collarGem.scale.set(0.85, 1.25, 0.6);
    this.collarGem.position.set(0, 0.31, 0.54);
    this.bodyGroup.add(this.collarGem);

    // ---------------------------------------------------------
    // Articulated Head Group (Real 3D Yaw / Pitch / Tilt)
    // ---------------------------------------------------------
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.88, 0.12);
    this.catRoot.add(this.headGroup);

    // Cranium (sleek feline proportions: wider cheeks, tapered brow)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.56, 36, 28), this.furMat);
    cranium.scale.set(1.08, 0.94, 0.96);
    this.headGroup.add(cranium);

    // Cheekbone flares for authentic feline silhouette
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), this.furMat);
      cheek.scale.set(1.15, 0.78, 0.85);
      cheek.position.set(side * 0.37, -0.1, 0.18);
      this.headGroup.add(cheek);
    });

    // Tapered muzzle & chin
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 18), this.furMat);
    muzzle.scale.set(1.12, 0.76, 1.0);
    muzzle.position.set(0, -0.15, 0.44);
    this.headGroup.add(muzzle);

    // Sleek dark glossy feline nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.065, 3), furDarkMat);
    nose.rotation.x = Math.PI;
    nose.rotation.y = Math.PI;
    nose.position.set(0, -0.1, 0.64);
    this.headGroup.add(nose);

    // Subtle futuristic whisker filaments
    const whiskerMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.4,
    });
    [-1, 1].forEach((side) => {
      [-0.14, 0.0, 0.14].forEach((tilt, idx) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.001, 0.34, 6), whiskerMat);
        w.rotation.z = side * (Math.PI / 2 - 0.12 + tilt);
        w.rotation.y = side * -0.25;
        w.position.set(side * 0.32, -0.15 + (idx - 1) * 0.032, 0.5);
        this.headGroup.add(w);
      });
    });

    // Subtle glowing forehead cyber-chevron
    const runeGeo = new THREE.OctahedronGeometry(0.045, 0);
    const rune = new THREE.Mesh(runeGeo, this.cyanGlowMat);
    rune.scale.set(0.65, 1.6, 0.25);
    rune.position.set(0, 0.28, 0.49);
    this.headGroup.add(rune);

    // ---------------------------------------------------------
    // Articulated Ears with Glowing Cyan Inner Runes
    // ---------------------------------------------------------
    this.earLGroup = this.createEar(-1);
    this.earRGroup = this.createEar(1);
    this.headGroup.add(this.earLGroup, this.earRGroup);

    // ---------------------------------------------------------
    // Expressive Real-Time Tracking Glowing Cyan Eyes + Eyelids
    // ---------------------------------------------------------
    this.irisTexture = createIrisTexture();
    this.eyeL = this.createEye(-1);
    this.eyeR = this.createEye(1);
    this.headGroup.add(this.eyeL.group, this.eyeR.group);

    // ---------------------------------------------------------
    // Articulated 7-Segment Tail (Hierarchical Kinematics)
    // ---------------------------------------------------------
    this.buildTail();

    // ---------------------------------------------------------
    // Subtle Orbiting Cyber-Spark Motes
    // ---------------------------------------------------------
    const orbGeo = new THREE.OctahedronGeometry(0.032, 0);
    for (let i = 0; i < 6; i++) {
      const mat = i % 2 === 0 ? this.cyanGlowMat : this.violetGlowMat;
      const orb = new THREE.Mesh(orbGeo, mat);
      orb.userData = {
        angle: (i / 6) * Math.PI * 2,
        radius: 1.08 + (i % 3) * 0.16,
        speed: 0.45 + (i % 3) * 0.18,
        yBase: -0.6 + i * 0.32,
      };
      this.catRoot.add(orb);
      this.floatingOrbs.push(orb);
    }
  }

  createEar(side) {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.36, 0.42, -0.02);
    earGroup.rotation.z = side * -0.26;
    earGroup.rotation.y = side * 0.22;

    // Outer pointed feline ear
    const outerGeo = new THREE.ConeGeometry(0.24, 0.56, 4);
    const outer = new THREE.Mesh(outerGeo, this.furMat);
    outer.scale.set(0.95, 1.0, 0.55);
    outer.position.y = 0.24;
    outer.rotation.y = Math.PI / 4;
    earGroup.add(outer);

    // Inner glowing emerald accent triangle
    const innerGeo = new THREE.ConeGeometry(0.11, 0.34, 3);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 1.6,
      roughness: 0.3,
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.scale.set(0.9, 1.0, 0.22);
    inner.position.set(0, 0.2, 0.085);
    earGroup.add(inner);

    earGroup.userData = { baseRotZ: side * -0.26, side };
    return earGroup;
  }

  createEye(side) {
    const group = new THREE.Group();
    group.position.set(side * 0.23, 0.06, 0.46);
    group.rotation.y = side * 0.22;
    group.rotation.z = side * -0.08; // subtle feline almond tilt

    // Dark recessed eye socket rim
    const socket = new THREE.Mesh(
      new THREE.SphereGeometry(0.155, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0x020617 })
    );
    socket.scale.set(1.16, 0.88, 0.55);
    group.add(socket);

    // Glowing Cyan Iris Ball (rotates smoothly to track cursor!)
    const eyeball = new THREE.Group();
    eyeball.position.z = 0.032;
    group.add(eyeball);

    const irisMat = new THREE.MeshStandardMaterial({
      map: this.irisTexture,
      emissive: new THREE.Color(0x10b981),
      emissiveMap: this.irisTexture,
      emissiveIntensity: 2.3,
      roughness: 0.08,
      metalness: 0.05,
    });

    const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.128, 32), irisMat);
    irisDisc.scale.set(1.06, 0.86, 1);
    irisDisc.position.z = 0.042;
    eyeball.add(irisDisc);

    // Vertical-slit feline pupil (moves cleanly across iris)
    const pupilPivot = new THREE.Group();
    pupilPivot.position.z = 0.048;
    eyeball.add(pupilPivot);

    const pupilMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.062, 24),
      new THREE.MeshBasicMaterial({ color: 0x02040a })
    );
    pupilMesh.scale.set(0.56, 1.38, 1);
    pupilPivot.add(pupilMesh);

    // Crisp specular cornea catchlight dots
    const catchlight = new THREE.Mesh(
      new THREE.CircleGeometry(0.022, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchlight.position.set(0.035, 0.034, 0.004);
    pupilPivot.add(catchlight);

    const catchlight2 = new THREE.Mesh(
      new THREE.CircleGeometry(0.01, 10),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    catchlight2.position.set(-0.032, -0.026, 0.004);
    pupilPivot.add(catchlight2);

    // Curved Upper & Lower Eyelids for Real Blinking & Expressions
    const lidGeo = new THREE.SphereGeometry(0.168, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const upperLid = new THREE.Mesh(lidGeo, this.furMat);
    upperLid.scale.set(1.2, 0.95, 0.62);
    upperLid.rotation.x = -Math.PI * 0.48; // open resting angle
    group.add(upperLid);

    const lowerLid = new THREE.Mesh(lidGeo, this.furMat);
    lowerLid.scale.set(1.2, 0.95, 0.62);
    lowerLid.rotation.z = Math.PI;
    lowerLid.rotation.x = Math.PI * 0.48; // open resting angle
    group.add(lowerLid);

    return {
      group,
      eyeball,
      irisMat,
      pupilPivot,
      pupilMesh,
      upperLid,
      lowerLid,
      side,
    };
  }

  buildTail() {
    const tailAnchor = new THREE.Group();
    tailAnchor.position.set(0.18, -0.72, -0.45);
    tailAnchor.rotation.y = 0.55;
    this.bodyGroup.add(tailAnchor);

    let parent = tailAnchor;
    const count = 7;
    const segLen = 0.24;

    for (let i = 0; i < count; i++) {
      const joint = new THREE.Group();
      if (i > 0) joint.position.y = segLen;

      const t = i / (count - 1);
      const rBottom = 0.088 * (1 - t * 0.45);
      const rTop = 0.088 * (1 - (t + 0.14) * 0.45);

      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.max(0.032, rTop), Math.max(0.038, rBottom), segLen * 1.15, 14),
        this.furMat
      );
      segMesh.position.y = segLen * 0.5;
      joint.add(segMesh);

      // Glowing cyan tail-tip accent ring on last segment
      if (i === count - 1) {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), this.cyanGlowMat);
        tip.position.y = segLen;
        joint.add(tip);
      }

      parent.add(joint);
      this.tailSegments.push(joint);
      parent = joint;
    }
  }

  // =========================================================================
  // Pointer, Scroll & Interactive Triggers
  // =========================================================================
  bindEvents() {
    const onPointer = (x, y) => {
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.lastMoveTime = performance.now();
    };

    window.addEventListener(
      'pointermove',
      (e) => onPointer(e.clientX, e.clientY),
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches && e.touches[0]) {
          onPointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'scroll',
      () => this.computeTargetPose(false),
      { passive: true }
    );

    window.addEventListener(
      'resize',
      () => {
        this.isMobile = window.innerWidth <= 900;
        this.computeTargetPose(true);
      },
      { passive: true }
    );

    // Playful click / pet interaction directly on the cat!
    this.hitbox?.addEventListener('click', () => {
      this.petPulse = 1.0;
      this.excitedUntil = performance.now() + 2000;
      this.earTwitch.left = 1;
      this.earTwitch.right = 1;
      this.blink.doubleBlinkPending = true;
      this.startBlink();
      this.showCustomWhisper('Purr_protocol.ack() • Emerald boost!', 2200);
    });
  }

  syncHeroVisibility() {
    if (!this.container) return;
    const hideInHero = this.currentSection === 'home';
    this.container.classList.toggle('is-hidden-in-hero', hideInHero);
  }

  setSection(sectionId) {
    if (!SECTION_MOODS[sectionId] || this.currentSection === sectionId) return;
    this.currentSection = sectionId;
    const mood = SECTION_MOODS[sectionId];
    this.look.targetTilt = mood.headTilt;
    this.syncHeroVisibility();

    if (performance.now() > this.customWhisperUntil && this.whisperEl) {
      this.whisperEl.textContent = mood.whisper;
    }
    this.computeTargetPose(false);
  }

  showCustomWhisper(text, durationMs = 2000) {
    if (!this.whisperEl || !text) return;
    this.whisperEl.textContent = text;
    this.customWhisperUntil = performance.now() + durationMs;
  }

  triggerReaction(type, whisperText) {
    this.excitedUntil = performance.now() + 1400;
    if (type === 'hover-cta') {
      this.earTwitch.left = 0.85;
      this.earTwitch.right = 0.85;
    } else if (type === 'skill') {
      this.earTwitch.right = 1.0;
    } else if (type === 'project') {
      this.earTwitch.left = 0.9;
    } else if (type === 'case-study') {
      this.petPulse = 0.7;
      this.startBlink();
    }
    if (whisperText) this.showCustomWhisper(whisperText, 2100);
  }

  /**
   * Computes smooth screen coordinates for the persistent 3D companion
   * anchored naturally to each section (zero scroll-jacking!).
   */
  computeTargetPose(immediate = false) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Mobile: unobtrusive floating corner companion that never blocks content
    if (this.isMobile) {
      const size = 148;
      this.pose.tx = vw - size - 10;
      this.pose.ty = vh - size - 16;
      this.pose.tScale = 0.46;
      this.pose.tRotY = -0.25;
      if (immediate) this.snapPose();
      return;
    }

    const catW = 320;
    const catH = 340;
    let tx = vw - catW - 28;
    let ty = vh - catH - 22;
    let tScale = 0.72;
    let tRotY = -0.28;

    const section = this.currentSection;

    if (section === 'home') {
      const heroAnchor = document.getElementById('heroCatAnchor');
      if (heroAnchor) {
        const rect = heroAnchor.getBoundingClientRect();
        tx = rect.left + rect.width / 2 - catW / 2;
        ty = rect.top + rect.height / 2 - catH / 2 - 8;
        tScale = 1.02;
        tRotY = -0.18;
      } else {
        tx = vw * 0.64;
        ty = 115;
        tScale = 1.0;
        tRotY = -0.2;
      }
    } else if (section === 'about') {
      tx = vw - catW * 0.64 - 10;
      ty = Math.max(92, vh - catH * 0.64 - 22);
      tScale = 0.64;
      tRotY = -0.28;
    } else if (section === 'skills') {
      tx = vw - catW * 0.72 - 14;
      ty = 84;
      tScale = 0.68;
      tRotY = -0.34;
    } else if (section === 'projects') {
      if (this.hoveredProjectEl) {
        const rect = this.hoveredProjectEl.getBoundingClientRect();
        // Perch right on the top-right shoulder of the hovered project card!
        tx = Math.min(vw - catW - 10, Math.max(12, rect.right - catW * 0.72));
        ty = Math.min(vh - catH - 12, Math.max(76, rect.top - catH * 0.34));
        tScale = 0.64;
        tRotY = -0.22;
      } else {
        tx = vw - catW - 18;
        ty = Math.max(104, vh * 0.54);
        tScale = 0.68;
        tRotY = -0.32;
      }
    } else if (section === 'mindset') {
      tx = 18;
      ty = Math.max(110, vh * 0.26);
      tScale = 0.7;
      tRotY = 0.32;
    } else if (section === 'experience') {
      const expEl = document.getElementById('experience');
      let progress = 0.4;
      if (expEl) {
        const r = expEl.getBoundingClientRect();
        progress = THREE.MathUtils.clamp((-r.top + vh * 0.35) / Math.max(1, r.height), 0.1, 0.88);
      }
      tx = vw - catW - 24;
      ty = 94 + progress * (vh - catH - 116);
      tScale = 0.7;
      tRotY = -0.32;
    } else if (section === 'contact') {
      tx = vw - catW - 34;
      ty = Math.max(96, vh - catH - 36);
      tScale = 0.82;
      tRotY = -0.26;
    }

    // Clamp cleanly within viewport bounds
    this.pose.tx = THREE.MathUtils.clamp(tx, 6, Math.max(6, vw - catW * tScale - 6));
    this.pose.ty = THREE.MathUtils.clamp(ty, 68, Math.max(68, vh - catH * tScale - 6));
    this.pose.tScale = tScale;
    this.pose.tRotY = tRotY;

    if (immediate) this.snapPose();
  }

  snapPose() {
    this.pose.x = this.pose.tx;
    this.pose.y = this.pose.ty;
    this.pose.scale = this.pose.tScale;
    this.pose.rotY = this.pose.tRotY;
    this.applyDomTransform();
  }

  applyDomTransform() {
    this.container.style.transform = `translate3d(${this.pose.x.toFixed(1)}px, ${this.pose.y.toFixed(1)}px, 0) scale(${this.pose.scale.toFixed(3)})`;
  }

  startBlink() {
    if (this.blink.state === 'open') {
      this.blink.state = 'closing';
    }
  }

  // =========================================================================
  // Real-Time 60fps Animation Loop
  // =========================================================================
  startLoop() {
    let lastTime = performance.now();

    const animate = (now) => {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      const mood = SECTION_MOODS[this.currentSection] || SECTION_MOODS.home;
      const isExcited = now < this.excitedUntil;
      const isIdle = now - this.pointer.lastMoveTime > 4500;

      // 1. Smoothly interpolate companion screen position (Zero-jank GPU transform)
      const posEase = this.prefersReducedMotion ? 0.35 : 0.075;
      this.pose.x += (this.pose.tx - this.pose.x) * posEase;
      this.pose.y += (this.pose.ty - this.pose.y) * posEase;
      this.pose.scale += (this.pose.tScale - this.pose.scale) * posEase;
      this.pose.rotY += (this.pose.tRotY - this.pose.rotY) * posEase;
      this.applyDomTransform();

      // 2. Calculate cursor vector relative to the Cat's head in viewport coordinates
      const headScreenX = this.pose.x + 160 * this.pose.scale;
      const headScreenY = this.pose.y + 115 * this.pose.scale;
      const dx = (this.pointer.x - headScreenX) / Math.max(260, window.innerWidth * 0.42);
      const dy = (this.pointer.y - headScreenY) / Math.max(240, window.innerHeight * 0.45);
      const distToHead = Math.hypot(this.pointer.x - headScreenX, this.pointer.y - headScreenY);

      if (isIdle && !this.prefersReducedMotion) {
        // Gentle curious idle glance
        this.look.tx = Math.sin(t * 0.65) * 0.35;
        this.look.ty = Math.cos(t * 0.48) * 0.16;
      } else {
        this.look.tx = THREE.MathUtils.clamp(dx, -1, 1);
        this.look.ty = THREE.MathUtils.clamp(dy, -1, 1);
      }

      // Smooth eye tracking (fast, fluid) + slightly delayed natural head tracking
      this.look.cx += (this.look.tx - this.look.cx) * 0.14;
      this.look.cy += (this.look.ty - this.look.cy) * 0.14;
      this.look.headX += (this.look.tx - this.look.headX) * 0.065;
      this.look.headY += (this.look.ty - this.look.headY) * 0.065;

      // Curious head tilt when cursor approaches the cat!
      const proximityTilt = distToHead < 260 ? (1 - distToHead / 260) * 0.22 * Math.sign(dx || 1) : 0;
      this.look.headTilt += (mood.headTilt + proximityTilt - this.look.headTilt) * 0.06;

      // Apply 3D head orientation
      this.headGroup.rotation.y = this.look.headX * 0.46;
      this.headGroup.rotation.x = this.look.headY * 0.28 + Math.sin(t * 1.4) * 0.025;
      this.headGroup.rotation.z = -this.look.headTilt;

      // Apply dual eye pupil tracking & subtle eyeball rotation
      [this.eyeL, this.eyeR].forEach((eye) => {
        eye.pupilPivot.position.x = this.look.cx * 0.048;
        eye.pupilPivot.position.y = -this.look.cy * 0.036;
        eye.eyeball.rotation.y = this.look.cx * 0.14;
        eye.eyeball.rotation.x = this.look.cy * 0.1;

        const targetGlow = isExcited ? mood.eyeGlow + 0.65 : mood.eyeGlow;
        eye.irisMat.emissiveIntensity += (targetGlow - eye.irisMat.emissiveIntensity) * 0.08;

        const targetPupilX = isExcited ? mood.pupilScaleX * 1.15 : mood.pupilScaleX;
        eye.pupilMesh.scale.x += (targetPupilX * 0.56 - eye.pupilMesh.scale.x) * 0.1;
      });

      // 3. Natural Randomized Blinking + Section Eyelid Expressions
      if (now >= this.blink.nextTime && this.blink.state === 'open') {
        this.blink.state = 'closing';
        this.blink.doubleBlinkPending = isIdle && Math.random() < 0.35;
      }

      if (this.blink.state === 'closing') {
        this.blink.value += dt * 11.5;
        if (this.blink.value >= 1) {
          this.blink.value = 1;
          this.blink.state = 'opening';
        }
      } else if (this.blink.state === 'opening') {
        this.blink.value -= dt * 8.5;
        if (this.blink.value <= 0) {
          this.blink.value = 0;
          this.blink.state = 'open';
          if (this.blink.doubleBlinkPending) {
            this.blink.doubleBlinkPending = false;
            this.blink.nextTime = now + 180;
          } else {
            this.blink.nextTime = now + (isIdle ? 2100 + Math.random() * 2400 : 3200 + Math.random() * 3400);
          }
        }
      }

      const blinkAmt = this.blink.value;
      const upperAngle = -Math.PI * 0.48 + (mood.upperLid + blinkAmt * 0.48) * Math.PI * 0.95;
      const lowerAngle = Math.PI * 0.48 - (mood.lowerLid + blinkAmt * 0.38) * Math.PI * 0.88;

      [this.eyeL, this.eyeR].forEach((eye) => {
        eye.upperLid.rotation.x = Math.min(0.06, upperAngle);
        eye.lowerLid.rotation.x = Math.max(-0.04, lowerAngle);
      });

      // 4. Independent Ear Twitches
      if (now >= this.earTwitch.nextTime) {
        if (Math.random() < 0.5) this.earTwitch.left = 1.0;
        else this.earTwitch.right = 1.0;
        this.earTwitch.nextTime = now + 3200 + Math.random() * 4200;
      }
      this.earTwitch.left = Math.max(0, this.earTwitch.left - dt * 4.5);
      this.earTwitch.right = Math.max(0, this.earTwitch.right - dt * 4.5);

      const perk = isExcited ? 0.08 : 0;
      this.earLGroup.rotation.z =
        this.earLGroup.userData.baseRotZ - Math.sin(this.earTwitch.left * Math.PI) * 0.24 - perk;
      this.earRGroup.rotation.z =
        this.earRGroup.userData.baseRotZ + Math.sin(this.earTwitch.right * Math.PI) * 0.24 + perk;

      // 5. Organic Multi-Segment Tail Kinematics
      const tailSpeed = isExcited ? mood.tailSpeed * 1.65 : mood.tailSpeed;
      this.tailSegments.forEach((seg, idx) => {
        const phase = t * tailSpeed - idx * 0.48;
        const amp = 0.08 + idx * 0.022;
        seg.rotation.z = Math.sin(phase) * amp + (idx < 3 ? -0.1 : 0.06);
        seg.rotation.x = Math.cos(phase * 0.7) * 0.05 + (idx === 0 ? 0.35 : -0.07);
      });

      // 6. Breathing Bob, Pet Bounce, Pedestal & Rim Light Moods
      if (this.petPulse > 0) this.petPulse = Math.max(0, this.petPulse - dt * 2.4);
      const bounce = Math.sin(this.petPulse * Math.PI) * 0.14;

      this.catRoot.position.y = -0.35 + (this.prefersReducedMotion ? 0 : Math.sin(t * 2.0) * 0.045) + bounce;
      this.catRoot.rotation.y = this.pose.rotY + Math.sin(t * 0.8) * 0.04;

      this.collarGem.rotation.y = t * 1.4;
      this.pedestalRing.rotation.z = t * 0.45;
      this.outerRing.rotation.z = -t * 0.32;

      // Smoothly transition rim light color toward section mood
      const targetRim = new THREE.Color(mood.rimColor);
      this.rimCyan.color.lerp(targetRim, 0.04);

      // Orbit subtle cyber-spark motes
      this.floatingOrbs.forEach((orb) => {
        const u = orb.userData;
        const a = u.angle + t * u.speed;
        orb.position.set(
          Math.cos(a) * u.radius,
          u.yBase + Math.sin(t * 1.8 + u.angle) * 0.12,
          Math.sin(a) * u.radius * 0.65
        );
        orb.rotation.y = t * 2;
      });

      // Restore default section whisper after temporary custom whisper expires
      if (this.customWhisperUntil && now > this.customWhisperUntil) {
        this.customWhisperUntil = 0;
        if (this.whisperEl) this.whisperEl.textContent = mood.whisper;
      }

      this.renderer.render(this.scene, this.camera);
    };

    requestAnimationFrame(animate);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new GuardianCatController();
});
