/**
 * Interactive 3D Chibi Mini-Youssef — Three.js WebGL Companion Engine
 * Personal avatar companion for Youssef Salem's Portfolio.
 *
 * Character design:
 * - Long smooth golden-brown hair framing face & shoulders
 * - Thick, well-groomed beard & mustache
 * - Signature relaxed sleepy half-lidded eyes with smooth cursor tracking & natural blinking
 * - All-black casual outfit: matte-black long-sleeve crewneck sweatshirt, black pants, black sneakers
 * - Hidden while in the Hero (where DitherVeil Youssef takes center stage) and emerges smoothly on scroll!
 */

import * as THREE from './vendor/three.module.min.js';

const SECTION_MOODS = {
  home: {
    whisper: 'Youssef.init() // chill mode',
    eyeGlow: 0.45,
    upperLid: 0.34, // signature relaxed sleepy eyes
    lowerLid: 0.08,
    headTilt: 0.04,
    rimColor: 0x10b981,
  },
  about: {
    whisper: 'Reading my story...',
    eyeGlow: 0.4,
    upperLid: 0.36,
    lowerLid: 0.1,
    headTilt: 0.12,
    rimColor: 0x34d399,
  },
  skills: {
    whisper: 'Flutter & Cubit locked in ⚡',
    eyeGlow: 0.65,
    upperLid: 0.24,
    lowerLid: 0.08,
    headTilt: -0.07,
    rimColor: 0x2dd4bf,
  },
  projects: {
    whisper: 'Checking out my apps',
    eyeGlow: 0.5,
    upperLid: 0.3,
    lowerLid: 0.1,
    headTilt: 0.06,
    rimColor: 0x10b981,
  },
  mindset: {
    whisper: 'Clean architecture > chaos',
    eyeGlow: 0.55,
    upperLid: 0.38,
    lowerLid: 0.08,
    headTilt: -0.05,
    rimColor: 0x22c55e,
  },
  experience: {
    whisper: 'Tracing the dev timeline',
    eyeGlow: 0.45,
    upperLid: 0.34,
    lowerLid: 0.08,
    headTilt: 0.08,
    rimColor: 0x10b981,
  },
  contact: {
    whisper: "Let's build your next app!",
    eyeGlow: 0.55,
    upperLid: 0.28,
    lowerLid: 0.24,
    headTilt: 0.1,
    rimColor: 0x34d399,
  },
};

function createWarmIrisTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Warm dark hazel/brown eyes with subtle emerald screen-light glint
  const grad = ctx.createRadialGradient(cx, cy, 16, cx, cy, size * 0.48);
  grad.addColorStop(0.0, '#784E32');
  grad.addColorStop(0.45, '#4A2E1B');
  grad.addColorStop(0.85, '#26170D');
  grad.addColorStop(1.0, '#120A05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle emerald screen reflection arc at bottom
  ctx.beginPath();
  ctx.arc(cx, cy + 28, size * 0.26, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.48)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class MiniYoussefController {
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
      headTilt: 0.04,
    };

    this.pose = {
      x: window.innerWidth - 340,
      y: 130,
      scale: 0.64,
      rotY: -0.25,
      tx: window.innerWidth - 340,
      ty: 130,
      tScale: 0.64,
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
      nextTime: performance.now() + 2800,
      doubleBlinkPending: false,
    };

    this.sparkOrbs = [];

    this.initRenderer();
    if (!this.renderer) return;

    this.initScene();
    this.buildMiniYoussef();
    this.bindEvents();
    this.syncHeroVisibility();
    this.computeTargetPose(true);
    this.startLoop();

    // Keep global API name so all existing portfolio hooks work seamlessly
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
    this.camera.position.set(0, 0.42, 5.6);
    this.camera.lookAt(0, 0.16, 0);

    // Warm studio ambient + key light so golden-brown hair, beard, and face look rich & natural
    const ambient = new THREE.AmbientLight(0xecfdf5, 0.88);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.38);
    keyLight.position.set(-2.4, 3.8, 4.4);
    this.scene.add(keyLight);

    // Emerald Rim Lights outlining hair & all-black sweatshirt
    this.rimEmerald = new THREE.PointLight(0x10b981, 7.6, 14);
    this.rimEmerald.position.set(2.8, 2.2, -1.4);
    this.scene.add(this.rimEmerald);

    this.rimTeal = new THREE.PointLight(0x34d399, 4.8, 12);
    this.rimTeal.position.set(-2.8, 1.6, -1.6);
    this.scene.add(this.rimTeal);

    const underGlow = new THREE.PointLight(0x10b981, 2.2, 7);
    underGlow.position.set(0, -1.35, 1.2);
    this.scene.add(underGlow);
  }

  buildMiniYoussef() {
    this.root = new THREE.Group();
    this.root.position.y = -0.32;
    this.scene.add(this.root);

    // Materials tailored to Youssef's exact look
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xeec2a2,
      roughness: 0.62,
      metalness: 0.02,
    });

    // Deep dark espresso-brown hair matching Youssef's real photo
    const hairMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1412,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.28,
      sheen: 0.55,
      sheenColor: new THREE.Color(0x34d399),
    });

    // Groomed dark espresso beard
    const beardMat = new THREE.MeshStandardMaterial({
      color: 0x1f1714,
      roughness: 0.76,
      metalness: 0.02,
    });

    // Matte black crewneck sweatshirt + black pants + black sneakers
    const blackSweatshirtMat = new THREE.MeshPhysicalMaterial({
      color: 0x101317,
      roughness: 0.72,
      metalness: 0.06,
      sheen: 0.55,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0x34d399),
    });

    const blackPantsMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e11,
      roughness: 0.78,
      metalness: 0.04,
    });

    const blackSneakerMat = new THREE.MeshPhysicalMaterial({
      color: 0x14191e,
      roughness: 0.42,
      metalness: 0.16,
      clearcoat: 0.25,
    });

    this.emeraldGlowMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 2.2,
      roughness: 0.15,
    });

    this.tealGlowMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: new THREE.Color(0x2dd4bf),
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });

    // ---------------------------------------------------------
    // Floating Emerald Holographic Pedestal Ring
    // ---------------------------------------------------------
    this.pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.02, 14, 64), this.emeraldGlowMat);
    this.pedestalRing.rotation.x = Math.PI / 2;
    this.pedestalRing.position.y = -1.04;
    this.root.add(this.pedestalRing);

    this.outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.01, 12, 64), this.tealGlowMat);
    this.outerRing.rotation.x = Math.PI / 2;
    this.outerRing.position.y = -1.08;
    this.root.add(this.outerRing);

    // ---------------------------------------------------------
    // All-Black Casual Body: Black Sweatshirt, Black Pants, Black Sneakers
    // ---------------------------------------------------------
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.2, 16), skinMat);
    neck.position.set(0, 0.16, 0.02);
    this.bodyGroup.add(neck);

    // Clean matte-black long-sleeve crewneck sweatshirt torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.36, 14, 24), blackSweatshirtMat);
    torso.scale.set(1.12, 1.0, 0.86);
    torso.position.set(0, -0.22, 0);
    this.bodyGroup.add(torso);

    // Ribbed crewneck collar ring
    const crewCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 32), blackSweatshirtMat);
    crewCollar.rotation.x = Math.PI / 2 + 0.1;
    crewCollar.position.set(0, 0.1, 0.03);
    this.bodyGroup.add(crewCollar);

    // Black long-sleeve arms + casual hands
    this.armL = new THREE.Group();
    this.armL.position.set(-0.44, -0.06, 0.02);
    const sleeveL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 10, 16), blackSweatshirtMat);
    sleeveL.position.y = -0.2;
    sleeveL.rotation.z = 0.18;
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skinMat);
    handL.position.set(-0.07, -0.4, 0.03);
    this.armL.add(sleeveL, handL);
    this.bodyGroup.add(this.armL);

    this.armR = new THREE.Group();
    this.armR.position.set(0.44, -0.06, 0.04);
    const sleeveR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 10, 16), blackSweatshirtMat);
    sleeveR.position.y = -0.18;
    sleeveR.rotation.z = -0.28;
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skinMat);
    handR.position.set(0.1, -0.36, 0.06);
    this.armR.add(sleeveR, handR);
    this.bodyGroup.add(this.armR);

    // Black pants legs + sleek all-black sneakers!
    [-1, 1].forEach((side) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 10, 16), blackPantsMat);
      leg.position.set(side * 0.18, -0.66, 0.02);
      this.bodyGroup.add(leg);

      // Black sneaker
      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 10, 16), blackSneakerMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.0, 1.0, 0.78);
      shoe.position.set(side * 0.18, -0.9, 0.11);
      this.bodyGroup.add(shoe);
    });

    // ---------------------------------------------------------
    // Head: Warm Face + Thick Beard + Long Smooth Golden-Brown Hair + Sleepy Eyes
    // ---------------------------------------------------------
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.7, 0.04);
    this.root.add(this.headGroup);

    // Sculpted stylized chibi head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.53, 36, 28), skinMat);
    head.scale.set(0.96, 1.02, 0.92);
    head.position.set(0, 0.02, 0.06);
    this.headGroup.add(head);

    // Subtle ears peeking slightly behind long hair
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
      ear.scale.set(0.55, 1.0, 0.8);
      ear.position.set(side * 0.49, -0.02, 0.04);
      this.headGroup.add(ear);
    });

    // Thick, Full, Well-Groomed Beard & Mustache!
    const beardGroup = new THREE.Group();
    this.headGroup.add(beardGroup);

    // Main sculpted lower jaw & chin full beard
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.49, 32, 24), beardMat);
    chinBeard.scale.set(0.97, 0.68, 0.86);
    chinBeard.position.set(0, -0.22, 0.14);
    beardGroup.add(chinBeard);

    // Cheek beard volume blending into sideburns
    [-1, 1].forEach((side) => {
      const cheekBeard = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), beardMat);
      cheekBeard.scale.set(0.85, 1.05, 0.9);
      cheekBeard.position.set(side * 0.34, -0.14, 0.25);
      beardGroup.add(cheekBeard);
    });

    // Full groomed mustache
    [-1, 1].forEach((side) => {
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 10, 14), beardMat);
      stache.rotation.z = Math.PI / 2 + side * 0.22;
      stache.position.set(side * 0.09, -0.16, 0.54);
      beardGroup.add(stache);
    });

    // Subtle chill confident smile peeking gently inside beard
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.015, 10, 24, Math.PI * 0.72),
      new THREE.MeshBasicMaterial({ color: 0xc2816e })
    );
    smile.rotation.z = Math.PI * 1.14;
    smile.position.set(0, -0.21, 0.55);
    this.headGroup.add(smile);

    // Nose
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xdfa985, roughness: 0.62 })
    );
    nose.scale.set(0.95, 1.15, 1.1);
    nose.position.set(0, -0.05, 0.56);
    this.headGroup.add(nose);

    // ---------------------------------------------------------
    // Signature Half-Up Top Bun (Man Bun) + Flowing Dark Wavy Hair
    // ---------------------------------------------------------
    const hairGroup = new THREE.Group();
    this.headGroup.add(hairGroup);

    // Pulled-back crown hair sweeping up cleanly from forehead
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.57, 34, 26), hairMat);
    crown.scale.set(1.03, 0.96, 1.02);
    crown.position.set(0, 0.14, -0.07);
    hairGroup.add(crown);

    // Signature Top Bun Knot + Hair Tie!
    const hairTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.028, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: new THREE.Color(0x059669), emissiveIntensity: 0.7 })
    );
    hairTie.rotation.x = Math.PI / 2;
    hairTie.position.set(0, 0.67, -0.08);
    hairGroup.add(hairTie);

    const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 18), hairMat);
    topBun.scale.set(1.08, 0.92, 1.05);
    topBun.position.set(0, 0.8, -0.09);
    hairGroup.add(topBun);

    // Messy top bun tufts for silhouette personality
    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), hairMat);
      tuft.position.set(side * 0.09, 0.9, -0.08);
      tuft.rotation.z = side * -0.45;
      hairGroup.add(tuft);
    });

    // Swept-back hairline volume
    const sweptFront = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 12, 18), hairMat);
    sweptFront.rotation.z = Math.PI / 2;
    sweptFront.position.set(0, 0.44, 0.26);
    hairGroup.add(sweptFront);

    // Flowing wavy dark hair at the back & flared sides (matches real photo!)
    const backFlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.46, 14, 24), hairMat);
    backFlow.scale.set(1.24, 1.0, 0.62);
    backFlow.position.set(0, -0.14, -0.26);
    hairGroup.add(backFlow);

    [-1, 1].forEach((side) => {
      const sideWave = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 16), hairMat);
      sideWave.scale.set(0.92, 1.28, 0.95);
      sideWave.position.set(side * 0.52, -0.08, -0.08);
      sideWave.rotation.z = side * 0.24;
      hairGroup.add(sideWave);

      const lowerFlare = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), hairMat);
      lowerFlare.scale.set(1.1, 0.85, 0.9);
      lowerFlare.position.set(side * 0.54, -0.26, -0.12);
      hairGroup.add(lowerFlare);
    });

    // Relaxed eyebrows
    [-1, 1].forEach((side) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.15, 8, 12), beardMat);
      brow.rotation.z = Math.PI / 2 + side * -0.08;
      brow.position.set(side * 0.2, 0.19, 0.53);
      this.headGroup.add(brow);
    });

    // ---------------------------------------------------------
    // Signature Sleepy Half-Lidded Tracking Eyes
    // ---------------------------------------------------------
    this.irisTexture = createWarmIrisTexture();
    this.eyeL = this.createSleepyEye(-1, skinMat);
    this.eyeR = this.createSleepyEye(1, skinMat);
    this.headGroup.add(this.eyeL.group, this.eyeR.group);

    // ---------------------------------------------------------
    // Orbiting Subtle Emerald Code Sparks
    // ---------------------------------------------------------
    const sparkGeo = new THREE.OctahedronGeometry(0.032, 0);
    for (let i = 0; i < 5; i++) {
      const mat = i % 2 === 0 ? this.emeraldGlowMat : this.tealGlowMat;
      const orb = new THREE.Mesh(sparkGeo, mat);
      orb.userData = {
        angle: (i / 5) * Math.PI * 2,
        radius: 1.06 + (i % 3) * 0.15,
        speed: 0.48 + (i % 3) * 0.16,
        yBase: -0.5 + i * 0.32,
      };
      this.root.add(orb);
      this.sparkOrbs.push(orb);
    }
  }

  createSleepyEye(side, skinMat) {
    const group = new THREE.Group();
    group.position.set(side * 0.19, 0.04, 0.53);
    group.rotation.y = side * 0.16;

    // Sclera
    const sclera = new THREE.Mesh(
      new THREE.CircleGeometry(0.118, 26),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    sclera.scale.set(1.06, 0.9, 1);
    group.add(sclera);

    // Tracking iris + pupil pivot
    const eyeball = new THREE.Group();
    eyeball.position.z = 0.008;
    group.add(eyeball);

    const irisMat = new THREE.MeshStandardMaterial({
      map: this.irisTexture,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 0.45,
      roughness: 0.18,
    });

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.082, 24), irisMat);
    eyeball.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.CircleGeometry(0.042, 20),
      new THREE.MeshBasicMaterial({ color: 0x090604 })
    );
    pupil.position.z = 0.004;
    eyeball.add(pupil);

    const catchlight = new THREE.Mesh(
      new THREE.CircleGeometry(0.02, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchlight.position.set(0.028, 0.028, 0.008);
    eyeball.add(catchlight);

    // Relaxed Heavy Upper Eyelid (gives the signature chill sleepy look!) + dark lash edge
    const upperLidGroup = new THREE.Group();
    upperLidGroup.position.set(0, 0.13, 0.018);
    const upperLidMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.16), skinMat);
    upperLidMesh.position.y = -0.08;
    const lashLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.018),
      new THREE.MeshBasicMaterial({ color: 0x1e140c })
    );
    lashLine.position.y = -0.155;
    upperLidGroup.add(upperLidMesh, lashLine);
    group.add(upperLidGroup);

    // Subtle lower lid for smiling/blinking
    const lowerLid = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.13), skinMat);
    lowerLid.position.set(0, -0.14, 0.018);
    lowerLid.scale.y = 0.1;
    group.add(lowerLid);

    return { group, eyeball, irisMat, upperLidGroup, lowerLid };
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

    const quips = [
      'Stay chill, ship clean code.',
      'Flutter 60fps, zero stress.',
      'Coffee? Always.',
    ];
    let quipIdx = 0;

    this.hitbox?.addEventListener('click', () => {
      this.hopPulse = 1.0;
      this.excitedUntil = performance.now() + 2200;
      this.blink.doubleBlinkPending = true;
      this.startBlink();
      this.showCustomWhisper(quips[quipIdx % quips.length], 2400);
      quipIdx++;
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
    this.excitedUntil = performance.now() + 1400;
    if (type === 'case-study' || type === 'hover-cta') {
      this.hopPulse = 0.65;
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
    let tx = vw - w * 0.64 - 14;
    let ty = vh - h * 0.64 - 22;
    let tScale = 0.64;
    let tRotY = -0.26;

    const section = this.currentSection;

    if (section === 'home') {
      tx = vw - w - 28;
      ty = 120;
      tScale = 0.66;
      tRotY = -0.22;
    } else if (section === 'about') {
      tx = vw - w * 0.62 - 8;
      ty = Math.max(92, vh - h * 0.62 - 22);
      tScale = 0.62;
      tRotY = -0.28;
    } else if (section === 'skills') {
      tx = vw - w * 0.66 - 14;
      ty = 82;
      tScale = 0.66;
      tRotY = -0.3;
    } else if (section === 'projects') {
      if (this.hoveredProjectEl) {
        const rect = this.hoveredProjectEl.getBoundingClientRect();
        tx = Math.min(vw - w * 0.64 - 10, Math.max(12, rect.right - w * 0.66));
        ty = Math.min(vh - h * 0.64 - 12, Math.max(76, rect.top - h * 0.32));
        tScale = 0.62;
        tRotY = -0.22;
      } else {
        tx = vw - w * 0.66 - 16;
        ty = Math.max(100, vh * 0.54);
        tScale = 0.66;
        tRotY = -0.28;
      }
    } else if (section === 'mindset') {
      tx = 16;
      ty = Math.max(110, vh * 0.26);
      tScale = 0.66;
      tRotY = 0.28;
    } else if (section === 'experience') {
      const expEl = document.getElementById('experience');
      let progress = 0.4;
      if (expEl) {
        const r = expEl.getBoundingClientRect();
        progress = THREE.MathUtils.clamp((-r.top + vh * 0.35) / Math.max(1, r.height), 0.1, 0.88);
      }
      tx = vw - w * 0.66 - 18;
      ty = 94 + progress * (vh - h * 0.66 - 116);
      tScale = 0.66;
      tRotY = -0.28;
    } else if (section === 'contact') {
      tx = vw - w * 0.74 - 26;
      ty = Math.max(96, vh - h * 0.74 - 30);
      tScale = 0.74;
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

      const posEase = this.prefersReducedMotion ? 0.35 : 0.08;
      this.pose.x += (this.pose.tx - this.pose.x) * posEase;
      this.pose.y += (this.pose.ty - this.pose.y) * posEase;
      this.pose.scale += (this.pose.tScale - this.pose.scale) * posEase;
      this.pose.rotY += (this.pose.tRotY - this.pose.rotY) * posEase;
      this.applyDomTransform();

      // Skip 3D draw while hidden in Hero
      if (this.currentSection === 'home') return;

      // Cursor tracking
      const headScreenX = this.pose.x + 160 * this.pose.scale;
      const headScreenY = this.pose.y + 115 * this.pose.scale;
      const dx = (this.pointer.x - headScreenX) / Math.max(260, window.innerWidth * 0.42);
      const dy = (this.pointer.y - headScreenY) / Math.max(240, window.innerHeight * 0.45);
      const distToHead = Math.hypot(this.pointer.x - headScreenX, this.pointer.y - headScreenY);

      if (isIdle && !this.prefersReducedMotion) {
        this.look.tx = Math.sin(t * 0.6) * 0.28;
        this.look.ty = Math.cos(t * 0.45) * 0.12;
      } else {
        this.look.tx = THREE.MathUtils.clamp(dx, -1, 1);
        this.look.ty = THREE.MathUtils.clamp(dy, -1, 1);
      }

      this.look.cx += (this.look.tx - this.look.cx) * 0.14;
      this.look.cy += (this.look.ty - this.look.cy) * 0.14;
      this.look.headX += (this.look.tx - this.look.headX) * 0.065;
      this.look.headY += (this.look.ty - this.look.headY) * 0.065;

      const proximityTilt = distToHead < 250 ? (1 - distToHead / 250) * 0.15 * Math.sign(dx || 1) : 0;
      this.look.headTilt += (mood.headTilt + proximityTilt - this.look.headTilt) * 0.06;

      this.headGroup.rotation.y = this.look.headX * 0.42;
      this.headGroup.rotation.x = this.look.headY * 0.24 + Math.sin(t * 1.3) * 0.022;
      this.headGroup.rotation.z = -this.look.headTilt;

      // Natural slow relaxed blinking + signature sleepy half-lidded eyes
      if (now >= this.blink.nextTime && this.blink.state === 'open') {
        this.blink.state = 'closing';
        this.blink.doubleBlinkPending = isIdle && Math.random() < 0.3;
      }
      if (this.blink.state === 'closing') {
        this.blink.value += dt * 9.5;
        if (this.blink.value >= 1) {
          this.blink.value = 1;
          this.blink.state = 'opening';
        }
      } else if (this.blink.state === 'opening') {
        this.blink.value -= dt * 7.5;
        if (this.blink.value <= 0) {
          this.blink.value = 0;
          this.blink.state = 'open';
          if (this.blink.doubleBlinkPending) {
            this.blink.doubleBlinkPending = false;
            this.blink.nextTime = now + 200;
          } else {
            this.blink.nextTime = now + (isIdle ? 2400 + Math.random() * 2400 : 3200 + Math.random() * 3200);
          }
        }
      }

      const blinkAmt = this.blink.value;
      [this.eyeL, this.eyeR].forEach((eye) => {
        eye.eyeball.position.x = this.look.cx * 0.028;
        eye.eyeball.position.y = -this.look.cy * 0.02;

        // Sleepy resting upper lid + full smooth blink
        const baseSleep = isExcited ? Math.max(0.18, mood.upperLid - 0.12) : mood.upperLid;
        const uScale = Math.min(1.15, baseSleep + blinkAmt * (1.1 - baseSleep));
        eye.upperLidGroup.scale.y = uScale;

        const lScale = Math.min(0.95, mood.lowerLid + (isExcited ? 0.16 : 0) + blinkAmt * 0.6);
        eye.lowerLid.scale.y = Math.max(0.05, lScale);
        eye.lowerLid.position.y = -0.14 + lScale * 0.055;
      });

      // Calm breathing bob & subtle relaxed wave
      if (this.hopPulse > 0) this.hopPulse = Math.max(0, this.hopPulse - dt * 2.2);
      const bounce = Math.sin(this.hopPulse * Math.PI) * 0.16;

      this.armR.rotation.z = 0.16 + Math.sin(t * (isExcited ? 5.2 : 1.7)) * (isExcited ? 0.34 : 0.09);
      this.armL.rotation.z = -0.05 + Math.cos(t * 1.4) * 0.05;

      this.pedestalRing.rotation.z = t * 0.45;
      this.outerRing.rotation.z = -t * 0.3;

      this.root.position.y = -0.32 + (this.prefersReducedMotion ? 0 : Math.sin(t * 1.9) * 0.048) + bounce;
      this.root.rotation.y = this.pose.rotY + Math.sin(t * 0.75) * 0.035;

      const targetRim = new THREE.Color(mood.rimColor);
      this.rimEmerald.color.lerp(targetRim, 0.04);

      this.sparkOrbs.forEach((orb) => {
        const u = orb.userData;
        const a = u.angle + t * u.speed;
        orb.position.set(
          Math.cos(a) * u.radius,
          u.yBase + Math.sin(t * 1.8 + u.angle) * 0.11,
          Math.sin(a) * u.radius * 0.65
        );
        orb.rotation.y = t * 2;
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
  new MiniYoussefController();
});
