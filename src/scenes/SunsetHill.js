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
      emissiveIntensity: 0.95,
      roughness: 0.22,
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
  halo.scale.set(1.5, 1.5, 1);
  group.add(starCore, halo);
  group.userData = { starCore };
  return group;
}

export function buildSunsetHill(scene, quality, colliders) {
  // Elevated Panoramic Viewpoint Terrace at (0, -25.5)
  const vy = getWorldHeight(0, -25.5);
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, vy, -25.5);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#B88D68', roughness: 0.82 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#9D7554', roughness: 0.84 });

  // Multi-step timber terrace platform
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.35, 0.3, 28), woodMat);
  deck.position.y = 0.12;
  deck.receiveShadow = quality !== 'low';
  deckGroup.add(deck);

  // Scenic Perimeter Wooden Posts & Warm Fairy Lanterns
  const lanternOrbs = [];
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    const px = Math.cos(angle) * 3.7;
    const pz = Math.sin(angle) * 3.7;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 1.15, 8), railMat);
    post.position.set(px, 0.65, pz);
    deckGroup.add(post);

    if (i === 0 || i === 5 || i === 2 || i === 3) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        new THREE.MeshStandardMaterial({
          color: '#FFF1CA',
          emissive: '#FFBE78',
          emissiveIntensity: 1.1,
        })
      );
      bulb.position.set(px, 1.28, pz);
      deckGroup.add(bulb);
      lanternOrbs.push(bulb);
    }
  }

  // Pergola Arch framing the Sunset Horizon
  [-2.7, 2.7].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 3.1, 10), woodMat);
    post.position.set(px, 1.6, -2.1);
    deckGroup.add(post);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.18, 0.28), woodMat);
  beam.position.set(0, 3.15, -2.1);
  deckGroup.add(beam);

  // Warm Sunset PointLight on Terrace
  const terraceLight = new THREE.PointLight('#FFC394', 1.4, 10);
  terraceLight.position.set(0, 2.6, -2.0);
  deckGroup.add(terraceLight);

  // Glowing Viewpoint Orb / Lantern
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 14),
    new THREE.MeshStandardMaterial({ color: '#FFE4BA', emissive: '#FFB99E', emissiveIntensity: 1.0 })
  );
  lantern.position.set(0, 1.2, -2.4);
  deckGroup.add(lantern);

  scene.add(deckGroup);
  colliders.push({ x: -2.7, z: -27.6, r: 0.35 }, { x: 2.7, z: -27.6, r: 0.35 });

  // Resting Bench overlooking the valley
  const bench = createBench();
  bench.position.set(2.3, vy + 0.22, -24.1);
  bench.rotation.y = -0.45;
  scene.add(bench);
  colliders.push({ x: 2.3, z: -24.1, r: 0.95 });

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
      lanternOrbs.forEach((orb, idx) => {
        orb.material.emissiveIntensity = 0.95 + Math.sin(elapsed * 2.5 + idx) * 0.2;
      });
    },
  };
}
