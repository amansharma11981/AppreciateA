import * as THREE from 'three';
import { getWorldHeight } from '../scenes/WorldTerrain';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0;
    this.pitch = 0.34;
    this.distance = 6.2;
    this.minDist = 3.6;
    this.maxDist = 11.5;
    this.isCinematic = false;
    this.menuOrbitAngle = 0;

    this.smoothPos = new THREE.Vector3(0, 4.5, 19);
    this.smoothTarget = new THREE.Vector3(0, 1.2, 12.5);
  }

  rotate(dx, dy) {
    if (this.isCinematic) return;
    this.yaw -= dx * 0.0055;
    this.pitch = Math.max(0.14, Math.min(0.88, this.pitch + dy * 0.0045));
  }

  zoom(deltaY) {
    if (this.isCinematic) return;
    this.distance = Math.max(this.minDist, Math.min(this.maxDist, this.distance + deltaY * 0.004));
  }

  reset(playerPos) {
    this.yaw = 0;
    this.pitch = 0.34;
    this.distance = 6.2;
    if (playerPos) {
      this.smoothPos.set(playerPos.x, playerPos.y + 3.4, playerPos.z + 6.2);
      this.smoothTarget.set(playerPos.x, playerPos.y + 1.1, playerPos.z);
    }
  }

  updateMenuOrbit(dt, centerPos) {
    if (this.isCinematic) return;
    this.menuOrbitAngle += dt * 0.16;
    const rad = 8.4;
    const cx = centerPos.x + Math.sin(this.menuOrbitAngle) * rad;
    const cz = centerPos.z + Math.cos(this.menuOrbitAngle) * rad;
    const cy = Math.max(getWorldHeight(cx, cz) + 2.6, centerPos.y + 3.2);
    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(centerPos.x, centerPos.y + 1.15, centerPos.z);
  }

  updateFollow(dt, playerPos, colliders = []) {
    if (this.isCinematic) return;

    let dist = this.distance;
    const dirX = Math.sin(this.yaw) * Math.cos(this.pitch);
    const dirY = Math.sin(this.pitch);
    const dirZ = Math.cos(this.yaw) * Math.cos(this.pitch);

    // Simple camera collision avoidance against large tree/building colliders
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.r < 0.8) continue;
      const testX = playerPos.x + dirX * dist;
      const testZ = playerPos.z + dirZ * dist;
      if (Math.hypot(testX - c.x, testZ - c.z) < c.r + 0.5) {
        dist = Math.max(this.minDist, dist * 0.72);
      }
    }

    let desiredX = playerPos.x + dirX * dist;
    let desiredZ = playerPos.z + dirZ * dist;
    const minGroundY = getWorldHeight(desiredX, desiredZ) + 0.85;
    const desiredY = Math.max(minGroundY, playerPos.y + 1.35 + dirY * dist);

    this.smoothPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, 8.5 * dt));
    this.smoothTarget.lerp(
      new THREE.Vector3(playerPos.x, playerPos.y + 1.1, playerPos.z),
      Math.min(1, 11 * dt)
    );

    this.camera.position.copy(this.smoothPos);
    this.camera.lookAt(this.smoothTarget);
  }
}
