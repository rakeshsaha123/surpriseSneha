import * as THREE from 'three';

/**
 * Builds an articulated, Pixar-inspired 3D cartoon character (boy or girl)
 * using smooth Three.js primitives with joint pivots for realistic 3D animation.
 */
export class Character3D {
  constructor({ role = 'girl', shirtColor, accentColor, hairColor = 0x2c2233 } = {}) {
    this.role = role;
    this.isGirl = role === 'girl';
    this.group = new THREE.Group();
    this.state = 'idle'; // 'idle' | 'walk' | 'wave' | 'play' | 'letter' | 'pout' | 'laugh' | 'sit' | 'celebrate'
    this.jumpTimer = 0;
    this.blinkTimer = Math.random() * 3;
    this.phase = Math.random() * Math.PI * 2;

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xfad2bc,
      roughness: 0.55,
      metalness: 0.04
    });

    const clothMat = new THREE.MeshStandardMaterial({
      color: shirtColor ?? (this.isGirl ? 0xef476f : 0x2b59c3),
      roughness: 0.5,
      metalness: 0.08
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: accentColor ?? (this.isGirl ? 0xffd166 : 0xffd166),
      roughness: 0.42,
      metalness: 0.12
    });

    const pantsMat = new THREE.MeshStandardMaterial({
      color: this.isGirl ? 0x264653 : 0x1d3557,
      roughness: 0.6
    });

    const hairMat = new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.65,
      metalness: 0.05
    });

    const shoeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2f2f,
      roughness: 0.45
    });

    // Root body pivot for bounce/sit
    this.bodyPivot = new THREE.Group();
    this.group.add(this.bodyPivot);

    // Torso
    this.torso = new THREE.Group();
    this.torso.position.y = 0.85;
    this.bodyPivot.add(this.torso);

    if (this.isGirl) {
      const dress = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.72, 24), clothMat);
      dress.position.y = -0.04;
      dress.castShadow = true;
      this.torso.add(dress);

      const upperBodice = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.34, 20), clothMat);
      upperBodice.position.y = 0.18;
      upperBodice.castShadow = true;
      this.torso.add(upperBodice);
    } else {
      const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.58, 20), clothMat);
      shirt.position.y = 0.04;
      shirt.castShadow = true;
      this.torso.add(shirt);
    }

    // Collar / Tie / Ribbon accent
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 10, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.33;
    this.torso.add(collar);

    // Head Group
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 0.64;
    this.torso.add(this.headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 24), skinMat);
    head.castShadow = true;
    this.headGroup.add(head);

    // Hair Cap
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.335, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.rotation.x = -0.2;
    hairCap.position.y = 0.03;
    this.headGroup.add(hairCap);

    // Back hair / Ponytails for girl or bangs for boy
    if (this.isGirl) {
      [-1, 1].forEach((side) => {
        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), hairMat);
        tail.scale.set(0.9, 1.35, 0.9);
        tail.position.set(side * 0.34, 0.04, -0.08);
        this.headGroup.add(tail);

        const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.025, 8, 16), trimMat);
        bow.position.set(side * 0.3, 0.17, -0.05);
        this.headGroup.add(bow);
      });
    } else {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), hairMat);
      tuft.scale.set(1.3, 0.65, 1.0);
      tuft.position.set(0.03, 0.28, 0.14);
      this.headGroup.add(tuft);
    }

    // Expressive 3D Eyes + Catchlights
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1b1524, roughness: 0.15 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf47a93, roughness: 0.6 });

    this.eyes = [];
    [-1, 1].forEach((side) => {
      const eyePivot = new THREE.Group();
      eyePivot.position.set(side * 0.11, 0.02, 0.28);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), eyeWhiteMat);
      sclera.scale.set(0.95, 1.15, 0.5);
      eyePivot.add(sclera);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 12), pupilMat);
      pupil.position.z = 0.022;
      eyePivot.add(pupil);

      const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeWhiteMat);
      gleam.position.set(0.012, 0.014, 0.045);
      eyePivot.add(gleam);

      this.headGroup.add(eyePivot);
      this.eyes.push(eyePivot);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), cheekMat);
      cheek.scale.set(1.1, 0.7, 0.45);
      cheek.position.set(side * 0.18, -0.06, 0.25);
      this.headGroup.add(cheek);
    });

    // Smile Arc
    const smileMat = new THREE.MeshStandardMaterial({ color: 0x5c2b29, roughness: 0.4 });
    this.smile = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 8, 16, Math.PI), smileMat);
    this.smile.rotation.z = Math.PI;
    this.smile.position.set(0, -0.09, 0.295);
    this.headGroup.add(this.smile);

    // Arms (Pivoted at shoulders)
    this.leftArm = this.createLimb(0.068, 0.42, clothMat, skinMat, true);
    this.leftArm.position.set(-0.29, 0.28, 0);
    this.torso.add(this.leftArm);

    this.rightArm = this.createLimb(0.068, 0.42, clothMat, skinMat, true);
    this.rightArm.position.set(0.29, 0.28, 0);
    this.torso.add(this.rightArm);

    // Optional held prop (letter / pencil) attached to right hand
    this.heldLetter = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.15, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.4 })
    );
    this.heldLetter.position.set(0, -0.45, 0.1);
    this.heldLetter.visible = false;
    this.rightArm.add(this.heldLetter);

    // Legs (Pivoted at hips)
    this.leftLeg = this.createLimb(0.082, 0.46, pantsMat, shoeMat, false);
    this.leftLeg.position.set(-0.12, 0.56, 0);
    this.bodyPivot.add(this.leftLeg);

    this.rightLeg = this.createLimb(0.082, 0.46, pantsMat, shoeMat, false);
    this.rightLeg.position.set(0.12, 0.56, 0);
    this.bodyPivot.add(this.rightLeg);
  }

  createLimb(radius, length, upperMat, tipMat, isArm) {
    const pivot = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length * 0.68, 8, 14), upperMat);
    shaft.position.y = -length * 0.45;
    shaft.castShadow = true;
    pivot.add(shaft);

    const tip = new THREE.Mesh(
      isArm ? new THREE.SphereGeometry(radius * 1.12, 12, 12) : new THREE.BoxGeometry(radius * 2.1, radius * 1.3, radius * 2.8),
      tipMat
    );
    tip.position.set(0, -length * 0.92, isArm ? 0 : 0.04);
    tip.castShadow = true;
    pivot.add(tip);

    return pivot;
  }

  setState(newState) {
    this.state = newState;
    this.heldLetter.visible = newState === 'letter';
  }

  triggerHappyJump() {
    this.jumpTimer = 0.75;
  }

  update(elapsed, dt) {
    const t = elapsed + this.phase;

    // Blinking eyes
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.6 + Math.random() * 2.5;
    }
    const isBlinking = this.blinkTimer < 0.12;
    this.eyes.forEach((e) => {
      e.scale.y = THREE.MathUtils.lerp(e.scale.y, isBlinking ? 0.1 : 1, 0.45);
    });

    // Jump impulse
    let extraY = 0;
    if (this.jumpTimer > 0) {
      this.jumpTimer = Math.max(0, this.jumpTimer - dt);
      extraY = Math.sin((this.jumpTimer / 0.75) * Math.PI) * 0.48;
    }

    // Smooth joint targets by state
    let bodyY = extraY;
    let torsoRotX = 0;
    let torsoRotZ = 0;
    let headRotY = Math.sin(t * 1.1) * 0.08;
    let headRotZ = Math.sin(t * 1.4) * 0.04;
    let lArmX = 0.08;
    let rArmX = -0.08;
    let lArmZ = 0.18;
    let rArmZ = -0.18;
    let lLegX = 0;
    let rLegX = 0;
    let smileFlip = Math.PI;

    switch (this.state) {
      case 'walk': {
        const swing = Math.sin(t * 6.5);
        bodyY += Math.abs(swing) * 0.07;
        lLegX = swing * 0.65;
        rLegX = -swing * 0.65;
        lArmX = -swing * 0.55;
        rArmX = swing * 0.55;
        torsoRotZ = Math.cos(t * 6.5) * 0.04;
        break;
      }
      case 'wave': {
        bodyY += Math.abs(Math.sin(t * 3.5)) * 0.08;
        rArmZ = -2.45 + Math.sin(t * 9) * 0.35;
        rArmX = -0.35;
        lArmZ = 0.28;
        headRotZ = 0.1;
        break;
      }
      case 'play': {
        bodyY += Math.abs(Math.sin(t * 4.5)) * 0.16;
        lArmZ = 0.8 + Math.sin(t * 5) * 0.45;
        rArmZ = -0.8 - Math.sin(t * 5) * 0.45;
        lLegX = Math.sin(t * 4.5) * 0.25;
        rLegX = -Math.sin(t * 4.5) * 0.25;
        break;
      }
      case 'letter': {
        bodyY += Math.sin(t * 2.5) * 0.04;
        rArmX = -0.95;
        rArmZ = -0.25 + Math.sin(t * 3) * 0.1;
        torsoRotX = 0.12;
        break;
      }
      case 'pout': {
        lArmX = -0.75;
        rArmX = -0.75;
        lArmZ = -0.35;
        rArmZ = 0.35;
        headRotY = Math.sin(t * 4) * 0.22;
        smileFlip = 0; // cute pout
        break;
      }
      case 'laugh': {
        bodyY += Math.abs(Math.sin(t * 7)) * 0.18;
        headRotZ = Math.sin(t * 7) * 0.14;
        lArmZ = 0.95;
        rArmZ = -0.95;
        break;
      }
      case 'sit': {
        bodyY = -0.34 + extraY;
        lLegX = -Math.PI * 0.46;
        rLegX = -Math.PI * 0.46;
        torsoRotX = 0.1;
        rArmX = -0.78 + Math.sin(t * 6) * 0.08;
        lArmX = -0.45;
        break;
      }
      case 'celebrate': {
        bodyY += Math.abs(Math.sin(t * 5.2)) * 0.22;
        lArmZ = 2.4 + Math.sin(t * 6) * 0.2;
        rArmZ = -2.4 - Math.sin(t * 6) * 0.2;
        break;
      }
      default: {
        bodyY += Math.sin(t * 2) * 0.03;
        lArmZ = 0.16 + Math.sin(t * 2) * 0.04;
        rArmZ = -0.16 - Math.sin(t * 2) * 0.04;
      }
    }

    const lerpAmt = Math.min(1, dt * 9);
    this.bodyPivot.position.y = THREE.MathUtils.lerp(this.bodyPivot.position.y, bodyY, lerpAmt);
    this.torso.rotation.x = THREE.MathUtils.lerp(this.torso.rotation.x, torsoRotX, lerpAmt);
    this.torso.rotation.z = THREE.MathUtils.lerp(this.torso.rotation.z, torsoRotZ, lerpAmt);
    this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, headRotY, lerpAmt);
    this.headGroup.rotation.z = THREE.MathUtils.lerp(this.headGroup.rotation.z, headRotZ, lerpAmt);
    this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, lArmX, lerpAmt);
    this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, rArmX, lerpAmt);
    this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, lArmZ, lerpAmt);
    this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, rArmZ, lerpAmt);
    this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, lLegX, lerpAmt);
    this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, rLegX, lerpAmt);
    this.smile.rotation.z = THREE.MathUtils.lerp(this.smile.rotation.z, smileFlip, lerpAmt);
  }
}
