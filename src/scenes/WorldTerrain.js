import * as THREE from 'three';

export const WORLD_BOUNDS = {
  minX: -39,
  maxX: 39,
  minZ: -39,
  maxZ: 42,
};

/**
 * Continuous terrain heightmap + wooden bridge deck over Moonlight Lake.
 */
export function getWorldHeight(x, z) {
  // Sunset Hill elevation centered at (0, -25.5)
  const dxSunset = x - 0;
  const dzSunset = z + 25.5;
  const sunsetHill = 3.6 * Math.exp(-(dxSunset * dxSunset + dzSunset * dzSunset) / 92);

  // Small gentle meadow knolls
  const knoll1 = 0.55 * Math.exp(-((x + 8) ** 2 + (z - 11) ** 2) / 18);
  const knoll2 = 0.5 * Math.exp(-((x - 9) ** 2 + (z - 10) ** 2) / 20);

  // Moonlight Lake basin centered at (-25.5, 4)
  const dxLake = x + 25.5;
  const dzLake = z - 4;
  const lakeDist = Math.hypot(dxLake, dzLake);
  const lakeDip = lakeDist < 6.4 ? -0.95 * (1 - lakeDist / 6.4) : 0;

  // Gentle organic meadow wave
  const wave = Math.sin(x * 0.11) * Math.cos(z * 0.11) * 0.15;

  let h = sunsetHill + knoll1 + knoll2 + lakeDip + wave;

  // Walkable wooden bridge across Moonlight Lake: x in [-30.6, -20.4], z in [2.7, 5.3]
  if (x >= -30.6 && x <= -20.4 && z >= 2.7 && z <= 5.3) {
    const t = (x + 30.6) / 10.2;
    const arch = Math.sin(t * Math.PI) * 0.42;
    const bridgeY = 0.25 + arch;
    if (bridgeY > h) h = bridgeY;
  }

  return h;
}

export function getAreaAtPosition(x, z) {
  if (z > 19.5) return 'secret';
  if (z < -13.5) return 'sunset';
  if (x > 13.5) return 'village';
  if (x < -13.5) return 'moonlight';
  return 'meadow';
}

export function createWorldTerrainAndPaths(scene, quality = 'medium') {
  const segs = quality === 'low' ? 64 : 96;
  const geom = new THREE.PlaneGeometry(94, 94, segs, segs);
  geom.rotateX(-Math.PI / 2);

  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cMeadow = new THREE.Color('#8FB482');
  const cVillage = new THREE.Color('#9EC08F');
  const cSunset = new THREE.Color('#A9B87D');
  const cLake = new THREE.Color('#6F8F70');
  const cSecret = new THREE.Color('#8BA88E');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Compute ground without bridge override
    const dxSunset = x;
    const dzSunset = z + 25.5;
    const sunsetHill = 3.6 * Math.exp(-(dxSunset * dxSunset + dzSunset * dzSunset) / 92);
    const knoll1 = 0.55 * Math.exp(-((x + 8) ** 2 + (z - 11) ** 2) / 18);
    const knoll2 = 0.5 * Math.exp(-((x - 9) ** 2 + (z - 10) ** 2) / 20);
    const lakeDist = Math.hypot(x + 25.5, z - 4);
    const lakeDip = lakeDist < 6.4 ? -0.95 * (1 - lakeDist / 6.4) : 0;
    const wave = Math.sin(x * 0.11) * Math.cos(z * 0.11) * 0.15;
    const y = sunsetHill + knoll1 + knoll2 + lakeDip + wave;
    pos.setY(i, y);

    let col = cMeadow;
    if (z > 19) col = cSecret;
    else if (z < -13) col = cSunset;
    else if (x > 14) col = cVillage;
    else if (x < -14) col = cLake;

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();

  const terrain = new THREE.Mesh(
    geom,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })
  );
  terrain.receiveShadow = quality !== 'low';
  scene.add(terrain);

  // Winding stone pathways connecting all 5 areas
  const paths = [
    // Meadow -> Ice Cream Village (East)
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.5, 0, 6),
      new THREE.Vector3(10, 0, 5.2),
      new THREE.Vector3(17, 0, 4.4),
      new THREE.Vector3(22, 0, 4.0),
    ]),
    // Meadow -> Sunset Hill (North)
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 2.5),
      new THREE.Vector3(-1.2, 0, -6),
      new THREE.Vector3(0.8, 0, -14),
      new THREE.Vector3(0, 0, -21.5),
    ]),
    // Meadow -> Moonlight Lake (West)
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.5, 0, 5.5),
      new THREE.Vector3(-10, 0, 4.8),
      new THREE.Vector3(-18, 0, 4.0),
    ]),
    // Meadow -> Secret Garden Arch (South)
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 10),
      new THREE.Vector3(0.4, 0, 15.5),
      new THREE.Vector3(0, 0, 20.5),
      new THREE.Vector3(0, 0, 27),
    ]),
  ];

  const stones = [];
  paths.forEach((curve) => {
    curve.getSpacedPoints(15).forEach((p) => stones.push(p));
  });

  const stoneGeom = new THREE.CylinderGeometry(0.5, 0.56, 0.08, 10);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe3ddd3, roughness: 0.9 });
  const stoneInst = new THREE.InstancedMesh(stoneGeom, stoneMat, stones.length);
  stoneInst.receiveShadow = quality !== 'low';
  const dummy = new THREE.Object3D();

  stones.forEach((pt, idx) => {
    const sx = pt.x + Math.sin(idx * 2.1) * 0.16;
    const sz = pt.z + Math.cos(idx * 1.9) * 0.16;
    dummy.position.set(sx, getWorldHeight(sx, sz) + 0.03, sz);
    dummy.rotation.set(0, idx * 0.7, 0);
    const s = 0.8 + (idx % 3) * 0.18;
    dummy.scale.set(s, 1, s * 0.85);
    dummy.updateMatrix();
    stoneInst.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(stoneInst);

  // Seamless outer ground horizon plane extending to meet the sky dome
  const horizonGround = new THREE.Mesh(
    new THREE.RingGeometry(45, 92, 48),
    new THREE.MeshStandardMaterial({ color: '#7D9E75', roughness: 0.98 })
  );
  horizonGround.rotation.x = -Math.PI / 2;
  horizonGround.position.y = -0.35;
  scene.add(horizonGround);

  // Continuous 360° Distant Mountain Range framing the horizon for Sunset & Moonlight
  const mountainMatFar = new THREE.MeshStandardMaterial({
    color: '#7388A4',
    roughness: 0.96,
    flatShading: true,
  });
  const mountainMatMid = new THREE.MeshStandardMaterial({
    color: '#5F7491',
    roughness: 0.95,
    flatShading: true,
  });

  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2;
    const dist = 62 + (i % 3) * 5;
    const h = 15 + (i % 5) * 3.8;
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(13 + (i % 3) * 3.2, h, 7),
      i % 2 === 0 ? mountainMatFar : mountainMatMid
    );
    peak.position.set(Math.cos(angle) * dist, h * 0.34 - 1.4, Math.sin(angle) * dist);
    peak.rotation.y = angle * 1.3;
    scene.add(peak);
  }
}
