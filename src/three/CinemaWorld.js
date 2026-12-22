import * as THREE from 'three';
import { Character3D } from './Character3D.js';

/**
 * Full-viewport 3D WebGL Cinema World that flies the camera smoothly across
 * all 9 story chapters like a continuous 3D animated film.
 */
export class CinemaWorld {
  constructor(canvas, musicController) {
    this.canvas = canvas;
    this.musicController = musicController;
    this.isMobile = window.innerWidth < 768;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scrollProgress = 0; // 0..1 across entire page
    this.activeChapter = 0;  // 0..8
    this.memoryMode = 'letter'; // 'letter' | 'tiffin' | 'quarrel'
    this.girlSeatedInExam = false;
    this.reunionShockwave = 0;
    this.candlesLit = true;
    this.pointerX = 0;
    this.pointerY = 0;

    this.clock = new THREE.Clock();
    this.fireworkParticles = [];
    this.webglReady = false;

    try {
      this.initScene();
      this.buildSkyAndStars();
      this.buildAllChapterStations();
      this.bindEvents();
      this.webglReady = true;
      this.animate();
    } catch {
      this.webglReady = false;
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x162447);
    this.scene.fog = new THREE.FogExp2(0x162447, 0.022);

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(this.isMobile ? 56 : 45, w / h, 0.1, 180);
    this.camera.position.set(0, 2.2, 6.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.shadowMap.enabled = !this.isMobile;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    // 3-Point Cinema Lighting
    this.hemiLight = new THREE.HemisphereLight(0xfff6d6, 0x2b59c3, 1.05);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1c9, 1.55);
    this.keyLight.position.set(5, 10, 8);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x4ea8de, 0.85);
    this.rimLight.position.set(-7, 6, -5);
    this.scene.add(this.rimLight);

    // Chapter themes for continuous background/fog interpolation (Yellow, Blue, Red, Navy)
    this.chapterThemes = [
      { bg: new THREE.Color(0x1c315e), fog: 0.02, light: 1.1 },  // Ch1 Dawn Sky Blue & Gold
      { bg: new THREE.Color(0x2d6a9f), fog: 0.018, light: 1.25 }, // Ch2 Bright Classroom Blue/Yellow
      { bg: new THREE.Color(0x264653), fog: 0.018, light: 1.25 }, // Ch3 Playful Teal/Yellow/Red
      { bg: new THREE.Color(0x354f6e), fog: 0.022, light: 1.05 }, // Ch4 Nostalgic Slate Blue
      { bg: new THREE.Color(0x4a3b2c), fog: 0.019, light: 1.3 },  // Ch5 Golden Warm Exam Hall
      { bg: new THREE.Color(0x11182c), fog: 0.028, light: 0.72 }, // Ch6 Quiet Twilight Navy
      { bg: new THREE.Color(0x070b1e), fog: 0.018, light: 0.9 },  // Ch7 Deep Galaxy Navy
      { bg: new THREE.Color(0x142850), fog: 0.02, light: 1.15 },  // Ch8 Deep Blue & Golden Trust
      { bg: new THREE.Color(0x1a1f44), fog: 0.016, light: 1.35 }  // Ch9 Night Festival Gold/Red/Blue
    ];
  }

  buildSkyAndStars() {
    const count = this.isMobile ? 420 : 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xffd166), // golden yellow
      new THREE.Color(0x4ea8de), // sky blue
      new THREE.Color(0xef476f), // warm red
      new THREE.Color(0xfff9ee)  // ivory white
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.4) * 24;
      positions[i * 3 + 2] = 12 - Math.random() * 165;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85
    });

    this.starField = new THREE.Points(geo, mat);
    this.scene.add(this.starField);
  }

  createButterfly3D(colorHex = 0xffd166) {
    const group = new THREE.Group();
    const wingMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.35
    });
    const wingGeo = new THREE.CircleGeometry(0.22, 12);

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.scale.set(1.2, 0.85, 1);
    leftWing.position.x = -0.18;
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.scale.set(1.2, 0.85, 1);
    rightWing.position.x = 0.18;

    const lPivot = new THREE.Group();
    lPivot.add(leftWing);
    const rPivot = new THREE.Group();
    rPivot.add(rightWing);
    group.add(lPivot, rPivot);

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.03, 0.22, 6, 8),
      new THREE.MeshStandardMaterial({ color: 0x22223b })
    );
    body.rotation.x = Math.PI / 2;
    group.add(body);

    group.userData = { lPivot, rPivot, phase: Math.random() * Math.PI * 2 };
    return group;
  }

  buildAllChapterStations() {
    this.stations = [];
    this.butterflies = [];

    // Station 0 (z = 0): Opening 3D Storybook + Clouds + Butterflies
    const st0 = new THREE.Group();
    st0.position.set(0, 0, 0);
    this.bookGroup = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.38, metalness: 0.2 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.25, metalness: 0.7 });

    const backCover = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.7, 0.1), coverMat);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.52, 0.24), pageMat);
    pages.position.z = 0.14;
    this.bookFrontPivot = new THREE.Group();
    this.bookFrontPivot.position.set(-1.02, 0, 0.26);
    const frontCover = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.7, 0.1), coverMat);
    frontCover.position.x = 1.02;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
    emblem.position.set(1.02, 0.1, 0.08);
    this.bookFrontPivot.add(frontCover, emblem);
    this.bookGroup.add(backCover, pages, this.bookFrontPivot);
    this.bookGroup.position.set(-1.35, 1.35, 0.4);
    this.bookGroup.rotation.set(-0.18, 0.38, 0);
    st0.add(this.bookGroup);

    // 3D Clouds & Butterflies
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff9ee, roughness: 0.9 });
    [[-3.6, 3.2, -2], [3.5, 2.8, -3], [1.8, 3.8, -4.5]].forEach(([x, y, z]) => {
      const c = new THREE.Group();
      [0, -0.55, 0.55].forEach((ox, idx) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(idx === 0 ? 0.65 : 0.48, 14, 14), cloudMat);
        puff.position.set(ox, idx === 0 ? 0.1 : -0.05, 0);
        c.add(puff);
      });
      c.position.set(x, y, z);
      st0.add(c);
    });

    [0xffd166, 0x4ea8de, 0xef476f].forEach((col, i) => {
      const bf = this.createButterfly3D(col);
      bf.position.set(-2 + i * 2.1, 2.2 + (i % 2) * 0.7, 1.2);
      st0.add(bf);
      this.butterflies.push(bf);
    });
    this.scene.add(st0);

    // Station 1 (z = -16): Chapter 2 - 3D KG Classroom + 3D Kids Playing
    const st1 = new THREE.Group();
    st1.position.set(0, 0, -16);
    const kgFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.5, 0.3, 36),
      new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.75 })
    );
    kgFloor.position.y = -0.15;
    st1.add(kgFloor);

    // Blackboard
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.8, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xd97742, roughness: 0.6 })
    );
    boardFrame.position.set(0, 2.3, -2.5);
    const boardSurface = new THREE.Mesh(
      new THREE.BoxGeometry(3.45, 1.5, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1d4e4f, roughness: 0.8 })
    );
    boardSurface.position.set(0, 2.3, -2.48);
    st1.add(boardFrame, boardSurface);

    // Colorful 3D toy blocks & giant pencils
    [[0xef476f, -2.4, 0.4, 0.6], [0x4ea8de, 2.4, 0.4, 0.5], [0xffd166, -2.0, 0.9, 0.4]].forEach(([col, x, y, z]) => {
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
      );
      block.position.set(x, y, z);
      block.rotation.set(0.2, 0.5, 0.1);
      st1.add(block);
    });

    this.kgBoy = new Character3D({ role: 'boy', shirtColor: 0x2b59c3, accentColor: 0xffd166 });
    this.kgGirl = new Character3D({ role: 'girl', shirtColor: 0xef476f, accentColor: 0xffd166 });
    this.kgBoy.group.position.set(-1.1, 0, 0.4);
    this.kgBoy.group.rotation.y = 0.45;
    this.kgGirl.group.position.set(1.1, 0, 0.4);
    this.kgGirl.group.rotation.y = -0.45;
    this.kgBoy.setState('play');
    this.kgGirl.setState('wave');
    st1.add(this.kgBoy.group, this.kgGirl.group);
    this.scene.add(st1);

    // Station 2 (z = -32): Chapter 3 - 3D Memories Stage (Letter, Tiffin, Quarrel)
    const st2 = new THREE.Group();
    st2.position.set(0, 0, -32);
    const memFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.2, 0.3, 36),
      new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.65 })
    );
    memFloor.position.y = -0.15;
    st2.add(memFloor);

    this.memBoy = new Character3D({ role: 'boy', shirtColor: 0x2b59c3, accentColor: 0xffd166 });
    this.memGirl = new Character3D({ role: 'girl', shirtColor: 0xe63946, accentColor: 0xffd166 });
    this.memBoy.group.position.set(-0.95, 0, 0.3);
    this.memGirl.group.position.set(0.95, 0, 0.3);
    this.memBoy.group.rotation.y = 0.55;
    this.memGirl.group.rotation.y = -0.55;
    this.memBoy.setState('letter');
    this.memGirl.setState('letter');
    st2.add(this.memBoy.group, this.memGirl.group);

    // Floating 3D Heart + 3D Tiffin Box prop
    this.floatingHeart3D = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({ color: 0xef476f, emissive: 0xef476f, emissiveIntensity: 0.45, roughness: 0.25 })
    );
    this.floatingHeart3D.position.set(0, 2.05, 0.4);
    st2.add(this.floatingHeart3D);

    this.tiffin3D = new THREE.Group();
    const tiffinBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.5, 0.45, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.3, metalness: 0.25 })
    );
    this.tiffinLid3D = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xef476f, roughness: 0.3 })
    );
    this.tiffinLid3D.position.y = 0.3;
    this.tiffin3D.add(tiffinBase, this.tiffinLid3D);
    this.tiffin3D.position.set(0, 0.24, 1.35);
    st2.add(this.tiffin3D);
    this.scene.add(st2);

    // Station 3 (z = -48): Chapter 4 - Two Schools & Diverging 3D Paths
    const st3 = new THREE.Group();
    st3.position.set(0, 0, -48);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.8 });
    const leftRoad = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 6.2), roadMat);
    leftRoad.position.set(-1.3, 0, -1.2);
    leftRoad.rotation.y = 0.38;
    const rightRoad = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 6.2), roadMat);
    rightRoad.position.set(1.3, 0, -1.2);
    rightRoad.rotation.y = -0.38;
    st3.add(leftRoad, rightRoad);

    // Blue & Red Schools
    const makeSchool = (col, roofCol, x) => {
      const sg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.2), new THREE.MeshStandardMaterial({ color: col }));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.8, 4), new THREE.MeshStandardMaterial({ color: roofCol }));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 1.0;
      sg.add(body, roof);
      sg.position.set(x, 0.6, -4.0);
      return sg;
    };
    st3.add(makeSchool(0x4ea8de, 0x2b59c3, -2.5));
    st3.add(makeSchool(0xfff1c9, 0xef476f, 2.5));

    this.sepBoy = new Character3D({ role: 'boy', shirtColor: 0x2b59c3, accentColor: 0xffd166 });
    this.sepGirl = new Character3D({ role: 'girl', shirtColor: 0xef476f, accentColor: 0xffd166 });
    this.sepBoy.group.position.set(-1.4, 0, -0.6);
    this.sepBoy.group.rotation.y = -2.6;
    this.sepGirl.group.position.set(1.4, 0, -0.6);
    this.sepGirl.group.rotation.y = 2.6;
    this.sepBoy.setState('walk');
    this.sepGirl.setState('walk');
    st3.add(this.sepBoy.group, this.sepGirl.group);

    // Giant 3D Drawing Pencil bridge
    this.bridgePencil = new THREE.Group();
    const pBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 2.4, 6),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 })
    );
    pBody.rotation.z = Math.PI / 2;
    const pTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.4, 12),
      new THREE.MeshStandardMaterial({ color: 0x22223b })
    );
    pTip.rotation.z = -Math.PI / 2;
    pTip.position.x = 1.4;
    const pEraser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.25, 12),
      new THREE.MeshStandardMaterial({ color: 0xef476f })
    );
    pEraser.rotation.z = Math.PI / 2;
    pEraser.position.x = -1.32;
    this.bridgePencil.add(pBody, pTip, pEraser);
    this.bridgePencil.position.set(0, 1.3, 1.6);
    st3.add(this.bridgePencil);
    this.scene.add(st3);

    // Station 4 (z = -64): Chapter 5 - Drawing Examination Hall
    const st4 = new THREE.Group();
    st4.position.set(0, 0, -64);
    const examFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.5, 0.3, 36),
      new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.75 })
    );
    examFloor.position.y = -0.15;
    st4.add(examFloor);

    // Long wooden bench & desk
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.15, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xc98a5b, roughness: 0.55 })
    );
    desk.position.set(0, 0.92, 0.85);
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.03, 0.75),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8 })
    );
    sheet.position.set(0, 1.01, 0.85);
    st4.add(desk, sheet);

    // Ticking 3D Clock
    const clockBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.3 })
    );
    clockBody.rotation.x = Math.PI / 2;
    clockBody.position.set(-2.1, 2.8, -1.6);
    this.clockHand3D = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.35, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xef476f })
    );
    this.clockHand3D.position.set(-2.1, 2.9, -1.52);
    st4.add(clockBody, this.clockHand3D);

    this.examBoy = new Character3D({ role: 'boy', shirtColor: 0x2b59c3, accentColor: 0xffd166 });
    this.examGirl = new Character3D({ role: 'girl', shirtColor: 0xef476f, accentColor: 0xffd166 });
    this.examBoy.group.position.set(-0.68, 0, 0.1);
    this.examBoy.setState('sit');
    this.examGirl.group.position.set(2.4, 0, 0.1);
    this.examGirl.setState('walk');
    st4.add(this.examBoy.group, this.examGirl.group);

    this.examButterfly = this.createButterfly3D(0xffd166);
    this.examButterfly.position.set(0, 1.45, 0.85);
    st4.add(this.examButterfly);
    this.butterflies.push(this.examButterfly);
    this.scene.add(st4);

    // Station 5 (z = -80): Chapter 6 - Six Years Empty Hall
    const st5 = new THREE.Group();
    st5.position.set(0, 0, -80);
    const emptyDesk = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.14, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.7 })
    );
    emptyDesk.position.set(-0.6, 0.85, 0);
    this.calendarCube = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.3, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.45 })
    );
    this.calendarCube.position.set(1.5, 1.35, 0.2);
    st5.add(emptyDesk, this.calendarCube);
    this.scene.add(st5);

    // Station 6 (z = -96): Chapter 7 - 3D Galaxy & "Hi.." Smartphone
    const st6 = new THREE.Group();
    st6.position.set(0, 0, -96);
    this.phone3D = new THREE.Group();
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 3.0, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1d2d50, metalness: 0.65, roughness: 0.25 })
    );
    const phoneScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 2.75),
      new THREE.MeshStandardMaterial({
        color: 0x2b59c3,
        emissive: 0x4ea8de,
        emissiveIntensity: 0.55
      })
    );
    phoneScreen.position.z = 0.1;
    this.phone3D.add(phoneBody, phoneScreen);
    this.phone3D.position.set(0, 1.5, 0.5);
    st6.add(this.phone3D);

    this.galaxyRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.04, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.6 })
    );
    this.galaxyRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.035, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0x4ea8de, emissive: 0x4ea8de, emissiveIntensity: 0.6 })
    );
    this.galaxyRing1.position.set(0, 1.5, -0.8);
    this.galaxyRing2.position.set(0, 1.5, -1.2);
    st6.add(this.galaxyRing1, this.galaxyRing2);
    this.scene.add(st6);

    // Station 7 (z = -112): Chapter 8 - Conversations & Glowing Golden Trust Star
    const st7 = new THREE.Group();
    st7.position.set(0, 0, -112);
    this.trustStar3D = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xffb703,
        emissiveIntensity: 0.85,
        metalness: 0.4,
        roughness: 0.2
      })
    );
    this.trustStar3D.position.set(0, 1.75, 0.4);
    st7.add(this.trustStar3D);

    // Floating colorful 3D chat orbs (Yellow, Blue, Red)
    this.chatOrbs = [];
    [
      [0xffd166, -1.8, 2.2, 0.2],
      [0x4ea8de, 1.8, 2.4, -0.2],
      [0xef476f, -1.4, 0.9, 0.8],
      [0x4ea8de, 1.5, 1.1, 0.9]
    ].forEach(([col, x, y, z], idx) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 18, 18),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, emissive: col, emissiveIntensity: 0.25 })
      );
      orb.position.set(x, y, z);
      orb.userData = { baseY: y, phase: idx * 1.4 };
      st7.add(orb);
      this.chatOrbs.push(orb);
    });
    this.scene.add(st7);

    // Station 8 (z = -128): Chapter 9 - 3D Birthday Cake, Balloons, Fireworks & Celebrating Kids
    const st8 = new THREE.Group();
    st8.position.set(0, 0, -128);
    this.cake3D = new THREE.Group();
    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.32, 0.65, 32),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.4 })
    );
    tier1.position.y = 0.35;
    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.96, 0.55, 32),
      new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.38 })
    );
    tier2.position.y = 0.95;
    const tier3 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.65, 0.48, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.32 })
    );
    tier3.position.y = 1.46;
    this.cake3D.add(tier1, tier2, tier3);

    // 5 Candles with flickering flames
    this.candleFlames = [];
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5;
      const cx = Math.cos(ang) * 0.36;
      const cz = Math.sin(ang) * 0.36;
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.35, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xef476f : 0xfff9ee })
      );
      candle.position.set(cx, 1.88, cz);
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffbe0b })
      );
      flame.scale.set(0.8, 1.5, 0.8);
      flame.position.set(cx, 2.12, cz);
      this.cake3D.add(candle, flame);
      this.candleFlames.push(flame);
    }

    this.cakeLight = new THREE.PointLight(0xffbe0b, 2.2, 8);
    this.cakeLight.position.set(0, 2.4, 0.5);
    this.cake3D.add(this.cakeLight);
    st8.add(this.cake3D);

    // 3D Balloons (Red, Yellow, Blue)
    this.balloons3D = [];
    [
      [0xef476f, -2.5, 2.3, -1],
      [0xffd166, -1.7, 3.0, -1.5],
      [0x4ea8de, 2.3, 2.5, -1],
      [0xe63946, 1.7, 3.2, -1.8]
    ].forEach(([col, x, y, z], idx) => {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 18, 18),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, metalness: 0.15 })
      );
      b.scale.set(0.92, 1.15, 0.92);
      b.position.set(x, y, z);
      b.userData = { baseY: y, phase: idx };
      st8.add(b);
      this.balloons3D.push(b);
    });

    this.finaleBoy = new Character3D({ role: 'boy', shirtColor: 0x2b59c3, accentColor: 0xffd166 });
    this.finaleGirl = new Character3D({ role: 'girl', shirtColor: 0xef476f, accentColor: 0xffd166 });
    this.finaleBoy.group.position.set(-1.95, 0, 0.6);
    this.finaleGirl.group.position.set(1.95, 0, 0.6);
    this.finaleBoy.setState('celebrate');
    this.finaleGirl.setState('celebrate');
    st8.add(this.finaleBoy.group, this.finaleGirl.group);

    this.scene.add(st8);
  }

  setScrollProgress(norm) {
    this.scrollProgress = Math.max(0, Math.min(1, norm));
  }

  setActiveChapter(idx) {
    this.activeChapter = idx;
  }

  setMemoryMode(mode) {
    this.memoryMode = mode;
    if (mode === 'letter') {
      this.memBoy.setState('letter');
      this.memGirl.setState('letter');
    } else if (mode === 'tiffin') {
      this.memBoy.setState('play');
      this.memGirl.setState('play');
    } else {
      this.memBoy.setState('pout');
      this.memGirl.setState('pout');
    }
  }

  triggerExamSit() {
    this.girlSeatedInExam = true;
    this.examGirl.setState('sit');
    this.examButterfly.userData.rising = true;
  }

  triggerReunionPulse() {
    this.reunionShockwave = 1.0;
  }

  toggleCandles() {
    this.candlesLit = !this.candlesLit;
    this.candleFlames.forEach((f) => {
      f.visible = this.candlesLit;
    });
    this.cakeLight.intensity = this.candlesLit ? 2.2 : 0.15;
    return this.candlesLit;
  }

  triggerCharacterCelebrate() {
    [this.kgBoy, this.kgGirl, this.memBoy, this.memGirl, this.finaleBoy, this.finaleGirl].forEach((c) => {
      c?.triggerHappyJump();
    });
  }

  launch3DFirework() {
    const colors = [0xffd166, 0x4ea8de, 0xef476f, 0xffffff];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const origin = new THREE.Vector3((Math.random() - 0.5) * 6, 3.2 + Math.random() * 2, -129);
    const count = this.isMobile ? 22 : 42;
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const geo = new THREE.SphereGeometry(0.06, 6, 6);

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2.5 + Math.random() * 3.2;
      m.userData = {
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        life: 1.4
      };
      this.scene.add(m);
      this.fireworkParticles.push(m);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 768;
      this.camera.fov = this.isMobile ? 56 : 45;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('pointermove', (e) => {
      this.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  animate() {
    if (!this.webglReady || !this.renderer) return;
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // Continuous 3D flight along Z from 0 to -128
    const targetZ = 5.4 - this.scrollProgress * 128;
    const floatX = Math.sin(elapsed * 0.45) * 0.35 + this.pointerX * 0.65;
    const floatY = 1.95 + Math.cos(elapsed * 0.35) * 0.12 - this.pointerY * 0.35;

    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, 0.08);
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, floatX, 0.06);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, floatY, 0.06);
    this.camera.lookAt(this.pointerX * 0.3, 1.35, this.camera.position.z - 6.5);

    // Smooth Sky/Fog color transition across chapters
    const floatIdx = this.scrollProgress * (this.chapterThemes.length - 1);
    const idxA = Math.floor(floatIdx);
    const idxB = Math.min(this.chapterThemes.length - 1, idxA + 1);
    const frac = floatIdx - idxA;
    const themeA = this.chapterThemes[idxA];
    const themeB = this.chapterThemes[idxB];
    this.scene.background.lerpColors(themeA.bg, themeB.bg, frac);
    this.scene.fog.color.copy(this.scene.background);
    this.scene.fog.density = THREE.MathUtils.lerp(themeA.fog, themeB.fog, frac);
    this.keyLight.intensity = THREE.MathUtils.lerp(themeA.light, themeB.light, frac);

    // Animate 3D Storybook cover gently opening
    if (this.bookFrontPivot) {
      const targetOpen = this.scrollProgress > 0.01 ? -2.4 : -0.45 + Math.sin(elapsed) * 0.08;
      this.bookFrontPivot.rotation.y = THREE.MathUtils.lerp(this.bookFrontPivot.rotation.y, targetOpen, 0.04);
      this.bookGroup.position.y = 1.35 + Math.sin(elapsed * 1.4) * 0.1;
    }

    // Flap 3D Butterflies
    this.butterflies.forEach((bf) => {
      const { lPivot, rPivot, phase } = bf.userData;
      const flap = Math.sin(elapsed * 10 + phase) * 0.75;
      lPivot.rotation.y = flap;
      rPivot.rotation.y = -flap;
      bf.position.y += Math.sin(elapsed * 2.2 + phase) * 0.0025;
      if (bf.userData.rising && bf.position.y < 3.1) {
        bf.position.y += dt * 0.55;
        bf.position.x += dt * 0.35;
      }
    });

    // Chapter 3 interactive memories animation
    if (this.memoryMode === 'tiffin') {
      this.tiffinLid3D.position.y = THREE.MathUtils.lerp(this.tiffinLid3D.position.y, 0.72, 0.08);
      this.tiffinLid3D.rotation.z = THREE.MathUtils.lerp(this.tiffinLid3D.rotation.z, -0.35, 0.08);
      this.floatingHeart3D.scale.setScalar(0.7);
    } else if (this.memoryMode === 'quarrel') {
      this.memBoy.group.rotation.y = THREE.MathUtils.lerp(this.memBoy.group.rotation.y, -2.5, 0.06);
      this.memGirl.group.rotation.y = THREE.MathUtils.lerp(this.memGirl.group.rotation.y, 2.5, 0.06);
      this.tiffinLid3D.position.y = THREE.MathUtils.lerp(this.tiffinLid3D.position.y, 0.3, 0.08);
    } else {
      this.memBoy.group.rotation.y = THREE.MathUtils.lerp(this.memBoy.group.rotation.y, 0.55, 0.06);
      this.memGirl.group.rotation.y = THREE.MathUtils.lerp(this.memGirl.group.rotation.y, -0.55, 0.06);
      this.floatingHeart3D.position.y = 2.05 + Math.sin(elapsed * 3) * 0.14;
      this.floatingHeart3D.rotation.y += dt * 1.4;
      this.tiffinLid3D.position.y = THREE.MathUtils.lerp(this.tiffinLid3D.position.y, 0.3, 0.08);
    }

    // Chapter 4 pencil glide
    if (this.bridgePencil) {
      this.bridgePencil.rotation.y = Math.sin(elapsed * 0.9) * 0.25;
      this.bridgePencil.position.y = 1.3 + Math.sin(elapsed * 1.6) * 0.12;
    }

    // Chapter 5 Exam Girl walks to empty seat when triggered or scrolled near Chapter 5
    if (this.activeChapter >= 4 || this.girlSeatedInExam) {
      this.examGirl.group.position.x = THREE.MathUtils.lerp(this.examGirl.group.position.x, 0.68, 0.035);
      if (Math.abs(this.examGirl.group.position.x - 0.68) < 0.15) {
        this.examGirl.setState('sit');
        this.examButterfly.userData.rising = true;
      }
    }
    if (this.clockHand3D) {
      this.clockHand3D.rotation.z = -elapsed * 0.8;
    }

    // Chapter 6 Calendar rotation
    if (this.calendarCube) {
      this.calendarCube.rotation.y = elapsed * 0.45;
    }

    // Chapter 7 Phone & Galaxy rings
    if (this.phone3D) {
      this.phone3D.rotation.y = Math.sin(elapsed * 0.9) * 0.22;
      this.galaxyRing1.rotation.z += dt * 0.35;
      this.galaxyRing1.rotation.x = 0.45;
      this.galaxyRing2.rotation.z -= dt * 0.25;
      this.galaxyRing2.rotation.y = 0.35;
      if (this.reunionShockwave > 0) {
        this.reunionShockwave = Math.max(0, this.reunionShockwave - dt * 0.9);
        const s = 1 + (1 - this.reunionShockwave) * 0.6;
        this.galaxyRing1.scale.setScalar(s);
      }
    }

    // Chapter 8 Trust Star & Chat Orbs
    if (this.trustStar3D) {
      this.trustStar3D.rotation.y += dt * 0.9;
      this.trustStar3D.position.y = 1.75 + Math.sin(elapsed * 1.8) * 0.14;
    }
    this.chatOrbs.forEach((orb) => {
      orb.position.y = orb.userData.baseY + Math.sin(elapsed * 2 + orb.userData.phase) * 0.18;
    });

    // Chapter 9 Cake, Flames & Balloons
    if (this.cake3D) {
      this.cake3D.rotation.y += dt * 0.22;
    }
    if (this.candlesLit) {
      this.candleFlames.forEach((f, idx) => {
        f.scale.y = 1.35 + Math.sin(elapsed * 14 + idx) * 0.25;
      });
    }
    this.balloons3D.forEach((b) => {
      b.position.y = b.userData.baseY + Math.sin(elapsed * 1.5 + b.userData.phase) * 0.25;
    });

    // Update 3D firework particles
    for (let i = this.fireworkParticles.length - 1; i >= 0; i--) {
      const p = this.fireworkParticles[i];
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.userData.vy -= 2.4 * dt;
      p.userData.life -= dt;
      p.scale.setScalar(Math.max(0.01, p.userData.life));
      if (p.userData.life <= 0) {
        this.scene.remove(p);
        this.fireworkParticles.splice(i, 1);
      }
    }

    // Update all 3D Characters
    [
      this.kgBoy,
      this.kgGirl,
      this.memBoy,
      this.memGirl,
      this.sepBoy,
      this.sepGirl,
      this.examBoy,
      this.examGirl,
      this.finaleBoy,
      this.finaleGirl
    ].forEach((char) => char?.update(elapsed, dt));

    this.renderer.render(this.scene, this.camera);
  }
}
