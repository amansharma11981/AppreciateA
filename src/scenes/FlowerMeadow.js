import * as THREE from 'three';
import { getWorldHeight } from './WorldTerrain';
import {
  createRealisticDaisy,
  createRealisticLavender,
  createRealisticRose,
  createRealisticTulip,
  createSculptedPetalGeometry,
  createSoftGlowTexture,
} from '../utils/threeHelpers';

function applyWindShader(material, windUniforms, strength = 0.14, heightFactor = 1.6) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uTime;
    shader.vertexShader = `uniform float uWindTime;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float swayH = clamp(position.y * ${heightFactor.toFixed(2)}, 0.0, 1.5);
      float instSeed = 0.0;
      #ifdef USE_INSTANCING
        instSeed = instanceMatrix[3][0] * 0.65 + instanceMatrix[3][2] * 0.85;
      #endif
      transformed.x += sin(uWindTime * 1.7 + instSeed + position.y) * ${(strength * 0.65).toFixed(3)} * swayH;
      transformed.z += cos(uWindTime * 1.3 + instSeed) * ${(strength * 0.45).toFixed(3)} * swayH;
      `
    );
  };
}

export function createCherryTree(blossom = true) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f5143, roughness: 0.92 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 2.5, 10), trunkMat);
  trunk.position.y = 1.25;
  trunk.castShadow = true;
  tree.add(trunk);

  // Secondary organic branches for realistic fantasy silhouette
  [-0.45, 0.48].forEach((bx, idx) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 1.35, 8), trunkMat);
    branch.position.set(bx, 2.15, idx === 0 ? 0.2 : -0.2);
    branch.rotation.z = bx > 0 ? -0.55 : 0.55;
    branch.castShadow = true;
    tree.add(branch);
  });

  const m1 = new THREE.MeshStandardMaterial({
    color: blossom ? '#F7C6D8' : '#7CA374',
    roughness: 0.82,
    emissive: blossom ? '#ECAFC3' : '#000000',
    emissiveIntensity: blossom ? 0.06 : 0,
  });
  const m2 = new THREE.MeshStandardMaterial({
    color: blossom ? '#FFE8F0' : '#96BA8C',
    roughness: 0.8,
  });

  [
    [0, 2.85, 0, 1.3, m1],
    [-0.82, 2.45, 0.42, 0.96, m2],
    [0.82, 2.5, -0.35, 0.98, m1],
    [0.12, 3.28, 0.38, 0.92, m2],
  ].forEach(([x, y, z, r, mat]) => {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    crown.position.set(x, y, z);
    crown.castShadow = true;
    tree.add(crown);
  });

  // Hanging fantasy lantern on blossom trees
  if (blossom) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 5), trunkMat);
    cord.position.set(0.95, 2.15, 0.35);
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 10, 10),
      new THREE.MeshStandardMaterial({
        color: '#FFF4CE',
        emissive: '#FFD088',
        emissiveIntensity: 0.9,
      })
    );
    lantern.position.set(0.95, 1.9, 0.35);
    tree.add(cord, lantern);
  }
  return tree;
}

export function createBench() {
  const bench = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xb98d68, roughness: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x5d535c, roughness: 0.7 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.56), wood);
  seat.position.y = 0.48;
  seat.castShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.08), wood);
  back.position.set(0, 0.82, -0.24);
  back.rotation.x = -0.14;
  back.castShadow = true;
  bench.add(back);

  [-0.68, 0.68].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.48), metal);
    leg.position.set(lx, 0.24, 0);
    bench.add(leg);
  });
  return bench;
}

function createSignpost(accentColor = '#ECAFC3') {
  const sign = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9b7657, roughness: 0.85 });
  const boardMat = new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.75 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.3, 8), wood);
  post.position.y = 0.65;
  post.castShadow = true;
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.58, 0.09), boardMat);
  board.position.y = 1.18;
  board.castShadow = true;
  const badge = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35 })
  );
  badge.position.set(0, 1.48, 0);
  sign.add(post, board, badge);
  return sign;
}

function createButterfly(color = '#ECAFC3') {
  const b = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.08, 0.14, 0.22, 0.12, 0.18, 0.01);
  shape.bezierCurveTo(0.2, -0.09, 0.06, -0.11, 0, -0.02);
  const wingGeom = new THREE.ShapeGeometry(shape);
  const wingMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const wingL = new THREE.Mesh(wingGeom, wingMat);
  wingL.rotation.y = Math.PI;
  const wingR = new THREE.Mesh(wingGeom, wingMat);
  b.add(wingL, wingR);
  b.userData = { wingL, wingR, phase: Math.random() * 10 };
  return b;
}

export function buildFlowerMeadow(scene, quality, windUniforms, colliders) {
  const grassCount = quality === 'low' ? 420 : quality === 'medium' ? 920 : 1600;
  const flowerCount = quality === 'low' ? 110 : quality === 'medium' ? 220 : 340;

  // Instanced swaying grass across the connected world
  const bladeGeom = new THREE.PlaneGeometry(0.055, 0.38, 1, 3);
  bladeGeom.translate(0, 0.19, 0);
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#7EA372', roughness: 0.86, side: THREE.DoubleSide });
  applyWindShader(bladeMat, windUniforms, 0.16, 2.0);
  const grassInst = new THREE.InstancedMesh(bladeGeom, bladeMat, grassCount);
  const dummy = new THREE.Object3D();

  let gPlaced = 0;
  for (let i = 0; i < grassCount * 2 && gPlaced < grassCount; i++) {
    const gx = (Math.random() - 0.5) * 66;
    const gz = (Math.random() - 0.5) * 68;
    if (Math.hypot(gx + 25.5, gz - 4) < 6.2) continue; // skip Moonlight Lake basin
    dummy.position.set(gx, getWorldHeight(gx, gz), gz);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    const s = 0.72 + Math.random() * 0.75;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gPlaced++, dummy.matrix);
  }
  grassInst.count = gPlaced;
  scene.add(grassInst);

  // Instanced varied realistic botanical flowers (stems + sculpted petals)
  const stemGeom = new THREE.CylinderGeometry(0.015, 0.02, 0.55, 6);
  stemGeom.translate(0, 0.275, 0);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#759B69', roughness: 0.78 });
  applyWindShader(stemMat, windUniforms, 0.12, 1.8);

  const petalGeom = createSculptedPetalGeometry({ width: 0.14, length: 0.23, cupDepth: 0.06, bendBack: 0.04 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#FFEFF5',
    emissiveIntensity: 0.16,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  applyWindShader(petalMat, windUniforms, 0.12, 1.5);

  const stemInst = new THREE.InstancedMesh(stemGeom, stemMat, flowerCount);
  const petalInst = new THREE.InstancedMesh(petalGeom, petalMat, flowerCount * 5);
  const palette = [
    new THREE.Color('#ECAFC3'),
    new THREE.Color('#F8FCFF'),
    new THREE.Color('#FFB99E'),
    new THREE.Color('#C9B9E8'),
    new THREE.Color('#F4C3D5'),
  ];

  let fPlaced = 0;
  for (let i = 0; i < flowerCount * 3 && fPlaced < flowerCount; i++) {
    const fx = (Math.random() - 0.5) * 56;
    const fz = (Math.random() - 0.5) * 58;
    if (Math.hypot(fx + 25.5, fz - 4) < 6.4) continue; // skip lake
    if (Math.hypot(fx - 24, fz - 4) < 6.0) continue; // skip village center plaza
    if (Math.hypot(fx, fz - 6) < 2.3) continue; // skip fountain

    const fy = getWorldHeight(fx, fz);
    const scale = 0.72 + Math.random() * 0.72;
    const rotY = Math.random() * Math.PI * 2;

    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    stemInst.setMatrixAt(fPlaced, dummy.matrix);

    const col = palette[fPlaced % palette.length];
    for (let p = 0; p < 5; p++) {
      const idx = fPlaced * 5 + p;
      dummy.position.set(fx, fy + 0.53 * scale, fz);
      dummy.rotation.set(0.68, rotY + (p / 5) * Math.PI * 2, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      petalInst.setMatrixAt(idx, dummy.matrix);
      petalInst.setColorAt(idx, col);
    }
    fPlaced++;
  }
  stemInst.count = fPlaced;
  petalInst.count = fPlaced * 5;
  if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true;
  scene.add(stemInst, petalInst);

  // Meadow Stone Fountain at (0, 6)
  const fountain = new THREE.Group();
  fountain.position.set(0, getWorldHeight(0, 6), 6);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#E8E3DA', roughness: 0.85 });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.5, 24), stoneMat);
  basin.position.y = 0.25;
  basin.castShadow = quality !== 'low';
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.6, 24),
    new THREE.MeshStandardMaterial({ color: '#9BD2EC', roughness: 0.2, metalness: 0.1 })
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.46;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.3, 14), stoneMat);
  pillar.position.y = 0.85;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.32, 0.26, 18), stoneMat);
  topBowl.position.y = 1.48;
  fountain.add(basin, waterDisc, pillar, topBowl);
  scene.add(fountain);
  colliders.push({ x: 0, z: 6, r: 1.9 });

  // Welcome Signpost near spawn (2.2, 11.2)
  const welcomeSign = createSignpost('#ECAFC3');
  welcomeSign.position.set(2.2, getWorldHeight(2.2, 11.2), 11.2);
  welcomeSign.rotation.y = -0.35;
  scene.add(welcomeSign);
  colliders.push({ x: 2.2, z: 11.2, r: 0.45 });

  // Cherry Blossom Trees & Benches around Meadow
  [
    [-8.5, 11.5, true],
    [8.5, 11.5, true],
    [-9.5, -1.5, true],
    [9.2, -1.2, false],
    [-6.2, 15.2, true],
    [6.4, 15.2, true],
  ].forEach(([tx, tz, bl]) => {
    const t = createCherryTree(bl);
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 0.78 });
  });

  [
    [-4.6, 8.8, 0.65],
    [4.6, 8.8, -0.65],
  ].forEach(([bx, bz, ry]) => {
    const bench = createBench();
    bench.position.set(bx, getWorldHeight(bx, bz), bz);
    bench.rotation.y = ry;
    scene.add(bench);
    colliders.push({ x: bx, z: bz, r: 0.95 });
  });

  // 3 Collectible Special Hero Flowers (Mission 01) + Decorative Hero Roses
  const beaconTex = createSoftGlowTexture('rgba(255, 240, 195, 0.95)', 'rgba(255, 220, 180, 0)');
  const collectibleFlowers = [];

  const specialSpecs = [
    {
      id: 'collect_tulip',
      itemId: 'pink_tulip',
      label: 'Pink Tulip',
      x: -5.4,
      z: 3.4,
      builder: () => createRealisticTulip({ color: '#ECAFC3', innerColor: '#FFE5EE', height: 1.35 }),
    },
    {
      id: 'collect_daisy',
      itemId: 'white_daisy',
      label: 'White Daisy',
      x: 5.8,
      z: 3.1,
      builder: () => createRealisticDaisy({ height: 1.25 }),
    },
    {
      id: 'collect_lavender',
      itemId: 'lavender',
      label: 'Meadow Lavender',
      x: -1.8,
      z: -1.2,
      builder: () => createRealisticLavender({ height: 1.35 }),
    },
  ];

  specialSpecs.forEach((spec) => {
    const group = new THREE.Group();
    const mesh = spec.builder();
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: beaconTex, transparent: true, opacity: 0.85, depthWrite: false })
    );
    glow.position.y = 1.15;
    glow.scale.set(1.3, 1.3, 1);
    group.add(mesh, glow);
    group.position.set(spec.x, getWorldHeight(spec.x, spec.z), spec.z);
    scene.add(group);
    collectibleFlowers.push({ ...spec, group, glow });
  });

  // Extra decorative realistic roses around the fountain
  const heroRoses = [];
  [
    [-2.5, 6.2],
    [2.5, 6.2],
    [0, 3.3],
  ].forEach(([rx, rz], idx) => {
    const r = createRealisticRose({ color: '#ECAFC3', innerColor: '#D67C9B', height: 1.1 });
    r.position.set(rx, getWorldHeight(rx, rz), rz);
    r.rotation.y = idx * 1.1;
    scene.add(r);
    heroRoses.push(r);
  });

  // Animated Butterflies
  const butterflies = [];
  const bCount = quality === 'low' ? 4 : 8;
  const bPalette = ['#ECAFC3', '#C9B9E8', '#FFB99E', '#A9D8F5'];
  for (let i = 0; i < bCount; i++) {
    const b = createButterfly(bPalette[i % bPalette.length]);
    b.userData.cx = (i % 2 === 0 ? -3.5 : 3.5);
    b.userData.cz = 4 + (i % 3) * 2.5;
    b.userData.rad = 2.5 + (i % 3) * 1.1;
    b.userData.speed = 0.45 + (i % 3) * 0.14;
    b.userData.baseH = 1.25 + (i % 3) * 0.3;
    scene.add(b);
    butterflies.push(b);
  }

  return {
    collectibleFlowers,
    heroRoses,
    butterflies,
    update(dt, elapsed, playerPos, collectedEntityIds) {
      const collectedSet = new Set(collectedEntityIds);

      collectibleFlowers.forEach((cf, idx) => {
        const isDone = collectedSet.has(cf.id);
        cf.group.visible = !isDone;
        if (!isDone) {
          const dist = Math.hypot(playerPos.x - cf.x, playerPos.z - cf.z);
          const nearBoost = dist < 3.6 ? 1.15 : 1.0;
          cf.group.scale.setScalar(nearBoost + Math.sin(elapsed * 2.5 + idx) * 0.04);
          cf.glow.material.opacity = dist < 3.6 ? 0.95 : 0.65;
        }
      });

      heroRoses.forEach((r, idx) => {
        const dist = Math.hypot(playerPos.x - r.position.x, playerPos.z - r.position.z);
        const s = dist < 3.2 ? 1.14 : 1.0;
        r.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, 5 * dt));
        r.rotation.z = Math.sin(elapsed * 1.2 + idx) * 0.04;
      });

      butterflies.forEach((b) => {
        const t = elapsed * b.userData.speed + b.userData.phase;
        const bx = b.userData.cx + Math.sin(t) * b.userData.rad;
        const bz = b.userData.cz + Math.sin(t * 2) * (b.userData.rad * 0.6);
        b.position.set(bx, getWorldHeight(bx, bz) + b.userData.baseH + Math.sin(t * 3) * 0.16, bz);
        b.rotation.y = Math.atan2(Math.cos(t) * b.userData.rad, Math.cos(t * 2) * b.userData.rad * 1.2);
        const flap = Math.sin(elapsed * 14 + b.userData.phase) * 0.72;
        b.userData.wingL.rotation.z = -flap;
        b.userData.wingR.rotation.z = flap;
      });
    },
  };
}
