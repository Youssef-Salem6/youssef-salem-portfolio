/**
 * Interactive 3D Chibi Wattson — Three.js WebGL Companion Engine
 * Signature Static Defender companion for Youssef Salem's Portfolio.
 *
 * Features:
 * - Procedurally sculpted cute 3D chibi cartoon Wattson (snug insulated hood, glowing emerald ear-caps,
 *   blonde bangs, big expressive emerald eyes with real-time cursor tracking & smooth blinking,
 *   insulated jacket, tiny waving hands, and miniature spinning Electric Pylon backpack with sparks!)
 * - Hidden cleanly while in the Hero section (where DitherVeil Chibi Wattson takes center stage)
 * - Smoothly materializes on scroll across About, Skills, Projects, Mindset, Experience & Contact
 * - Click/tap interactive happy hop + pylon overdrive + Wattson electric puns!
 */

import * as THREE from './vendor/three.module.min.js';

const SECTION_MOODS = {
  home: {
    whisper: 'Static Defender online ⚡',
    eyeGlow: 1.9,
    pupilScale: 1.0,
    upperLid: 0.0,
    lowerLid: 0.04,
    pylonSpeed: 1.4,
    headTilt: 0.05,
    rimColor: 0x10b981,
  },
  about: {
    whisper: 'Reading the blueprints... ⚡',
    eyeGlow: 1.75,
    pupilScale: 1.04,
    upperLid: 0.04,
    lowerLid: 0.08,
    pylonSpeed: 1.2,
    headTilt: 0.14,
    rimColor: 0x34d399,
  },
  skills: {
    whisper: 'High-voltage tech stack! ⚡',
    eyeGlow: 2.35,
    pupilScale: 1.12,
    upperLid: 0.0,
    lowerLid: 0.06,
    pylonSpeed: 3.1,
    headTilt: -0.08,
    rimColor: 0x2dd4bf,
  },
  projects: {
    whisper: 'Perimeter secured on projects ⚡',
    eyeGlow: 2.0,
    pupilScale: 0.96,
    upperLid: 0.03,
    lowerLid: 0.1,
    pylonSpeed: 2.0,
    headTilt: 0.07,
    rimColor: 0x10b981,
  },
  mindset: {
    whisper: 'Clean circuits, clean code! ⚡',
    eyeGlow: 2.2,
    pupilScale: 0.88,
    upperLid: 0.1,
    lowerLid: 0.06,
    pylonSpeed: 1.7,
    headTilt: -0.06,
    rimColor: 0x22c55e,
  },
  experience: {
    whisper: 'Tracing the career circuit ⚡',
    eyeGlow: 1.85,
    pupilScale: 1.0,
    upperLid: 0.03,
    lowerLid: 0.08,
    pylonSpeed: 1.6,
    headTilt: 0.09,
    rimColor: 0x10b981,
  },
  contact: {
    whisper: "Let's spark something great! ⚡",
    eyeGlow: 2.25,
    pupilScale: 1.1,
    upperLid: 0.02,
    lowerLid: 0.24,
    pylonSpeed: 2.6,
    headTilt: 0.12,
    rimColor: 0x34d399,
  },
};

function createChibiIrisTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Cute stylized cartoon emerald-mint eye gradient
  const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.49);
  grad.addColorStop(0.0, '#ECFDF5');
  grad.addColorStop(0.28, '#6EE7B7');
  grad.addColorStop(0.62, '#10B981');
  grad.addColorStop(0.9, '#047857');
  grad.addColorStop(1.0, '#022C22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft anime/cartoon lower crescent light highlight
  ctx.beginPath();
  ctx.arc(cx, cy + 28, size * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = 'rgba(236, 253, 245, 0.55)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class ChibiWattsonController {
  constructor() {
    this.container = document.getElementById('guardianCompanion');
    this.canvas = document.getElementById('guardianCanvas');
    this.whisperEl = document.getElementById('guardianWhisper');
    this.hitbox = document.getElementById('guardianHitbox');

    if (!this.container || !this.canvas) return;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth <= 900;

    this.pointer = {
      x: window.innerWidth * 0.35,
      y: window.innerHeight * 0.45,
      lastMoveTime: performance.now(),
    };

    this.look = {
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      headX: 0,
      headY: 0,
      headTilt: 0.05,
    };

    this.pose = {
      x: window.innerWidth - 340,
      y: 130,
      scale: 0.72,
      rotY: -0.25,
      tx: window.innerWidth - 340,
      ty: 130,
      tScale: 0.72,
      tRotY: -0.25,
    };

    this.currentSection = 'home';
    this.hoveredProjectEl = null;
    this.excitedUntil = 0;
    this.hopPulse = 0;
    this.customWhisperUntil = 0;

    this.blink = {
      value: 0,
      state: 'open',
      nextTime: performance.now() + 2600,
      doubleBlinkPending: false,
    };

    this.sparkOrbs = [];

    this.initRenderer();
    if (!this.renderer) return;

    this.initScene();
    this.buildChibiWattson();
    this.bindEvents();
    this.syncHeroVisibility();
    this.computeTargetPose(true);
    this.startLoop();

    // Preserve global GuardianCat hook API so all existing portfolio interactions work seamlessly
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
      this.renderer.toneMappingExposure = 1.18;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    } catch {
      this.container.classList.add('fallback-mode');
      this.renderer = null;
    }
  }

  initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(34, 320 / 340, 0.1, 40);
    this.camera.position.set(0, 0.45, 5.5);
    this.camera.lookAt(0, 0.2, 0);

    // Soft warm-neutral studio ambient so chibi face & blonde hair look bright and friendly
    const ambient = new THREE.AmbientLight(0xe2f7ef, 0.92);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    keyLight.position.set(-2.4, 3.8, 4.4);
    this.scene.add(keyLight);

    // Emerald Electric Rim Lights
    this.rimEmerald = new THREE.PointLight(0x10b981, 7.2, 14);
    this.rimEmerald.position.set(2.8, 2.2, -1.4);
    this.scene.add(this.rimEmerald);

    this.rimTeal = new THREE.PointLight(0x2dd4bf, 4.6, 12);
    this.rimTeal.position.set(-2.8, 1.5, -1.6);
    this.scene.add(this.rimTeal);

    const underGlow = new THREE.PointLight(0x10b981, 2.2, 7);
    underGlow.position.set(0, -1.35, 1.2);
    this.scene.add(underGlow);
  }

  buildChibiWattson() {
    this.root = new THREE.Group();
    this.root.position.y = -0.3;
    this.scene.add(this.root);

    // Stylized Chibi Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xfde2cf,
      roughness: 0.62,
      metalness: 0.02,
    });

    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.34,
    });

    const blondeHairMat = new THREE.MeshStandardMaterial({
      color: 0xf6d365,
      roughness: 0.48,
      metalness: 0.08,
    });

    const hoodMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f201c,
      roughness: 0.42,
      metalness: 0.16,
      clearcoat: 0.22,
      sheen: 0.55,
      sheenColor: new THREE.Color(0x34d399),
    });

    const jacketMat = new THREE.MeshPhysicalMaterial({
      color: 0x132b24,
      roughness: 0.45,
      metalness: 0.14,
      clearcoat: 0.18,
    });

    const jacketTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.35,
      metalness: 0.25,
    });

    const metalDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.3,
      metalness: 0.78,
    });

    this.emeraldGlowMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 2.3,
      roughness: 0.15,
    });

    this.tealGlowMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: new THREE.Color(0x2dd4bf),
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });

    // ---------------------------------------------------------
    // Floating Electric Pylon Ring Pedestal
    // ---------------------------------------------------------
    this.pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.02, 14, 64), this.emeraldGlowMat);
    this.pedestalRing.rotation.x = Math.PI / 2;
    this.pedestalRing.position.y = -0.98;
    this.root.add(this.pedestalRing);

    this.outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.01, 12, 64), this.tealGlowMat);
    this.outerRing.rotation.x = Math.PI / 2;
    this.outerRing.position.y = -1.02;
    this.root.add(this.outerRing);

    // ---------------------------------------------------------
    // Cute Chibi Body (Insulated Quilted Jacket + Little Arms & Boots)
    // ---------------------------------------------------------
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    // Puffy chibi jacket torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.34, 14, 24), jacketMat);
    torso.scale.set(1.12, 1.0, 0.92);
    torso.position.set(0, -0.26, 0);
    this.bodyGroup.add(torso);

    // High insulated white/emerald tech collar around neck
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.085, 16, 36), jacketTrimMat);
    collar.rotation.x = Math.PI / 2 + 0.12;
    collar.position.set(0, 0.12, 0.04);
    this.bodyGroup.add(collar);

    const collarGlow = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.016, 12, 36), this.emeraldGlowMat);
    collarGlow.rotation.x = Math.PI / 2 + 0.12;
    collarGlow.position.set(0, 0.12, 0.04);
    this.bodyGroup.add(collarGlow);

    // Glowing emerald chest core badge (lightning emblem bar)
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), this.emeraldGlowMat);
    chestCore.scale.set(0.85, 1.35, 0.45);
    chestCore.position.set(0, -0.15, 0.36);
    this.bodyGroup.add(chestCore);

    // Cute chibi arms + insulated gloves (left & right, right arm waves gently!)
    this.armL = new THREE.Group();
    this.armL.position.set(-0.44, -0.12, 0.04);
    const armLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 10, 16), jacketMat);
    armLMesh.position.y = -0.16;
    armLMesh.rotation.z = 0.25;
    const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), metalDarkMat);
    gloveL.position.set(-0.07, -0.32, 0.04);
    const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 10, 24), this.emeraldGlowMat);
    cuffL.rotation.x = Math.PI / 2;
    cuffL.position.set(-0.05, -0.25, 0.03);
    this.armL.add(armLMesh, gloveL, cuffL);
    this.bodyGroup.add(this.armL);

    this.armR = new THREE.Group();
    this.armR.position.set(0.44, -0.1, 0.06);
    const armRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 10, 16), jacketMat);
    armRMesh.position.y = -0.14;
    armRMesh.rotation.z = -0.42;
    const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), metalDarkMat);
    gloveR.position.set(0.11, -0.27, 0.06);
    const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 10, 24), this.emeraldGlowMat);
    cuffR.rotation.x = Math.PI / 2;
    cuffR.position.set(0.08, -0.21, 0.05);
    this.armR.add(armRMesh, gloveR, cuffR);
    this.bodyGroup.add(this.armR);

    // Cute tiny chibi legs & insulated boots
    [-1, 1].forEach((side) => {
      const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.14, 10, 16), metalDarkMat);
      boot.position.set(side * 0.19, -0.76, 0.06);
      const sole = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 24), this.emeraldGlowMat);
      sole.rotation.x = Math.PI / 2;
      sole.position.set(side * 0.19, -0.86, 0.06);
      this.bodyGroup.add(boot, sole);
    });

    // ---------------------------------------------------------
    // Signature Twin Miniature Interception Pylons Behind Shoulders!
    // ---------------------------------------------------------
    this.pylonGroup = new THREE.Group();
    this.pylonGroup.position.set(0, 0.04, -0.34);
    this.bodyGroup.add(this.pylonGroup);

    const packBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.24), metalDarkMat);
    packBase.position.y = -0.18;
    this.pylonGroup.add(packBase);

    // Twin angled emerald Tesla coils peeking visibly above both shoulders (matches Hero portrait!)
    this.pylonRotor = new THREE.Group();
    this.pylonRotor.position.set(0, 0.14, 0);
    this.pylonGroup.add(this.pylonRotor);

    [-1, 1].forEach((side) => {
      const coil = new THREE.Group();
      coil.position.set(side * 0.36, 0.04, -0.02);
      coil.rotation.z = side * -0.36;

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.56, 12), metalDarkMat);
      rod.position.y = 0.24;
      coil.add(rod);

      [0.14, 0.26, 0.38].forEach((yOff) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.017, 10, 24), this.emeraldGlowMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = yOff;
        coil.add(ring);
      });

      const tipOrb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), this.tealGlowMat);
      tipOrb.position.y = 0.54;
      coil.add(tipOrb);

      this.pylonRotor.add(coil);
    });

    // ---------------------------------------------------------
    // Cute Oversized Chibi Head + Open-Front Insulated Hood + Blonde Bangs
    // ---------------------------------------------------------
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.72, 0.04);
    this.root.add(this.headGroup);

    // Outer insulated hood enveloping back, top & sides cleanly BEHIND the face plane
    const hoodShell = new THREE.Mesh(new THREE.SphereGeometry(0.65, 36, 28), hoodMat);
    hoodShell.scale.set(1.08, 1.06, 0.88);
    hoodShell.position.set(0, 0.03, -0.16);
    this.headGroup.add(hoodShell);

    // Hood rim framing the face opening cleanly
    const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.042, 16, 48), jacketTrimMat);
    hoodTrim.position.set(0, 0.01, 0.26);
    this.headGroup.add(hoodTrim);

    const hoodGlow = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.014, 10, 48), this.emeraldGlowMat);
    hoodGlow.position.set(0, 0.01, 0.28);
    this.headGroup.add(hoodGlow);

    // Iconic round insulated Ear-Caps / Tech Headphones on both sides of the hood!
    this.earCaps = [];
    [-1, 1].forEach((side) => {
      const capGroup = new THREE.Group();
      capGroup.position.set(side * 0.68, -0.01, 0.0);

      const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.15, 24), metalDarkMat);
      capBody.rotation.z = Math.PI / 2;
      capGroup.add(capBody);

      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 12, 28), this.emeraldGlowMat);
      capRing.rotation.y = Math.PI / 2;
      capRing.position.x = side * 0.078;
      capGroup.add(capRing);

      if (side === -1) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.24, 8), metalDarkMat);
        ant.position.set(-0.04, 0.22, -0.04);
        ant.rotation.z = 0.22;
        const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), this.emeraldGlowMat);
        antTip.position.set(-0.068, 0.34, -0.04);
        capGroup.add(ant, antTip);
      }

      this.headGroup.add(capGroup);
      this.earCaps.push(capGroup);
    });

    // Bright Warm Chibi Face sitting cleanly IN FRONT of the hood opening!
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.54, 36, 28), skinMat);
    face.scale.set(0.98, 0.95, 0.86);
    face.position.set(0, -0.02, 0.16);
    this.headGroup.add(face);

    // Blonde Bangs peeking adorably across the forehead inside the hood!
    const bangSpecs = [
      { x: -0.26, y: 0.34, z: 0.48, rz: 0.42, sx: 0.17, sy: 0.21 },
      { x: -0.07, y: 0.38, z: 0.54, rz: 0.14, sx: 0.18, sy: 0.2 },
      { x: 0.14, y: 0.37, z: 0.53, rz: -0.22, sx: 0.18, sy: 0.22 },
      { x: 0.31, y: 0.3, z: 0.46, rz: -0.48, sx: 0.15, sy: 0.2 },
      { x: -0.37, y: 0.24, z: 0.41, rz: 0.55, sx: 0.13, sy: 0.19 },
    ];
    bangSpecs.forEach((b) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), blondeHairMat);
      tuft.scale.set(b.sx, b.sy, 0.12);
      tuft.position.set(b.x, b.y, b.z);
      tuft.rotation.z = b.rz;
      this.headGroup.add(tuft);
    });

    // Cute rosy cheeks
    [-1, 1].forEach((side) => {
      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.095, 18), blushMat);
      blush.scale.set(1.25, 0.72, 1);
      blush.position.set(side * 0.26, -0.15, 0.59);
      blush.rotation.y = side * 0.34;
      this.headGroup.add(blush);
    });

    // Signature tiny glowing lightning mark on cheek
    const scarMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.085, 0.01), scarMat);
    scar.position.set(0.31, -0.15, 0.56);
    scar.rotation.z = -0.25;
    scar.rotation.y = 0.42;
    this.headGroup.add(scar);

    // Cute warm cartoon smile
    const smileGeo = new THREE.TorusGeometry(0.095, 0.016, 10, 24, Math.PI * 0.78);
    const smileMat = new THREE.MeshBasicMaterial({ color: 0x9f4a4a });
    const smile = new THREE.Mesh(smileGeo, smileMat);
    smile.rotation.z = Math.PI * 1.11;
    smile.position.set(0, -0.18, 0.62);
    this.headGroup.add(smile);

    // Tiny cute cartoon nose dot
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4bfa0, roughness: 0.6 }));
    nose.position.set(0, -0.08, 0.63);
    this.headGroup.add(nose);

    // ---------------------------------------------------------
    // Big Expressive Chibi Cartoon Tracking Eyes + Smooth Eyelids
    // ---------------------------------------------------------
    this.irisTexture = createChibiIrisTexture();
    this.eyeL = this.createChibiEye(-1, skinMat);
    this.eyeR = this.createChibiEye(1, skinMat);
    this.headGroup.add(this.eyeL.group, this.eyeR.group);

    // ---------------------------------------------------------
    // Orbiting Emerald Electric Sparks
    // ---------------------------------------------------------
    const sparkGeo = new THREE.OctahedronGeometry(0.036, 0);
    for (let i = 0; i < 6; i++) {
      const mat = i % 2 === 0 ? this.emeraldGlowMat : this.tealGlowMat;
      const orb = new THREE.Mesh(sparkGeo, mat);
      orb.userData = {
        angle: (i / 6) * Math.PI * 2,
        radius: 1.06 + (i % 3) * 0.15,
        speed: 0.65 + (i % 3) * 0.22,
        yBase: -0.5 + i * 0.3,
      };
      this.root.add(orb);
      this.sparkOrbs.push(orb);
    }
  }

  createChibiEye(side, skinMat) {
    const group = new THREE.Group();
    group.position.set(side * 0.2, 0.02, 0.59);
    group.rotation.y = side * 0.18;

    // Bright cartoon sclera backdrop
    const sclera = new THREE.Mesh(
      new THREE.CircleGeometry(0.145, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    sclera.scale.set(0.98, 1.08, 1);
    group.add(sclera);

    // Crisp dark upper lash outline
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.146, 0.017, 10, 24, Math.PI * 0.92),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    lash.rotation.z = Math.PI * 0.04;
    lash.position.z = 0.008;
    group.add(lash);

    // Moving Iris + Pupil Pivot (tracks cursor in real time!)
    const eyeball = new THREE.Group();
    eyeball.position.z = 0.01;
    group.add(eyeball);

    const irisMat = new THREE.MeshStandardMaterial({
      map: this.irisTexture,
      emissive: new THREE.Color(0x10b981),
      emissiveMap: this.irisTexture,
      emissiveIntensity: 1.85,
      roughness: 0.1,
    });

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.112, 28), irisMat);
    iris.scale.set(0.95, 1.04, 1);
    eyeball.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 22),
      new THREE.MeshBasicMaterial({ color: 0x04120c })
    );
    pupil.position.z = 0.004;
    eyeball.add(pupil);

    // Cute cartoon twin eye sparkles!
    const spark1 = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    spark1.position.set(0.042, 0.046, 0.008);
    eyeball.add(spark1);

    const spark2 = new THREE.Mesh(
      new THREE.CircleGeometry(0.014, 12),
      new THREE.MeshBasicMaterial({ color: 0xecfdf5 })
    );
    spark2.position.set(-0.036, -0.032, 0.008);
    eyeball.add(spark2);

    // Smooth Cartoon Eyelids (scale vertically to blink & smile!)
    const upperLid = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.17), skinMat);
    upperLid.position.set(0, 0.17, 0.02);
    upperLid.scale.y = 0.01;
    group.add(upperLid);

    const lowerLid = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), skinMat);
    lowerLid.position.set(0, -0.17, 0.02);
    lowerLid.scale.y = 0.01;
    group.add(lowerLid);

    return { group, eyeball, irisMat, pupil, upperLid, lowerLid };
  }

  // =========================================================================
  // Events, Section Choreography & Reactions
  // =========================================================================
  bindEvents() {
    const onPointer = (x, y) => {
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.lastMoveTime = performance.now();
    };

    window.addEventListener('pointermove', (e) => onPointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches && e.touches[0]) onPointer(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    window.addEventListener('scroll', () => this.computeTargetPose(false), { passive: true });
    window.addEventListener(
      'resize',
      () => {
        this.isMobile = window.innerWidth <= 900;
        this.computeTargetPose(true);
      },
      { passive: true }
    );

    const puns = [
      "Shocking, isn't it? Get it? ⚡",
      'Current mood: 100% charged! ⚡',
      'Fence deployed! Looking sharp ⚡',
    ];
    let punIdx = 0;

    this.hitbox?.addEventListener('click', () => {
      this.hopPulse = 1.0;
      this.excitedUntil = performance.now() + 2200;
      this.blink.doubleBlinkPending = true;
      this.startBlink();
      this.showCustomWhisper(puns[punIdx % puns.length], 2400);
      punIdx++;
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
    this.excitedUntil = performance.now() + 1500;
    if (type === 'case-study' || type === 'hover-cta') {
      this.hopPulse = 0.72;
      this.startBlink();
    }
    if (whisperText) this.showCustomWhisper(whisperText, 2100);
  }

  computeTargetPose(immediate = false) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (this.isMobile) {
      const size = 148;
      this.pose.tx = vw - size - 10;
      this.pose.ty = vh - size - 16;
      this.pose.tScale = 0.46;
      this.pose.tRotY = -0.22;
      if (immediate) this.snapPose();
      return;
    }

    const w = 320;
    const h = 340;
    let tx = vw - w * 0.72 - 18;
    let ty = vh - h * 0.72 - 22;
    let tScale = 0.7;
    let tRotY = -0.26;

    const section = this.currentSection;

    if (section === 'home') {
      tx = vw - w - 28;
      ty = 120;
      tScale = 0.72;
      tRotY = -0.22;
    } else if (section === 'about') {
      tx = vw - w * 0.62 - 8;
      ty = Math.max(92, vh - h * 0.62 - 22);
      tScale = 0.62;
      tRotY = -0.28;
    } else if (section === 'skills') {
      tx = vw - w * 0.68 - 14;
      ty = 82;
      tScale = 0.68;
      tRotY = -0.32;
    } else if (section === 'projects') {
      if (this.hoveredProjectEl) {
        const rect = this.hoveredProjectEl.getBoundingClientRect();
        tx = Math.min(vw - w * 0.66 - 10, Math.max(12, rect.right - w * 0.68));
        ty = Math.min(vh - h * 0.66 - 12, Math.max(76, rect.top - h * 0.34));
        tScale = 0.64;
        tRotY = -0.22;
      } else {
        tx = vw - w * 0.68 - 16;
        ty = Math.max(100, vh * 0.54);
        tScale = 0.68;
        tRotY = -0.3;
      }
    } else if (section === 'mindset') {
      tx = 16;
      ty = Math.max(110, vh * 0.26);
      tScale = 0.68;
      tRotY = 0.3;
    } else if (section === 'experience') {
      const expEl = document.getElementById('experience');
      let progress = 0.4;
      if (expEl) {
        const r = expEl.getBoundingClientRect();
        progress = THREE.MathUtils.clamp((-r.top + vh * 0.35) / Math.max(1, r.height), 0.1, 0.88);
      }
      tx = vw - w * 0.7 - 20;
      ty = 94 + progress * (vh - h * 0.7 - 116);
      tScale = 0.68;
      tRotY = -0.3;
    } else if (section === 'contact') {
      tx = vw - w * 0.78 - 28;
      ty = Math.max(96, vh - h * 0.78 - 32);
      tScale = 0.78;
      tRotY = -0.24;
    }

    this.pose.tx = THREE.MathUtils.clamp(tx, 6, Math.max(6, vw - w * tScale - 6));
    this.pose.ty = THREE.MathUtils.clamp(ty, 68, Math.max(68, vh - h * tScale - 6));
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
    if (this.blink.state === 'open') this.blink.state = 'closing';
  }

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

      // 1. Smooth screen glide
      const posEase = this.prefersReducedMotion ? 0.35 : 0.08;
      this.pose.x += (this.pose.tx - this.pose.x) * posEase;
      this.pose.y += (this.pose.ty - this.pose.y) * posEase;
      this.pose.scale += (this.pose.tScale - this.pose.scale) * posEase;
      this.pose.rotY += (this.pose.tRotY - this.pose.rotY) * posEase;
      this.applyDomTransform();

      // Skip heavy 3D updates while completely hidden in the Hero
      if (this.currentSection === 'home') return;

      // 2. Real-time cursor tracking relative to Chibi Wattson's head
      const headScreenX = this.pose.x + 160 * this.pose.scale;
      const headScreenY = this.pose.y + 115 * this.pose.scale;
      const dx = (this.pointer.x - headScreenX) / Math.max(260, window.innerWidth * 0.42);
      const dy = (this.pointer.y - headScreenY) / Math.max(240, window.innerHeight * 0.45);
      const distToHead = Math.hypot(this.pointer.x - headScreenX, this.pointer.y - headScreenY);

      if (isIdle && !this.prefersReducedMotion) {
        this.look.tx = Math.sin(t * 0.7) * 0.32;
        this.look.ty = Math.cos(t * 0.5) * 0.14;
      } else {
        this.look.tx = THREE.MathUtils.clamp(dx, -1, 1);
        this.look.ty = THREE.MathUtils.clamp(dy, -1, 1);
      }

      this.look.cx += (this.look.tx - this.look.cx) * 0.15;
      this.look.cy += (this.look.ty - this.look.cy) * 0.15;
      this.look.headX += (this.look.tx - this.look.headX) * 0.07;
      this.look.headY += (this.look.ty - this.look.headY) * 0.07;

      const proximityTilt = distToHead < 250 ? (1 - distToHead / 250) * 0.18 * Math.sign(dx || 1) : 0;
      this.look.headTilt += (mood.headTilt + proximityTilt - this.look.headTilt) * 0.06;

      this.headGroup.rotation.y = this.look.headX * 0.44;
      this.headGroup.rotation.x = this.look.headY * 0.25 + Math.sin(t * 1.5) * 0.025;
      this.headGroup.rotation.z = -this.look.headTilt;

      // 3. Expressive Cartoon Eyes + Blinking
      if (now >= this.blink.nextTime && this.blink.state === 'open') {
        this.blink.state = 'closing';
        this.blink.doubleBlinkPending = isIdle && Math.random() < 0.35;
      }
      if (this.blink.state === 'closing') {
        this.blink.value += dt * 12;
        if (this.blink.value >= 1) {
          this.blink.value = 1;
          this.blink.state = 'opening';
        }
      } else if (this.blink.state === 'opening') {
        this.blink.value -= dt * 9;
        if (this.blink.value <= 0) {
          this.blink.value = 0;
          this.blink.state = 'open';
          if (this.blink.doubleBlinkPending) {
            this.blink.doubleBlinkPending = false;
            this.blink.nextTime = now + 170;
          } else {
            this.blink.nextTime = now + (isIdle ? 2200 + Math.random() * 2200 : 3000 + Math.random() * 3200);
          }
        }
      }

      const blinkAmt = this.blink.value;
      [this.eyeL, this.eyeR].forEach((eye) => {
        eye.eyeball.position.x = this.look.cx * 0.034;
        eye.eyeball.position.y = -this.look.cy * 0.026;
        const targetGlow = isExcited ? mood.eyeGlow + 0.55 : mood.eyeGlow;
        eye.irisMat.emissiveIntensity += (targetGlow - eye.irisMat.emissiveIntensity) * 0.08;

        const uScale = Math.min(1.05, mood.upperLid + blinkAmt * 1.02);
        const lScale = Math.min(0.95, mood.lowerLid + (isExcited ? 0.18 : 0) + blinkAmt * 0.85);
        eye.upperLid.scale.y = Math.max(0.01, uScale);
        eye.upperLid.position.y = 0.165 - uScale * 0.075;
        eye.lowerLid.scale.y = Math.max(0.01, lScale);
        eye.lowerLid.position.y = -0.165 + lScale * 0.062;
      });

      // 4. Playful Chibi Wave, Spinning Pylon Backpack & Floating Sparks
      if (this.hopPulse > 0) this.hopPulse = Math.max(0, this.hopPulse - dt * 2.3);
      const bounce = Math.sin(this.hopPulse * Math.PI) * 0.18;

      const waveSpeed = isExcited ? 6.5 : 2.1;
      const waveAmp = isExcited ? 0.42 : 0.12;
      this.armR.rotation.z = 0.25 + Math.sin(t * waveSpeed) * waveAmp;
      this.armL.rotation.z = -0.06 + Math.cos(t * 1.6) * 0.06;

      this.pylonRotor.rotation.z = Math.sin(t * (isExcited ? 7.0 : 2.2)) * (isExcited ? 0.14 : 0.045);
      this.pedestalRing.rotation.z = t * 0.55;
      this.outerRing.rotation.z = -t * 0.35;

      this.root.position.y = -0.3 + (this.prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.055) + bounce;
      this.root.rotation.y = this.pose.rotY + Math.sin(t * 0.85) * 0.04;

      const targetRim = new THREE.Color(mood.rimColor);
      this.rimEmerald.color.lerp(targetRim, 0.04);

      this.sparkOrbs.forEach((orb) => {
        const u = orb.userData;
        const a = u.angle + t * (isExcited ? u.speed * 1.8 : u.speed);
        orb.position.set(
          Math.cos(a) * u.radius,
          u.yBase + Math.sin(t * 2.2 + u.angle) * 0.13,
          Math.sin(a) * u.radius * 0.65
        );
        orb.rotation.y = t * 2.5;
        orb.rotation.x = t * 1.8;
      });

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
  new ChibiWattsonController();
});
