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
    new THREE.ConeGeometry(2.65, 1.6, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 })
  );
  roof.position.y = 2.98;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.9, 0.45),
    new THREE.MeshStandardMaterial({ color: '#D6B7A6', roughness: 0.88 })
  );
  chimney.position.set(0.95, 3.25, -0.5);
  house.add(chimney);

  // Door & glowing window
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.25, 0.08),
    new THREE.MeshStandardMaterial({ color: '#A57956', roughness: 0.8 })
  );
  door.position.set(0, 0.625, 1.41);
  const win = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.68, 0.08),
    new THREE.MeshStandardMaterial({ color: '#FFF3C4', emissive: '#FFE099', emissiveIntensity: 0.55 })
  );
  win.position.set(-0.95, 1.25, 1.41);
  house.add(door, win);
  return house;
}

function createCafeTable() {
  const table = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#F8FCFF', roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.07, 18), mat);
  top.position.y = 0.68;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.68, 8), mat);
  leg.position.y = 0.34;
  table.add(top, leg);

  [-0.84, 0.84].forEach((cx) => {
    const chair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: '#FFB99E', roughness: 0.68 })
    );
    chair.position.set(cx, 0.21, 0);
    table.add(chair);
  });
  return table;
}

/**
 * Vintage-fantasy spoked carriage wheel for the Ice Cream Cart.
 */
function createSpokedWheel(radius = 0.42) {
  const wheel = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#A87751', roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#E0BA78', roughness: 0.35, metalness: 0.55 });

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 10, 24), woodMat);
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.035, 0.018, 8, 24),
    new THREE.MeshStandardMaterial({ color: '#4A4348', roughness: 0.85 })
  );
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 12), brassMat);
  hub.rotation.x = Math.PI / 2;

  wheel.add(rim, tire, hub);

  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, radius * 1.9, 6), woodMat);
    spoke.rotation.z = (i / 8) * Math.PI;
    wheel.add(spoke);
  }
  return wheel;
}

function createShopkeeperPip() {
  const pip = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#F6D3C1', roughness: 0.6 });
  const apronMat = new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#A9D8F5', roughness: 0.65 });

  const legs = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.16, 0.52, 12),
    new THREE.MeshStandardMaterial({ color: '#586A85', roughness: 0.78 })
  );
  legs.position.y = 0.26;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.48, 12), shirtMat);
  torso.position.y = 0.74;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.08), apronMat);
  apron.position.set(0, 0.62, 0.14);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skinMat);
  head.scale.set(0.95, 1.05, 0.95);
  head.position.y = 1.16;

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.15, 0.13, 14),
    new THREE.MeshStandardMaterial({ color: '#ECAFC3', roughness: 0.55 })
  );
  cap.position.y = 1.32;

  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 8), shirtMat);
  arm.position.set(0.23, 0.85, 0.04);
  arm.rotation.z = -0.65;

  pip.add(legs, torso, apron, head, cap, arm);
  pip.userData = { arm };
  return pip;
}

export function buildIceCreamVillage(scene, quality, colliders) {
  // Village plaza paving circle around (24, 4)
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 36),
    new THREE.MeshStandardMaterial({ color: '#EFE8DE', roughness: 0.9 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(24, getWorldHeight(24, 4) + 0.03, 4);
  plaza.receiveShadow = quality !== 'low';
  scene.add(plaza);

  // =========================================================
  // REALISTIC VINTAGE-FANTASY ICE CREAM CART AT (25.8, 2.0)
  // =========================================================
  const shop = new THREE.Group();
  const sy = getWorldHeight(25.8, 2.0);
  shop.position.set(25.8, sy, 2.0);
  shop.rotation.y = -0.75;

  const creamWood = new THREE.MeshStandardMaterial({ color: '#FFF5E9', roughness: 0.65 });
  const trimWood = new THREE.MeshStandardMaterial({ color: '#C6966E', roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#DFB672', roughness: 0.35, metalness: 0.55 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#EBF8FF',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.9,
  });

  // Cart Chassis & Spoked Wheels
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.96, 1.5), creamWood);
  cartBody.position.y = 0.78;
  cartBody.castShadow = quality !== 'low';
  shop.add(cartBody);

  // Decorative wood paneling trim
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.14, 1.62), trimWood);
  baseTrim.position.y = 0.34;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 1.72), trimWood);
  counterTop.position.y = 1.28;
  counterTop.castShadow = quality !== 'low';
  shop.add(baseTrim, counterTop);

  // Spoked Carriage Wheels (left & right + rear caster)
  [-1.15, 1.15].forEach((wx) => {
    const wFront = createSpokedWheel(0.38);
    wFront.position.set(wx, 0.38, 0.8);
    const wBack = createSpokedWheel(0.38);
    wBack.position.set(wx, 0.38, -0.8);
    shop.add(wFront, wBack);
  });

  // Brass Push Handlebar
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.1, 10), brassMat);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(-1.92, 1.15, 0);
  [-0.45, 0.45].forEach((hz) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), brassMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-1.72, 1.15, hz);
    shop.add(arm);
  });
  shop.add(handleBar);

  // Glass Display Case with 4 Realistic Ice Cream Tubs Inside
  const displayCase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.82), glassMat);
  displayCase.position.set(-0.48, 1.62, 0.25);
  shop.add(displayCase);

  const tubColors = ['#F4A6B8', '#FFF5E4', '#7A5042', '#9CBCE8'];
  tubColors.forEach((col, i) => {
    const tub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.18, 14),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.45, roughness: 0.35 })
    );
    tub.position.set(-1.05 + i * 0.38, 1.44, 0.25);
    const gelato = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
    );
    gelato.position.set(-1.05 + i * 0.38, 1.52, 0.25);
    shop.add(tub, gelato);
  });

  // Brass Canopy Support Poles + Striped Scalloped Awning + Warm Fairy Bulbs
  [
    [-1.48, -0.64],
    [1.48, -0.64],
    [-1.48, 0.64],
    [1.48, 0.64],
  ].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.55, 10), brassMat);
    pole.position.set(px, 2.08, pz);
    shop.add(pole);
  });

  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 2.86, 0);
  for (let i = 0; i < 8; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.09, 2.05),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#ECAFC3' : '#FFFDF9',
        roughness: 0.62,
      })
    );
    stripe.position.set(-1.58 + i * 0.45, 0, 0);
    stripe.rotation.x = 0.08;
    awningGroup.add(stripe);

    // Scallop trim + warm bistro bulb
    const scallop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#ECAFC3' : '#FFFDF9', roughness: 0.6 })
    );
    scallop.rotation.x = Math.PI / 2;
    scallop.position.set(-1.58 + i * 0.45, -0.1, 1.02);
    awningGroup.add(scallop);

    if (i % 2 === 0) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#FFF4D0', emissive: '#FFD080', emissiveIntensity: 1.2 })
      );
      bulb.position.set(-1.58 + i * 0.45, -0.16, 1.04);
      awningGroup.add(bulb);
    }
  }
  shop.add(awningGroup);

  const cartLight = new THREE.PointLight('#FFE2B8', 1.1, 8);
  cartLight.position.set(0, 2.4, 0.8);
  shop.add(cartLight);

  // Detailed Interactive Showcase Cone on Counter (Right Side)
  const coneGroup = new THREE.Group();
  coneGroup.position.set(0.95, 1.66, 0.26);

  const holder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.2, 0.14, 14),
    brassMat
  );
  holder.position.y = -0.25;
  coneGroup.add(holder);

  const coneMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.64, 20),
    new THREE.MeshStandardMaterial({ map: createWaffleTexture(), roughness: 0.76 })
  );
  coneMesh.rotation.x = Math.PI;
  const scoopMat = new THREE.MeshStandardMaterial({ color: '#F4A6B8', roughness: 0.52 });
  const scoopMesh = new THREE.Group();
  scoopMesh.position.y = 0.36;

  const scoopSphere = new THREE.Mesh(new THREE.SphereGeometry(0.26, 22, 18), scoopMat);
  const scoopSkirt = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 20), scoopMat);
  scoopSkirt.rotation.x = Math.PI / 2;
  scoopSkirt.position.y = -0.12;
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#C94B6A', roughness: 0.28 })
  );
  cherry.position.set(0, 0.25, 0);
  const waferStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8),
    new THREE.MeshStandardMaterial({ color: '#D7A36B', roughness: 0.72 })
  );
  waferStick.position.set(0.12, 0.2, -0.05);
  waferStick.rotation.z = -0.35;

  scoopMesh.add(scoopSphere, scoopSkirt, cherry, waferStick);
  coneGroup.add(coneMesh, scoopMesh);
  shop.add(coneGroup);

  // Shopkeeper Pip standing beside the cart
  const pip = createShopkeeperPip();
  pip.position.set(-0.2, 0, -1.15);
  shop.add(pip);

  scene.add(shop);
  colliders.push({ x: 25.8, z: 2.0, r: 2.05 });

  // Pastel Village Cottages
  [
    { x: 29.8, z: 9.0, ry: -2.2, wall: '#FFF5E9', roof: '#A9D8F5' },
    { x: 21.5, z: -4.4, ry: 0.3, wall: '#F8FCFF', roof: '#C9B9E8' },
    { x: 30.2, z: -3.0, ry: -1.1, wall: '#FFEFE5', roof: '#ECAFC3' },
  ].forEach((c) => {
    const house = createPastelCottage(c.wall, c.roof);
    house.position.set(c.x, getWorldHeight(c.x, c.z), c.z);
    house.rotation.y = c.ry;
    scene.add(house);
    colliders.push({ x: c.x, z: c.z, r: 2.15 });
  });

  // Outdoor Seating Cafe Tables
  [
    [20.2, 6.4],
    [24.4, 8.8],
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
    const flower =
      idx === 0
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
      pip.userData.arm.rotation.z = -0.65 + Math.sin(elapsed * 3.0) * 0.28;
      scoopMesh.position.y = 0.36 + Math.sin(elapsed * 2.4) * 0.02;
    },
  };
}
