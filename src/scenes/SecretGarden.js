import * as THREE from 'three';
import { getWorldHeight } from './WorldTerrain';
import {
  createRealisticBouquet,
  createRealisticRose,
  createRealisticTulip,
  createSoftGlowTexture,
} from '../utils/threeHelpers';
import { createBench, createCherryTree } from './FlowerMeadow';

export function buildSecretGarden(scene, quality, colliders) {
  // Shimmering Flower Arch Entrance at (0, 19.5)
  const ay = getWorldHeight(0, 19.5);
  const archGroup = new THREE.Group();
  archGroup.position.set(0, ay, 19.5);

  const archMat = new THREE.MeshStandardMaterial({ color: '#91AD88', roughness: 0.72 });
  const archTorus = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.16, 12, 32, Math.PI),
    archMat
  );
  archTorus.position.y = 1.4;
  archGroup.add(archTorus);

  [-2.5, 2.5].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.5, 10), archMat);
    col.position.set(px, 0.75, 0);
    archGroup.add(col);
  });

  // Roses adorning the arch
  for (let i = 0; i < 9; i++) {
    const t = (i / 8) * Math.PI;
    const rose = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 1),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#ECAFC3' : '#C9B9E8',
        emissive: '#ECAFC3',
        emissiveIntensity: 0.24,
      })
    );
    rose.position.set(Math.cos(t) * 2.5, 1.4 + Math.sin(t) * 2.5, 0.12);
    archGroup.add(rose);
  }

  // Soft light veil blocking Secret Garden until Mission 04 is completed
  const gateVeil = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 3.6),
    new THREE.MeshBasicMaterial({ color: '#C9B9E8', transparent: true, opacity: 0.36, side: THREE.DoubleSide })
  );
  gateVeil.position.y = 1.8;
  archGroup.add(gateVeil);
  scene.add(archGroup);
  colliders.push({ x: -2.5, z: 19.5, r: 0.4 }, { x: 2.5, z: 19.5, r: 0.4 });

  // Magical Crystal Fountain at (0, 29.5)
  const fy = getWorldHeight(0, 29.5);
  const fountain = new THREE.Group();
  fountain.position.set(0, fy, 29.5);
  const marble = new THREE.MeshStandardMaterial({ color: '#F8FCFF', roughness: 0.45 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.48, 24), marble);
  base.position.y = 0.24;
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 24),
    new THREE.MeshStandardMaterial({ color: '#C9B9E8', emissive: '#9B89D9', emissiveIntensity: 0.35 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.44;
  const crystalSpire = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', emissive: '#ECAFC3', emissiveIntensity: 0.65 })
  );
  crystalSpire.position.y = 1.25;
  fountain.add(base, water, crystalSpire);
  scene.add(fountain);
  colliders.push({ x: 0, z: 29.5, r: 1.8 });

  // Blossom Trees inside Secret Garden
  [
    [-7.5, 25.5, true],
    [7.5, 25.5, true],
    [-8.2, 34.0, true],
    [8.2, 34.0, true],
  ].forEach(([tx, tz, bl]) => {
    const t = createCherryTree(bl);
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 0.8 });
  });

  // Final Magical Flower at (-4.2, 27.5)
  const magicalFlower = new THREE.Group();
  magicalFlower.position.set(-4.2, getWorldHeight(-4.2, 27.5), 27.5);
  const mfMesh = createRealisticRose({ color: '#F7C2D5', innerColor: '#ECAFC3', height: 1.45 });
  const mfGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255, 224, 236, 0.95)', 'rgba(236, 175, 195, 0)'),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  mfGlow.position.y = 1.3;
  mfGlow.scale.set(1.8, 1.8, 1);
  magicalFlower.add(mfMesh, mfGlow);
  scene.add(magicalFlower);

  // Hidden Secret Letter Bench at (4.5, 27.5)
  const letterBench = createBench();
  letterBench.position.set(4.5, getWorldHeight(4.5, 27.5), 27.5);
  letterBench.rotation.y = -0.8;
  scene.add(letterBench);
  colliders.push({ x: 4.5, z: 27.5, r: 0.95 });

  const envelopeProp = new THREE.Group();
  envelopeProp.position.set(4.5, getWorldHeight(4.5, 27.5) + 0.72, 27.5);
  const envBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.04, 0.34),
    new THREE.MeshStandardMaterial({ color: '#FFF5E9', emissive: '#ECAFC3', emissiveIntensity: 0.45 })
  );
  const envSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', emissive: '#ECAFC3', emissiveIntensity: 0.3 })
  );
  envSeal.position.y = 0.015;
  envelopeProp.add(envBody, envSeal);
  scene.add(envelopeProp);

  // Special Final Gift Box at (0, 34.8)
  const gy = getWorldHeight(0, 34.8);
  const giftBox = new THREE.Group();
  giftBox.position.set(0, gy, 34.8);

  const boxBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.85, 1.15),
    new THREE.MeshStandardMaterial({
      color: '#FFF5E9',
      emissive: '#FFE8D8',
      emissiveIntensity: 0.16,
      roughness: 0.5,
    })
  );
  boxBase.position.y = 0.425;

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: '#ECAFC3',
    emissive: '#ECAFC3',
    emissiveIntensity: 0.16,
    roughness: 0.36,
  });
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.2), ribbonMat);
  rib1.position.y = 0.44;
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.88, 1.18), ribbonMat);
  rib2.position.y = 0.44;

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.92, -0.58);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.22, 1.24),
    new THREE.MeshStandardMaterial({
      color: '#ECAFC3',
      emissive: '#ECAFC3',
      emissiveIntensity: 0.18,
      roughness: 0.45,
    })
  );
  lid.position.set(0, 0, 0.58);
  lidGroup.add(lid);

  const giftGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255, 224, 240, 0.95)', 'rgba(201, 185, 232, 0)'),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );
  giftGlow.position.y = 1.05;
  giftGlow.scale.set(2.8, 2.8, 1);

  giftBox.add(boxBase, rib1, rib2, lidGroup, giftGlow);
  scene.add(giftBox);
  colliders.push({ x: 0, z: 34.8, r: 0.9 });

  // Dedicated Warm Bouquet Showcase Light & Luminous 3D Bouquet (shown cleanly after box disappears)
  const bouquetLight = new THREE.PointLight('#FFF0EA', 0, 10);
  bouquetLight.position.set(0, gy + 2.8, 36.2);
  scene.add(bouquetLight);

  const finaleBouquet = createRealisticBouquet();
  finaleBouquet.position.set(0, gy + 1.08, 34.8);
  finaleBouquet.scale.setScalar(0.001);
  finaleBouquet.visible = false;

  const bouquetHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255, 235, 245, 0.9)', 'rgba(201, 185, 232, 0)'),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  bouquetHalo.position.set(0, 0.2, 0);
  bouquetHalo.scale.set(2.8, 2.8, 1);
  finaleBouquet.add(bouquetHalo);
  scene.add(finaleBouquet);

  // Decorative glowing garden tulips
  [
    [-3.2, 31.8],
    [3.2, 31.8],
    [-2.4, 34.2],
    [2.4, 34.2],
  ].forEach(([fx, fz], idx) => {
    const fl = createRealisticTulip({
      color: idx % 2 === 0 ? '#ECAFC3' : '#C9B9E8',
      innerColor: '#FFF5E9',
      height: 1.15,
    });
    fl.position.set(fx, getWorldHeight(fx, fz), fz);
    scene.add(fl);
  });

  return {
    gateVeil,
    giftBox,
    lidGroup,
    finaleBouquet,
    bouquetLight,
    magicalFlower,
    envelopeProp,
    baseY: gy,
    update(elapsed, secretUnlocked, collectedEntityIds, collectedItems = []) {
      gateVeil.visible = !secretUnlocked;
      crystalSpire.rotation.y = elapsed * 0.8;

      const done = new Set(collectedEntityIds);
      const itemsSet = new Set(collectedItems);

      // Hide envelope prop once collected into Backpack (still readable from Backpack!)
      envelopeProp.visible = !itemsSet.has('secret_letter');
      if (envelopeProp.visible) {
        envelopeProp.position.y = getWorldHeight(4.5, 27.5) + 0.72 + Math.sin(elapsed * 2.2) * 0.06;
        envelopeProp.rotation.y = elapsed * 0.75;
      }

      magicalFlower.visible = !done.has('magical_flower_entity');
      if (magicalFlower.visible) {
        magicalFlower.rotation.y = elapsed * 0.45;
      }

      const boxOpened = done.has('gift_box_opened');
      if (boxOpened && !giftBox.userData.animating) {
        giftBox.visible = false;
        finaleBouquet.visible = true;
        if (!finaleBouquet.userData.animating && finaleBouquet.scale.x < 1.5) {
          finaleBouquet.scale.setScalar(1.75);
          finaleBouquet.position.y = gy + 1.08;
          bouquetLight.intensity = 1.9;
        }
      }

      if (finaleBouquet.visible) {
        finaleBouquet.rotation.y = elapsed * 0.35;
      }
    },
  };
}
