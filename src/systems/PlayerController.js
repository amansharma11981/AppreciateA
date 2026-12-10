import * as THREE from 'three';
import { WORLD_BOUNDS, getWorldHeight } from '../scenes/WorldTerrain';

export function createCuteCharacterMesh() {
  const root = new THREE.Group();

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0x172747, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  const dressMat = new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.7 });
  const coatMat = new THREE.MeshStandardMaterial({ color: '#ECAFC3', roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#C9B9E8', roughness: 0.58 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#F8DACB', roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#3C2B39', roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#675060', roughness: 0.75 });

  // Flowing skirt
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 16), dressMat);
  skirt.position.y = 0.52;
  skirt.castShadow = true;
  rig.add(skirt);

  // Cozy cardigan torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.42, 14), coatMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  rig.add(torso);

  // Scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.055, 8, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.15;
  rig.add(scarf);

  // Little swinging arms
  const armGeom = new THREE.CapsuleGeometry(0.048, 0.22, 4, 8);
  const armL = new THREE.Mesh(armGeom, coatMat);
  armL.position.set(-0.24, 0.9, 0);
  const armR = new THREE.Mesh(armGeom, coatMat);
  armR.position.set(0.24, 0.9, 0);
  rig.add(armL, armR);

  // Head & Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 16), skinMat);
  head.position.y = 1.36;
  head.castShadow = true;
  rig.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat
  );
  hair.position.set(0, 1.39, -0.02);
  hair.rotation.x = -0.25;
  rig.add(hair);

  // Side ponytail / ribbon
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), hairMat);
  hairBun.position.set(0, 1.44, -0.19);
  const ribbon = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', roughness: 0.4 })
  );
  ribbon.position.set(0.12, 1.5, -0.11);
  rig.add(hairBun, ribbon);

  // Feet
  const footGeom = new THREE.SphereGeometry(0.068, 10, 10);
  const footL = new THREE.Mesh(footGeom, shoeMat);
  const footR = new THREE.Mesh(footGeom, shoeMat);
  footL.position.set(-0.095, 0.09, 0);
  footR.position.set(0.095, 0.09, 0);
  rig.add(footL, footR);

  root.userData = { rig, armL, armR, footL, footR };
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

    // Camera-relative horizontal directions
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

    // World bounds
    nextX = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, nextX));
    nextZ = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, nextZ));

    // Secret Garden gate barrier until Mission 04 is completed
    if (!secretGateOpen && nextZ > 18.8 && Math.abs(nextX) < 16) {
      nextZ = 18.8;
    }

    // Circle obstacle collision resolution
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

    // Prevent falling off the Moonlight Lake wooden bridge sides into deep water
    if (nextX < -20.5 && nextX > -30.5 && Math.hypot(nextX + 25.5, nextZ - 4) < 5.6) {
      if (nextZ < 2.85) nextZ = 2.85;
      if (nextZ > 5.15) nextZ = 5.15;
    }

    this.mesh.position.set(nextX, getWorldHeight(nextX, nextZ), nextZ);

    // Character facing & limb animation
    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    const { rig, armL, armR, footL, footR } = this.mesh.userData;

    if (speed > 0.25) {
      const desiredAngle = Math.atan2(this.velocity.x, this.velocity.y);
      let diff = desiredAngle - this.mesh.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.mesh.rotation.y += diff * Math.min(1, 11 * dt);

      const strideFreq = isRunning ? 14 : 9.5;
      const swing = Math.sin(elapsed * strideFreq) * (isRunning ? 0.14 : 0.09);
      footL.position.z = swing;
      footR.position.z = -swing;
      armL.rotation.x = -swing * 2.6;
      armR.rotation.x = swing * 2.6;
      rig.position.y = Math.abs(Math.sin(elapsed * strideFreq)) * (isRunning ? 0.075 : 0.045);
    } else {
      // Gentle idle breathing
      footL.position.z *= 0.85;
      footR.position.z *= 0.85;
      armL.rotation.x *= 0.85;
      armR.rotation.x *= 0.85;
      rig.position.y = Math.sin(elapsed * 2.1) * 0.015;
    }
  }
}
