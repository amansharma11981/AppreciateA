import * as THREE from 'three';
import { getWorldHeight } from './WorldTerrain';
import { createSoftGlowTexture } from '../utils/threeHelpers';
import { createBench, createCherryTree } from './FlowerMeadow';

function createGlowingStarCollectible() {
  const group = new THREE.Group();
  const starCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({
      color: '#FFE6A8',
      emissive: '#FFB99E',
      emissiveIntensity: 0.9,
      roughness: 0.25,
    })
  );
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255, 224, 170, 0.95)', 'rgba(255, 185, 158, 0)'),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  halo.scale.set(1.4, 1.4, 1);
  group.add(starCore, halo);
  group.userData = { starCore };
  return group;
}

export function buildSunsetHill(scene, quality, colliders) {
  // Elevated Panoramic Viewpoint Terrace at (0, -25.5)
  const vy = getWorldHeight(0, -25.5);
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, vy, -25.5);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#C69D78', roughness: 0.82 });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.28, 24), woodMat);
  deck.position.y = 0.12;
  deck.receiveShadow = quality !== 'low';
  deckGroup.add(deck);

  // Pergola Arch framing the Sunset Horizon
  [-2.6, 2.6].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.9, 8), woodMat);
    post.position.set(px, 1.5, -2.0);
    deckGroup.add(post);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 0.26), woodMat);
  beam.position.set(0, 2.95, -2.0);
  deckGroup.add(beam);

  // Glowing Viewpoint Orb / Lantern
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 14),
    new THREE.MeshStandardMaterial({ color: '#FFE0B5', emissive: '#FFB99E', emissiveIntensity: 0.95 })
  );
  lantern.position.set(0, 1.15, -2.3);
  deckGroup.add(lantern);

  scene.add(deckGroup);
  colliders.push({ x: -2.6, z: -27.5, r: 0.35 }, { x: 2.6, z: -27.5, r: 0.35 });

  // Resting Bench overlooking the valley
  const bench = createBench();
  bench.position.set(2.2, vy + 0.22, -24.2);
  bench.rotation.y = -0.4;
  scene.add(bench);
  colliders.push({ x: 2.2, z: -24.2, r: 0.95 });

  // Scenic Trees framing Sunset Hill
  [
    [-7.5, -21.5, false],
    [7.5, -21.5, true],
    [-6.5, -29.0, true],
    [6.5, -29.0, false],
  ].forEach(([tx, tz, bl]) => {
    const t = createCherryTree(bl);
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 0.8 });
  });

  // 3 Hidden Glowing Stars along the ascent to Sunset Hill (Mission 03)
  const stars = [
    { id: 'sunset_star_1', x: -3.2, z: -14.2, label: 'Sunset Star #1' },
    { id: 'sunset_star_2', x: 3.6, z: -18.5, label: 'Sunset Star #2' },
    { id: 'sunset_star_3', x: -2.8, z: -22.5, label: 'Sunset Star #3' },
  ].map((s) => {
    const mesh = createGlowingStarCollectible();
    mesh.position.set(s.x, getWorldHeight(s.x, s.z) + 0.95, s.z);
    scene.add(mesh);
    return { ...s, mesh };
  });

  return {
    stars,
    update(elapsed, collectedEntityIds) {
      const done = new Set(collectedEntityIds);
      stars.forEach((s, idx) => {
        const collected = done.has(s.id);
        s.mesh.visible = !collected;
        if (!collected) {
          s.mesh.position.y = getWorldHeight(s.x, s.z) + 0.95 + Math.sin(elapsed * 2.2 + idx) * 0.14;
          s.mesh.userData.starCore.rotation.y = elapsed * 1.4;
        }
      });
      lantern.scale.setScalar(1 + Math.sin(elapsed * 2.0) * 0.08);
    },
  };
}
