import * as THREE from 'three';

/**
 * Safely dispose all geometries, materials, textures, and renderer resources.
 */
export function disposeThreeResources(scene, renderer) {
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((mat) => {
          Object.values(mat).forEach((val) => {
            if (val && typeof val.dispose === 'function' && val.isTexture) {
              val.dispose();
            }
          });
          mat.dispose();
        });
      }
    });
  }
  if (renderer) {
    renderer.dispose();
  }
}

/**
 * Procedural soft radial glow / particle sprite texture.
 */
export function createSoftGlowTexture(innerColor = 'rgba(255,255,255,1)', outerColor = 'rgba(255,255,255,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, '0.45)'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural soft volumetric-feel cloud puff texture.
 */
export function createCloudPuffTexture(tint = '#F8FCFF') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const puffs = [
    [128, 134, 72, 0.42],
    [92, 140, 56, 0.34],
    [164, 140, 58, 0.34],
    [124, 102, 54, 0.32],
  ];
  puffs.forEach(([x, y, r, alpha]) => {
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, hexToRgba(tint, alpha));
    g.addColorStop(0.6, hexToRgba(tint, alpha * 0.45));
    g.addColorStop(1, hexToRgba(tint, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural waffle cone crosshatch texture for Ice Cream Corner.
 */
export function createWaffleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E5B883';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(166, 108, 56, 0.38)';
  ctx.lineWidth = 4;
  for (let i = -256; i < 512; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 240, 214, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = -256; i < 512; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i + 3, 0);
    ctx.lineTo(i + 259, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

// =========================================================
// ORGANIC PROCEDURAL 3D BOTANICAL GEOMETRY BUILDERS
// =========================================================

/**
 * Builds a naturally curved, cupped petal mesh with organic taper and camber.
 */
export function createSculptedPetalGeometry({
  width = 0.22,
  length = 0.45,
  cupDepth = 0.08,
  bendBack = 0.08,
  tipPoint = 0.35,
  segmentsW = 8,
  segmentsL = 12,
} = {}) {
  const geom = new THREE.PlaneGeometry(width, length, segmentsW, segmentsL);
  geom.translate(0, length / 2, 0); // pivot at base (0,0,0)

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, y / length)); // 0 base -> 1 tip
    const u = x / (width / 2); // -1..1 across width

    // Organic teardrop / botanical silhouette
    const widthEnvelope = Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - tipPoint * Math.pow(t, 2.4));
    const organicX = x * (0.28 + 0.92 * widthEnvelope);

    // Concave cupping across width + graceful natural curl along length
    const cup = (1 - u * u) * Math.sin(t * Math.PI) * cupDepth;
    const arch = Math.pow(t, 1.8) * bendBack;
    const z = cup - arch;

    pos.setXYZ(i, organicX, y, z);
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a realistic curved leaf mesh with central midrib crease.
 */
export function createLeafGeometry({ width = 0.16, length = 0.55, arch = 0.18 } = {}) {
  const geom = new THREE.PlaneGeometry(width, length, 6, 10);
  geom.translate(0, length / 2, 0);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / length;
    const taper = Math.sin(Math.pow(t, 0.75) * Math.PI);
    const nx = x * (0.15 + taper);
    const midribFold = Math.abs(x / (width / 2)) * 0.028 * Math.sin(t * Math.PI);
    const curveOut = Math.pow(t, 1.55) * arch;
    pos.setXYZ(i, nx, y * (1 - t * 0.08), curveOut + midribFold);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a naturally curved botanical stem with TubeGeometry.
 */
function createCurvedStem(height = 1.35, curveX = 0.08, curveZ = 0.04, radius = 0.022, color = 0x7ea172) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(curveX * 0.35, height * 0.35, curveZ * 0.35),
    new THREE.Vector3(curveX * 0.8, height * 0.72, curveZ * 0.7),
    new THREE.Vector3(curveX * 0.45, height, curveZ * 0.4),
  ]);
  const geom = new THREE.TubeGeometry(curve, 12, radius, 7, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, tip: curve.getPoint(1), curve };
}

function createPetalMaterial(color, emissive = 0x000000, roughness = 0.42) {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive,
    emissiveIntensity: 0.06,
    roughness,
    metalness: 0.0,
    transmission: 0.14,
    thickness: 0.25,
    sheen: 0.45,
    sheenColor: new THREE.Color('#FFF5E9'),
    side: THREE.DoubleSide,
  });
}

/**
 * Realistic 3D Tulip: 6 cupped overlapping petals (2 whorls), curved stem, twin clasping leaves.
 */
export function createRealisticTulip({
  color = '#ECAFC3',
  innerColor = '#FFD6E3',
  height = 1.25,
  lean = 0.07,
} = {}) {
  const root = new THREE.Group();
  const { mesh: stem, tip } = createCurvedStem(height, lean, lean * 0.4, 0.024, 0x7fa374);
  root.add(stem);

  // Clasping tulip leaves
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x88ab7d,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const leafGeom = createLeafGeometry({ width: 0.18, length: height * 0.62, arch: 0.22 });
  [-1, 1].forEach((dir, idx) => {
    const leaf = new THREE.Mesh(leafGeom, leafMat);
    leaf.position.set(lean * 0.22, 0.06 + idx * 0.08, 0);
    leaf.rotation.y = dir * 1.15 + idx * 0.4;
    leaf.rotation.x = 0.28;
    leaf.castShadow = true;
    root.add(leaf);
  });

  // Bloom head group (animated for blooming!)
  const head = new THREE.Group();
  head.position.copy(tip);
  head.name = 'bloomHead';

  const outerPetalGeom = createSculptedPetalGeometry({
    width: 0.28,
    length: 0.44,
    cupDepth: 0.13,
    bendBack: -0.04,
    tipPoint: 0.2,
  });
  const innerPetalGeom = createSculptedPetalGeometry({
    width: 0.25,
    length: 0.42,
    cupDepth: 0.14,
    bendBack: -0.06,
    tipPoint: 0.18,
  });
  const outerMat = createPetalMaterial(color);
  const innerMat = createPetalMaterial(innerColor);

  const petals = [];
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const mesh = new THREE.Mesh(outerPetalGeom, outerMat);
    mesh.rotation.x = 0.34;
    mesh.castShadow = true;
    mesh.userData.baseOpen = 0.34;
    pivot.add(mesh);
    head.add(pivot);
    petals.push(mesh);
  }
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 3;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const mesh = new THREE.Mesh(innerPetalGeom, innerMat);
    mesh.rotation.x = 0.22;
    mesh.position.y = 0.015;
    mesh.castShadow = true;
    mesh.userData.baseOpen = 0.22;
    pivot.add(mesh);
    head.add(pivot);
    petals.push(mesh);
  }

  head.userData.petals = petals;
  root.add(head);
  root.userData.head = head;
  return root;
}

/**
 * Realistic 3D White Daisy: 15 varied radiating petals + golden dome disk + leafy stem.
 */
export function createRealisticDaisy({
  petalColor = '#F8FCFF',
  centerColor = '#F4BD4F',
  height = 1.05,
  lean = -0.06,
} = {}) {
  const root = new THREE.Group();
  const { mesh: stem, tip } = createCurvedStem(height, lean, 0.04, 0.016, 0x7ea172);
  root.add(stem);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x89ab7d, roughness: 0.68, side: THREE.DoubleSide });
  const leafGeom = createLeafGeometry({ width: 0.13, length: 0.34, arch: 0.18 });
  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(leafGeom, leafMat);
    leaf.position.set(lean * (0.3 + i * 0.25), 0.22 + i * 0.22, 0);
    leaf.rotation.y = i === 0 ? 0.6 : -2.2;
    leaf.rotation.x = 0.48;
    root.add(leaf);
  }

  const head = new THREE.Group();
  head.position.copy(tip);
  head.rotation.x = 0.35; // gently faces viewer/sun
  head.name = 'bloomHead';

  // Flattened botanical receptacle dome (not a bare sphere — sculpted flattened disk)
  const diskGeom = new THREE.CylinderGeometry(0.11, 0.08, 0.05, 18);
  const diskMat = new THREE.MeshStandardMaterial({ color: centerColor, roughness: 0.85 });
  const disk = new THREE.Mesh(diskGeom, diskMat);
  disk.position.y = 0.02;
  head.add(disk);

  const petalGeom = createSculptedPetalGeometry({
    width: 0.09,
    length: 0.32,
    cupDepth: 0.025,
    bendBack: 0.055,
    tipPoint: 0.15,
  });
  const petalMat = createPetalMaterial(petalColor, '#FFF5E9', 0.38);

  const petals = [];
  const count = 15;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.04;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const petal = new THREE.Mesh(petalGeom, petalMat);
    const variation = 1.24 + ((i % 3) - 1) * 0.05;
    petal.rotation.x = variation;
    petal.position.z = 0.085;
    petal.scale.set(0.92 + (i % 2) * 0.12, 0.94 + (i % 3) * 0.05, 1);
    petal.castShadow = true;
    petal.userData.baseOpen = variation;
    pivot.add(petal);
    head.add(pivot);
    petals.push(petal);
  }

  head.userData.petals = petals;
  root.add(head);
  root.userData.head = head;
  return root;
}

/**
 * Realistic 3D Pink Rose: 3 concentric whorls of sculpted curved rose petals + sepals.
 */
export function createRealisticRose({
  color = '#ECAFC3',
  innerColor = '#D985A2',
  height = 1.18,
  lean = 0.05,
} = {}) {
  const root = new THREE.Group();
  const { mesh: stem, tip } = createCurvedStem(height, lean, -0.04, 0.02, 0x6f9264);
  root.add(stem);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x739869, roughness: 0.62, side: THREE.DoubleSide });
  const leafGeom = createLeafGeometry({ width: 0.15, length: 0.36, arch: 0.16 });
  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(leafGeom, leafMat);
    leaf.position.set(lean * 0.45, 0.35 + i * 0.25, 0);
    leaf.rotation.y = i === 0 ? -0.9 : 2.1;
    leaf.rotation.x = 0.45;
    root.add(leaf);
  }

  const head = new THREE.Group();
  head.position.copy(tip);
  head.rotation.x = 0.18;
  head.name = 'bloomHead';

  const outerMat = createPetalMaterial(color, '#FFF5E9', 0.45);
  const innerMat = createPetalMaterial(innerColor, '#ECAFC3', 0.4);
  const petals = [];

  const rings = [
    { count: 4, radius: 0.04, open: 0.22, w: 0.18, l: 0.24, cup: 0.1, bend: -0.05, mat: innerMat, y: 0.02 },
    { count: 6, radius: 0.075, open: 0.48, w: 0.23, l: 0.3, cup: 0.11, bend: 0.02, mat: outerMat, y: 0.01 },
    { count: 7, radius: 0.105, open: 0.82, w: 0.27, l: 0.34, cup: 0.09, bend: 0.09, mat: outerMat, y: 0 },
  ];

  rings.forEach((ring, rIdx) => {
    const geom = createSculptedPetalGeometry({
      width: ring.w,
      length: ring.l,
      cupDepth: ring.cup,
      bendBack: ring.bend,
      tipPoint: 0.08,
    });
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + rIdx * 0.45;
      const pivot = new THREE.Group();
      pivot.rotation.y = angle;
      const mesh = new THREE.Mesh(geom, ring.mat);
      mesh.position.set(0, ring.y, ring.radius);
      mesh.rotation.x = ring.open;
      mesh.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
      mesh.castShadow = true;
      mesh.userData.baseOpen = ring.open;
      pivot.add(mesh);
      head.add(pivot);
      petals.push(mesh);
    }
  });

  // Green calyx sepals underneath rose head
  const sepalGeom = createSculptedPetalGeometry({ width: 0.06, length: 0.18, cupDepth: 0.02, bendBack: 0.08 });
  for (let i = 0; i < 5; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeom, leafMat);
    sepal.position.z = 0.06;
    sepal.rotation.x = 1.45;
    pivot.add(sepal);
    head.add(pivot);
  }

  head.userData.petals = petals;
  root.add(head);
  root.userData.head = head;
  return root;
}

/**
 * Realistic 3D Lavender: Slender curved stem with tiered whorls of sculpted lavender florets.
 */
export function createRealisticLavender({ height = 1.15, lean = -0.04 } = {}) {
  const root = new THREE.Group();
  const { mesh: stem, curve } = createCurvedStem(height, lean, 0.03, 0.012, 0x7d9973);
  root.add(stem);

  const head = new THREE.Group();
  head.name = 'bloomHead';
  const floretGeom = createSculptedPetalGeometry({
    width: 0.055,
    length: 0.095,
    cupDepth: 0.03,
    bendBack: -0.01,
    segmentsW: 4,
    segmentsL: 5,
  });
  const matLight = createPetalMaterial('#C9B9E8', '#E9EAFB', 0.55);
  const matDeep = createPetalMaterial('#A891D6', '#C9B9E8', 0.55);

  const petals = [];
  for (let tier = 0; tier < 7; tier++) {
    const t = 0.62 + tier * 0.058;
    const pt = curve.getPoint(Math.min(1, t));
    const count = tier === 6 ? 3 : 5;
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2 + tier * 0.55;
      const floret = new THREE.Mesh(floretGeom, (tier + j) % 2 === 0 ? matLight : matDeep);
      floret.position.set(pt.x + Math.cos(a) * 0.022, pt.y, pt.z + Math.sin(a) * 0.022);
      floret.rotation.y = a;
      floret.rotation.x = 0.52;
      floret.userData.baseOpen = 0.52;
      head.add(floret);
      petals.push(floret);
    }
  }

  head.userData.petals = petals;
  root.add(head);
  root.userData.head = head;
  return root;
}

/**
 * Realistic 3D Baby's Breath (Gypsophila): Fine branching stems with tiny 5-petal pearlescent blossoms.
 */
export function createRealisticBabysBreath({ height = 0.95 } = {}) {
  const root = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x91ad88, roughness: 0.72 });
  const petalGeom = createSculptedPetalGeometry({
    width: 0.028,
    length: 0.048,
    cupDepth: 0.012,
    bendBack: 0.015,
    segmentsW: 3,
    segmentsL: 4,
  });
  const petalMat = createPetalMaterial('#F8FCFF', '#FFF5E9', 0.35);

  const branches = [
    [0, 0, 0],
    [-0.14, 0.25, 0.06],
    [0.15, 0.28, -0.05],
    [-0.08, 0.38, -0.1],
    [0.1, 0.35, 0.1],
    [0, 0.42, 0.02],
  ];

  const head = new THREE.Group();
  const petals = [];

  branches.slice(1).forEach(([bx, by, bz], bIdx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, height * 0.42, 0),
      new THREE.Vector3(bx * 0.5, height * 0.42 + by * 0.5, bz * 0.5),
      new THREE.Vector3(bx, height * 0.42 + by, bz),
    ]);
    const twig = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.006, 5, false), stemMat);
    root.add(twig);

    const blossom = new THREE.Group();
    blossom.position.set(bx, height * 0.42 + by, bz);
    for (let p = 0; p < 5; p++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (p / 5) * Math.PI * 2 + bIdx;
      const pm = new THREE.Mesh(petalGeom, petalMat);
      pm.rotation.x = 1.05;
      pm.userData.baseOpen = 1.05;
      pivot.add(pm);
      blossom.add(pivot);
      petals.push(pm);
    }
    head.add(blossom);
  });

  // Main base stem
  const { mesh: mainStem } = createCurvedStem(height * 0.45, 0.01, 0, 0.01, 0x91ad88);
  root.add(mainStem);

  head.userData.petals = petals;
  root.add(head);
  root.userData.head = head;
  return root;
}

/**
 * Carefully arranged 3D Virtual Bouquet tied with a pastel ribbon.
 */
export function createRealisticBouquet() {
  const bouquet = new THREE.Group();

  // Cream & blush layered wrapping cone sculpted smoothly
  const wrapBackGeom = new THREE.ConeGeometry(0.76, 1.55, 28, 1, true);
  wrapBackGeom.rotateX(Math.PI);
  const wrapBackMat = new THREE.MeshStandardMaterial({
    color: '#FFF5E9',
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const wrapBack = new THREE.Mesh(wrapBackGeom, wrapBackMat);
  wrapBack.position.y = -0.35;
  wrapBack.castShadow = true;
  bouquet.add(wrapBack);

  const wrapOuterGeom = new THREE.ConeGeometry(0.68, 1.28, 28, 1, true);
  wrapOuterGeom.rotateX(Math.PI);
  const wrapOuterMat = new THREE.MeshStandardMaterial({
    color: '#FBE6EE',
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const wrapOuter = new THREE.Mesh(wrapOuterGeom, wrapOuterMat);
  wrapOuter.position.set(0, -0.48, 0.02);
  bouquet.add(wrapOuter);

  // Pastel satin ribbon band + sculpted twin bow loops + flowing tails
  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, -0.45, 0);
  ribbonGroup.name = 'bouquetRibbon';

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: '#ECAFC3',
    roughness: 0.3,
    sheen: 0.8,
    sheenColor: new THREE.Color('#FFF5E9'),
    side: THREE.DoubleSide,
  });

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.036, 12, 32), ribbonMat);
  band.rotation.x = Math.PI / 2;
  ribbonGroup.add(band);

  [-1, 1].forEach((dir) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 10, 24), ribbonMat);
    loop.position.set(dir * 0.14, 0.03, 0.37);
    loop.rotation.z = dir * 0.35;
    loop.scale.set(1.25, 0.72, 0.65);
    ribbonGroup.add(loop);

    const tailGeom = createLeafGeometry({ width: 0.09, length: 0.42, arch: 0.06 });
    tailGeom.rotateX(Math.PI);
    const tail = new THREE.Mesh(tailGeom, ribbonMat);
    tail.position.set(dir * 0.06, -0.02, 0.38);
    tail.rotation.z = dir * -0.28;
    ribbonGroup.add(tail);
  });

  bouquet.add(ribbonGroup);

  // Arranged flowers inside bouquet
  const flowersGroup = new THREE.Group();
  flowersGroup.position.y = -0.35;

  const placements = [
    { fn: () => createRealisticRose({ color: '#ECAFC3', innerColor: '#D67B9B', height: 1.22 }), pos: [0, 0.12, 0.04], rot: [0.05, 0, 0] },
    { fn: () => createRealisticTulip({ color: '#F3B6C8', innerColor: '#FFE1EB', height: 1.25 }), pos: [-0.24, 0.08, 0.1], rot: [0.16, 0.3, 0.25] },
    { fn: () => createRealisticTulip({ color: '#FFB99E', innerColor: '#FFF5E9', height: 1.24 }), pos: [0.24, 0.08, 0.08], rot: [0.14, -0.3, -0.24] },
    { fn: () => createRealisticDaisy({ height: 1.15 }), pos: [-0.15, 0.04, 0.22], rot: [0.28, 0.2, 0.18] },
    { fn: () => createRealisticDaisy({ height: 1.15 }), pos: [0.18, 0.04, 0.21], rot: [0.26, -0.2, -0.18] },
    { fn: () => createRealisticLavender({ height: 1.3 }), pos: [-0.28, 0.1, -0.12], rot: [-0.15, 0.4, 0.28] },
    { fn: () => createRealisticLavender({ height: 1.3 }), pos: [0.28, 0.1, -0.12], rot: [-0.15, -0.4, -0.28] },
    { fn: () => createRealisticLavender({ height: 1.35 }), pos: [0, 0.16, -0.16], rot: [-0.2, 0, 0] },
    { fn: () => createRealisticBabysBreath({ height: 1.1 }), pos: [-0.16, 0.16, -0.02], rot: [0.05, 0.4, 0.14] },
    { fn: () => createRealisticBabysBreath({ height: 1.1 }), pos: [0.16, 0.16, -0.02], rot: [0.05, -0.4, -0.14] },
  ];

  placements.forEach((p) => {
    const f = p.fn();
    f.position.set(...p.pos);
    f.rotation.set(...p.rot);
    flowersGroup.add(f);
  });

  bouquet.add(flowersGroup);
  return bouquet;
}
