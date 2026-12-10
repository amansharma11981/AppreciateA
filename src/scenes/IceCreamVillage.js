import * as THREE from 'three';
import { getWorldHeight } from './WorldTerrain';
import { createRealisticDaisy, createRealisticTulip, createWaffleTexture } from '../utils/threeHelpers';
import { createCherryTree } from './FlowerMeadow';

function createPastelCottage(wallColor = '#FFF5E9', roofColor = '#ECAFC3') {
  const house = new THREE.Group();
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.2, 2.8),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 })
  );
  walls.position.y = 1.1;
  walls.castShadow = true;
  walls.receiveShadow = true;
  house.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 1.55, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 })
  );
  roof.position.y = 2.95;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);

  // Door & glowing window
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.25, 0.08),
    new THREE.MeshStandardMaterial({ color: '#B58966', roughness: 0.8 })
  );
  door.position.set(0, 0.625, 1.41);
  const win = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.65, 0.08),
    new THREE.MeshStandardMaterial({ color: '#FFF3C4', emissive: '#FFE599', emissiveIntensity: 0.45 })
  );
  win.position.set(-0.95, 1.25, 1.41);
  house.add(door, win);
  return house;
}

function createCafeTable() {
  const table = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#F8FCFF', roughness: 0.65 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.07, 16), mat);
  top.position.y = 0.68;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.68, 8), mat);
  leg.position.y = 0.34;
  table.add(top, leg);

  [-0.82, 0.82].forEach((cx) => {
    const chair = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 12), new THREE.MeshStandardMaterial({ color: '#FFB99E', roughness: 0.7 }));
    chair.position.set(cx, 0.21, 0);
    table.add(chair);
  });
  return table;
}

function createShopkeeperPip() {
  const pip = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.68, 14),
    new THREE.MeshStandardMaterial({ color: '#A9D8F5', roughness: 0.65 })
  );
  body.position.y = 0.44;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 14),
    new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.65 })
  );
  head.position.y = 0.92;
  const hat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', roughness: 0.6 })
  );
  hat.position.y = 1.12;
  const arm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.04, 0.22, 4, 6),
    new THREE.MeshStandardMaterial({ color: '#FFF5E9' })
  );
  arm.position.set(0.24, 0.65, 0.05);
  arm.rotation.z = -0.6;
  pip.add(body, head, hat, arm);
  pip.userData = { arm };
  return pip;
}

export function buildIceCreamVillage(scene, quality, colliders) {
  // Village plaza paving circle around (24, 4)
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 32),
    new THREE.MeshStandardMaterial({ color: '#EFE8DE', roughness: 0.9 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(24, getWorldHeight(24, 4) + 0.03, 4);
  plaza.receiveShadow = quality !== 'low';
  scene.add(plaza);

  // Main Ice Cream Shop at (25.8, 2.0)
  const shop = new THREE.Group();
  const sy = getWorldHeight(25.8, 2.0);
  shop.position.set(25.8, sy, 2.0);
  shop.rotation.y = -0.75;

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.1, 1.5),
    new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.7 })
  );
  counter.position.y = 0.55;
  counter.castShadow = quality !== 'low';
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.14, 1.65),
    new THREE.MeshStandardMaterial({ color: '#C89E79', roughness: 0.75 })
  );
  counterTop.position.y = 1.14;
  shop.add(counter, counterTop);

  // Striped Awning
  for (let i = 0; i < 7; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.49, 0.09, 1.9),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#ECAFC3' : '#F8FCFF', roughness: 0.6 })
    );
    stripe.position.set(-1.47 + i * 0.49, 2.65, 0.12);
    stripe.rotation.x = 0.2;
    shop.add(stripe);
  }
  [-1.4, 1.4].forEach((px) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.55, 8),
      new THREE.MeshStandardMaterial({ color: '#C89E79' })
    );
    post.position.set(px, 1.9, -0.55);
    shop.add(post);
  });

  // Interactive 3D Ice Cream Cone on Counter
  const coneGroup = new THREE.Group();
  coneGroup.position.set(0.55, 1.48, 0.3);
  const coneMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.62, 18),
    new THREE.MeshStandardMaterial({ map: createWaffleTexture(), roughness: 0.78 })
  );
  coneMesh.rotation.x = Math.PI;
  const scoopMat = new THREE.MeshStandardMaterial({ color: '#F4A6B8', roughness: 0.55 });
  const scoopMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), scoopMat);
  scoopMesh.position.y = 0.38;
  coneGroup.add(coneMesh, scoopMesh);
  shop.add(coneGroup);

  // Shopkeeper Pip standing behind counter
  const pip = createShopkeeperPip();
  pip.position.set(-0.6, 0, -0.2);
  shop.add(pip);

  scene.add(shop);
  colliders.push({ x: 25.8, z: 2.0, r: 1.9 });

  // Pastel Village Cottages
  [
    { x: 29.5, z: 8.8, ry: -2.2, wall: '#FFF5E9', roof: '#A9D8F5' },
    { x: 21.5, z: -4.2, ry: 0.3, wall: '#F8FCFF', roof: '#C9B9E8' },
    { x: 29.8, z: -2.8, ry: -1.1, wall: '#FFEFE5', roof: '#ECAFC3' },
  ].forEach((c) => {
    const house = createPastelCottage(c.wall, c.roof);
    house.position.set(c.x, getWorldHeight(c.x, c.z), c.z);
    house.rotation.y = c.ry;
    scene.add(house);
    colliders.push({ x: c.x, z: c.z, r: 2.15 });
  });

  // Outdoor Seating Cafe Tables
  [
    [20.2, 6.2],
    [24.4, 8.6],
  ].forEach(([tx, tz]) => {
    const t = createCafeTable();
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 1.0 });
  });

  // Flower Pots with Realistic Daisies & Tulips
  [
    [21.6, 2.2],
    [26.8, 5.8],
  ].forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.38, 12),
      new THREE.MeshStandardMaterial({ color: '#DF9B84', roughness: 0.85 })
    );
    const py = getWorldHeight(px, pz);
    pot.position.set(px, py + 0.19, pz);
    const flower = idx === 0
      ? createRealisticTulip({ color: '#ECAFC3', innerColor: '#FFF5E9', height: 0.85 })
      : createRealisticDaisy({ height: 0.8 });
    flower.position.set(px, py + 0.34, pz);
    scene.add(pot, flower);
  });

  // Village Signboard near entrance (18.8, 2.5)
  const vSign = new THREE.Group();
  const vy = getWorldHeight(18.8, 2.5);
  vSign.position.set(18.8, vy, 2.5);
  vSign.rotation.y = -0.6;
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 1.25, 8),
    new THREE.MeshStandardMaterial({ color: '#9B7657' })
  );
  post.position.y = 0.62;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.56, 0.08),
    new THREE.MeshStandardMaterial({ color: '#FFB99E' })
  );
  board.position.y = 1.18;
  vSign.add(post, board);
  scene.add(vSign);
  colliders.push({ x: 18.8, z: 2.5, r: 0.45 });

  // Framing Trees
  [
    [19.5, 10.5, true],
    [31.5, 3.8, false],
  ].forEach(([tx, tz, bl]) => {
    const t = createCherryTree(bl);
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 0.8 });
  });

  return {
    scoopMesh,
    scoopMat,
    setFlavorColor(color) {
      scoopMat.color.set(color);
    },
    update(elapsed) {
      pip.userData.arm.rotation.z = -0.6 + Math.sin(elapsed * 3.2) * 0.28;
      scoopMesh.position.y = 0.38 + Math.sin(elapsed * 2.4) * 0.02;
    },
  };
}
