import * as THREE from 'three';
import { getWorldHeight } from './WorldTerrain';
import { createSoftGlowTexture } from '../utils/threeHelpers';
import { createBench, createCherryTree } from './FlowerMeadow';

export function buildMoonlightLake(scene, quality, colliders) {
  const waterUniforms = {
    uTime: { value: 0 },
    uWaterColor: { value: new THREE.Color('#5B9FC7') },
    uMoonGlow: { value: 0.25 },
  };

  // Reflective Lake Surface at (-25.5, 4) with multi-wave ripples & shimmering moon-path reflection
  const lakeGeom = new THREE.CircleGeometry(6.1, 56);
  lakeGeom.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uWaterColor;
      uniform float uMoonGlow;
      varying vec2 vUv;

      void main() {
        vec2 c = vUv - 0.5;
        float dist = length(c);

        // Multi-directional natural surface ripples
        float w1 = sin(c.x * 46.0 + uTime * 1.7 + sin(c.y * 20.0)) * 0.5 + 0.5;
        float w2 = cos(c.y * 54.0 - uTime * 2.1 + cos(c.x * 18.0)) * 0.5 + 0.5;
        float ring = sin(dist * 34.0 - uTime * 1.9) * 0.5 + 0.5;
        float waveMix = (w1 * 0.4 + w2 * 0.4 + ring * 0.2);

        // Elongated shimmering moonlight / sunset reflection path across ripples
        float pathX = abs(c.x + 0.03 + sin(c.y * 18.0 + uTime * 1.5) * 0.025);
        float moonColumn = smoothstep(0.16, 0.0, pathX) * smoothstep(0.48, 0.05, abs(c.y));
        float sparkle = pow(waveMix, 4.0) * moonColumn * uMoonGlow;

        vec3 highlightCol = mix(vec3(1.0, 0.86, 0.72), vec3(0.91, 0.92, 1.0), uMoonGlow);
        vec3 col = uWaterColor + vec3(0.06, 0.1, 0.16) * waveMix * 0.35;
        col += highlightCol * (moonColumn * 0.28 * uMoonGlow + sparkle * 1.15);

        float alpha = smoothstep(0.5, 0.43, dist) * 0.92;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const lakeMesh = new THREE.Mesh(lakeGeom, lakeMat);
  lakeMesh.position.set(-25.5, -0.32, 4);
  scene.add(lakeMesh);

  // Two water colliders north & south of the wooden bridge so player walks across bridge cleanly
  colliders.push({ x: -25.5, z: 8.3, r: 2.8 }, { x: -25.5, z: -0.3, r: 2.8 });

  // Natural Smooth Shore Rocks around Moonlight Lake
  const rockMat = new THREE.MeshStandardMaterial({ color: '#8F969E', roughness: 0.9, flatShading: true });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rx = -25.5 + Math.cos(a) * 6.0;
    const rz = 4 + Math.sin(a) * 6.0;
    // Skip bridge entry openings
    if (Math.abs(rz - 4) < 1.8) continue;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.14, 0), rockMat);
    rock.position.set(rx, getWorldHeight(rx, rz) + 0.1, rz);
    rock.scale.set(1.2, 0.65, 1.0);
    rock.rotation.y = a;
    scene.add(rock);
  }

  // Walkable Arched Wooden Bridge spanning x in [-30.6, -20.4], z in [2.7, 5.3]
  const bridge = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#A97E5C', roughness: 0.85 });
  const plankCount = 16;
  for (let i = 0; i < plankCount; i++) {
    const t = (i + 0.5) / plankCount;
    const px = -30.6 + t * 10.2;
    const py = 0.22 + Math.sin(t * Math.PI) * 0.42;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 2.6), woodMat);
    plank.position.set(px, py, 4);
    plank.castShadow = quality !== 'low';
    plank.receiveShadow = quality !== 'low';
    bridge.add(plank);
  }

  // Bridge posts + warm fairy lantern caps
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#FFF3CC',
    emissive: '#FFE099',
    emissiveIntensity: 0.85,
  });
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    const px = -30.4 + t * 9.8;
    const py = 0.25 + Math.sin(t * Math.PI) * 0.42;
    [2.75, 5.25].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.92, 8), woodMat);
      post.position.set(px, py + 0.46, pz);
      bridge.add(post);
      if (i === 0 || i === 2 || i === 4) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), lanternMat);
        cap.position.set(px, py + 0.96, pz);
        bridge.add(cap);
      }
    });
  }
  scene.add(bridge);

  // Quiet Resting Bench on West Shore
  const bench = createBench();
  bench.position.set(-32.2, getWorldHeight(-32.2, 7.2), 7.2);
  bench.rotation.y = 1.9;
  scene.add(bench);
  colliders.push({ x: -32.2, z: 7.2, r: 0.95 });

  // Glowing Moonstone Pedestal across the bridge at (-32.5, 4.0)
  const my = getWorldHeight(-32.5, 4.0);
  const moonPedestal = new THREE.Group();
  moonPedestal.position.set(-32.5, my, 4.0);

  const stone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.6, 0.78, 14),
    new THREE.MeshStandardMaterial({ color: '#D3D7E8', roughness: 0.78 })
  );
  stone.position.y = 0.39;
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.4, 0),
    new THREE.MeshStandardMaterial({
      color: '#E9EAFB',
      emissive: '#A8B5FF',
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  crystal.position.y = 1.28;
  const crystalGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(233, 234, 251, 0.95)', 'rgba(201, 185, 232, 0)'),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  crystalGlow.position.y = 1.28;
  crystalGlow.scale.set(2.3, 2.3, 1);

  const moonLightPoint = new THREE.PointLight('#C9D6FF', 1.4, 12);
  moonLightPoint.position.y = 1.5;
  moonPedestal.add(stone, crystal, crystalGlow, moonLightPoint);
  scene.add(moonPedestal);
  colliders.push({ x: -32.5, z: 4.0, r: 0.65 });

  // Shoreline Trees
  [
    [-19.5, 10.2, false],
    [-28.5, -3.5, true],
    [-31.2, 11.0, false],
  ].forEach(([tx, tz, bl]) => {
    const t = createCherryTree(bl);
    t.position.set(tx, getWorldHeight(tx, tz), tz);
    scene.add(t);
    colliders.push({ x: tx, z: tz, r: 0.8 });
  });

  // 5 Collectible Glowing Fireflies (Mission 04)
  const fTex = createSoftGlowTexture('rgba(255, 245, 185, 1)', 'rgba(255, 240, 160, 0)');
  const fireflies = [
    { id: 'firefly_1', x: -19.2, z: 5.8, label: 'Lake Firefly #1' },
    { id: 'firefly_2', x: -21.2, z: 1.5, label: 'Lake Firefly #2' },
    { id: 'firefly_3', x: -25.5, z: 4.0, label: 'Bridge Firefly #3' },
    { id: 'firefly_4', x: -29.8, z: 6.8, label: 'Shore Firefly #4' },
    { id: 'firefly_5', x: -31.2, z: 1.8, label: 'Moonlight Firefly #5' },
  ].map((f, idx) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: fTex, transparent: true, opacity: 0.95, depthWrite: false })
    );
    sprite.scale.set(0.9, 0.9, 1);
    sprite.position.set(f.x, getWorldHeight(f.x, f.z) + 1.05, f.z);
    scene.add(sprite);
    return { ...f, sprite, phase: idx * 1.3 };
  });

  return {
    waterUniforms,
    fireflies,
    crystal,
    update(elapsed, collectedEntityIds) {
      waterUniforms.uTime.value = elapsed;
      crystal.rotation.y = elapsed * 0.9;
      crystal.position.y = 1.28 + Math.sin(elapsed * 2) * 0.1;

      const done = new Set(collectedEntityIds);
      fireflies.forEach((f) => {
        const collected = done.has(f.id);
        f.sprite.visible = !collected;
        if (!collected) {
          f.sprite.position.y =
            getWorldHeight(f.x, f.z) + 1.05 + Math.sin(elapsed * 2.8 + f.phase) * 0.22;
        }
      });
    },
  };
}
