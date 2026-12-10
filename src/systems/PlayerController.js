import * as THREE from 'three';
import { WORLD_BOUNDS, getWorldHeight } from '../scenes/WorldTerrain';

/**
 * Builds an articulated, naturally proportioned stylized-realistic human character.
 */
export function createCuteCharacterMesh() {
  const root = new THREE.Group();

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 22),
    new THREE.MeshBasicMaterial({ color: 0x172747, transparent: true, opacity: 0.25, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  // Materials
  const skinMat = new THREE.MeshStandardMaterial({ color: '#F6D3C1', roughness: 0.58 });
  const coatMat = new THREE.MeshStandardMaterial({ color: '#ECAFC3', roughness: 0.62 });
  const dressMat = new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.68 });
  const jeansMat = new THREE.MeshStandardMaterial({ color: '#5D6E8C', roughness: 0.78 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#6E4F46', roughness: 0.7 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#C9B9E8', roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2F212B', roughness: 0.65 });

  // =========================================================
  // LEGS (Hip -> Thigh -> Knee -> Shin -> Boot)
  // =========================================================
  function buildLeg(sideX) {
    const hip = new THREE.Group();
    hip.position.set(sideX, 0.84, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10), jeansMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.37, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.28, 6, 10), jeansMat);
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    // Boot with rounded toe
    const bootUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.12, 10), bootMat);
    bootUpper.position.set(0, -0.36, 0);
    const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.1, 6, 10), bootMat);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.position.set(0, -0.41, 0.045);
    knee.add(bootUpper, bootFoot);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-0.105);
  const rightLeg = buildLeg(0.105);
  rig.add(leftLeg.hip, rightLeg.hip);

  // =========================================================
  // TORSO, PLEATED COAT SKIRT & SCARF
  // =========================================================
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.84, 0);
  rig.add(torsoGroup);

  // Contoured human torso + waist using LatheGeometry
  const torsoPoints = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.14, 0.14),
    new THREE.Vector2(0.135, 0.26),
    new THREE.Vector2(0.175, 0.42),
    new THREE.Vector2(0.15, 0.52),
    new THREE.Vector2(0.075, 0.56),
  ];
  const torsoGeom = new THREE.LatheGeometry(torsoPoints, 18);
  torsoGeom.scale(1.08, 1, 0.78); // natural human shoulder-to-depth ratio
  const torsoMesh = new THREE.Mesh(torsoGeom, coatMat);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Soft pleated cream tunic skirt hem
  const skirtPoints = [
    new THREE.Vector2(0.27, -0.22),
    new THREE.Vector2(0.22, -0.06),
    new THREE.Vector2(0.16, 0.05),
  ];
  const skirtGeom = new THREE.LatheGeometry(skirtPoints, 20);
  skirtGeom.scale(1.04, 1, 0.86);
  const skirtMesh = new THREE.Mesh(skirtGeom, dressMat);
  skirtMesh.castShadow = true;
  torsoGroup.add(skirtMesh);

  // Belt sash
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.045, 16),
    scarfMat
  );
  belt.scale.set(1.06, 1, 0.82);
  belt.position.y = 0.14;
  torsoGroup.add(belt);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), skinMat);
  neck.position.y = 0.57;
  torsoGroup.add(neck);

  // Cozy Scarf Collar & Flowing Back Tails
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.042, 10, 20), scarfMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 0.54;
  torsoGroup.add(scarfCollar);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.03), scarfMat);
  scarfTail.position.set(-0.04, 0.36, -0.15);
  scarfTail.rotation.x = 0.22;
  torsoGroup.add(scarfTail);

  // =========================================================
  // ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  // =========================================================
  function buildArm(sideX) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideX, 0.47, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 6, 8), coatMat);
    upperArm.position.y = -0.11;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.23, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 6, 8), coatMat);
    forearm.position.y = -0.1;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), skinMat);
    hand.position.y = -0.21;
    elbow.add(hand);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(-0.225);
  const rightArm = buildArm(0.225);
  torsoGroup.add(leftArm.shoulder, rightArm.shoulder);

  // =========================================================
  // HEAD, EXPRESSIVE FACE & LAYERED WAVY HAIR
  // =========================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0);
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), skinMat);
  headMesh.scale.set(0.94, 1.07, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Subtle Nose & Warm Facial Features (+Z is forward)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), skinMat);
  nose.position.set(0, -0.015, 0.152);
  headGroup.add(nose);

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#261C24' });
  const blushMat = new THREE.MeshBasicMaterial({ color: '#F29BB2', transparent: true, opacity: 0.45 });

  [-0.056, 0.056].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeWhiteMat);
    eye.scale.set(1.0, 1.15, 0.5);
    eye.position.set(ex, 0.015, 0.136);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), pupilMat);
    pupil.scale.set(1.0, 1.1, 0.6);
    pupil.position.set(ex, 0.014, 0.145);

    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12), blushMat);
    cheek.position.set(ex * 1.4, -0.032, 0.138);
    cheek.rotation.y = ex > 0 ? 0.35 : -0.35;

    headGroup.add(eye, pupil, cheek);
  });

  // Layered Wavy Hair (Crown + Flowing Back Hair + Side Framing Locks + Pastel Hair Clip)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCrown.scale.set(0.98, 1.06, 1.0);
  hairCrown.position.set(0, 0.02, -0.01);
  hairCrown.rotation.x = -0.22;
  headGroup.add(hairCrown);

  // Flowing back hair locks falling gracefully past shoulders
  const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.28, 8, 14), hairMat);
  backHair.scale.set(1.08, 1.0, 0.58);
  backHair.position.set(0, -0.14, -0.09);
  backHair.rotation.x = 0.14;
  backHair.castShadow = true;
  headGroup.add(backHair);

  // Side framing wavy strands
  [-0.125, 0.125].forEach((hx) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.2, 6, 8), hairMat);
    lock.position.set(hx, -0.07, 0.03);
    lock.rotation.z = hx > 0 ? -0.12 : 0.12;
    headGroup.add(lock);
  });

  // Cute floral hair clip
  const hairClip = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', emissive: '#ECAFC3', emissiveIntensity: 0.15 })
  );
  hairClip.position.set(0.11, 0.085, 0.095);
  headGroup.add(hairClip);

  root.userData = {
    rig,
    torsoGroup,
    headGroup,
    scarfTail,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
  };
  return root;
}

export class PlayerController {
  constructor(mesh, initialPos = { x: 0, z: 12.5, yaw: Math.PI }) {
    this.mesh = mesh;
    this.velocity = new THREE.Vector2(0, 0);
    this.walkSpeed = 5.4;
    this.runSpeed = 8.4;
    this.playerRadius = 0.45;
    this.mesh.position.set(initialPos.x, getWorldHeight(initialPos.x, initialPos.z), initialPos.z);
    this.mesh.rotation.y = initialPos.yaw ?? Math.PI;
  }

  update(dt, elapsed, input, cameraYaw, colliders, secretGateOpen) {
    let moveForward = (input.forward || 0) - (input.backward || 0);
    let moveRight = (input.right || 0) - (input.left || 0);

    moveRight += input.joyX || 0;
    moveForward -= input.joyY || 0;

    const mag = Math.hypot(moveForward, moveRight);
    if (mag > 1) {
      moveForward /= mag;
      moveRight /= mag;
    }

    const isRunning = !!input.run && mag > 0.1;
    const maxSpeed = isRunning ? this.runSpeed : this.walkSpeed;

    const fX = -Math.sin(cameraYaw);
    const fZ = -Math.cos(cameraYaw);
    const rX = Math.cos(cameraYaw);
    const rZ = -Math.sin(cameraYaw);

    const targetVx = (fX * moveForward + rX * moveRight) * maxSpeed;
    const targetVz = (fZ * moveForward + rZ * moveRight) * maxSpeed;

    const accel = mag > 0.05 ? 10.5 : 9.0;
    this.velocity.x += (targetVx - this.velocity.x) * Math.min(1, accel * dt);
    this.velocity.y += (targetVz - this.velocity.y) * Math.min(1, accel * dt);

    let nextX = this.mesh.position.x + this.velocity.x * dt;
    let nextZ = this.mesh.position.z + this.velocity.y * dt;

    nextX = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, nextX));
    nextZ = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, nextZ));

    if (!secretGateOpen && nextZ > 18.8 && Math.abs(nextX) < 16) {
      nextZ = 18.8;
    }

    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (col.secretOnly && secretGateOpen) continue;
      const dx = nextX - col.x;
      const dz = nextZ - col.z;
      const dist = Math.hypot(dx, dz);
      const minDist = col.r + this.playerRadius;
      if (dist < minDist && dist > 0.0001) {
        const push = minDist - dist;
        nextX += (dx / dist) * push;
        nextZ += (dz / dist) * push;
      }
    }

    if (nextX < -20.5 && nextX > -30.5 && Math.hypot(nextX + 25.5, nextZ - 4) < 5.6) {
      if (nextZ < 2.85) nextZ = 2.85;
      if (nextZ > 5.15) nextZ = 5.15;
    }

    this.mesh.position.set(nextX, getWorldHeight(nextX, nextZ), nextZ);

    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    const { rig, torsoGroup, headGroup, scarfTail, leftLeg, rightLeg, leftArm, rightArm } =
      this.mesh.userData;

    if (speed > 0.25) {
      const desiredAngle = Math.atan2(this.velocity.x, this.velocity.y);
      let diff = desiredAngle - this.mesh.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.mesh.rotation.y += diff * Math.min(1, 11 * dt);

      const strideFreq = isRunning ? 13.5 : 9.2;
      const phase = elapsed * strideFreq;
      const swing = Math.sin(phase) * (isRunning ? 0.68 : 0.44);

      leftLeg.hip.rotation.x = swing;
      rightLeg.hip.rotation.x = -swing;
      leftLeg.knee.rotation.x = Math.max(0, -Math.cos(phase) * (isRunning ? 0.72 : 0.42));
      rightLeg.knee.rotation.x = Math.max(0, Math.cos(phase) * (isRunning ? 0.72 : 0.42));

      leftArm.shoulder.rotation.x = -swing * 0.75;
      rightArm.shoulder.rotation.x = swing * 0.75;
      leftArm.elbow.rotation.x = -0.35;
      rightArm.elbow.rotation.x = -0.35;

      rig.position.y = Math.abs(Math.sin(phase)) * (isRunning ? 0.075 : 0.042);
      torsoGroup.rotation.x = isRunning ? 0.14 : 0.05;
      scarfTail.rotation.x = 0.45 + Math.sin(phase * 1.2) * 0.18;
      headGroup.rotation.y = Math.sin(phase * 0.5) * 0.04;
    } else {
      // Smooth return to natural relaxed human idle pose
      const damp = Math.min(1, 8 * dt);
      leftLeg.hip.rotation.x *= 1 - damp;
      rightLeg.hip.rotation.x *= 1 - damp;
      leftLeg.knee.rotation.x *= 1 - damp;
      rightLeg.knee.rotation.x *= 1 - damp;
      leftArm.shoulder.rotation.x *= 1 - damp;
      rightArm.shoulder.rotation.x *= 1 - damp;
      leftArm.elbow.rotation.x += (-0.12 - leftArm.elbow.rotation.x) * damp;
      rightArm.elbow.rotation.x += (-0.12 - rightArm.elbow.rotation.x) * damp;
      torsoGroup.rotation.x *= 1 - damp;
      rig.position.y = Math.sin(elapsed * 2.0) * 0.012;
      scarfTail.rotation.x = 0.22 + Math.sin(elapsed * 2.4) * 0.05;
      headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.06;
    }
  }
}
