import * as THREE from 'three';
import { createWorldTerrainAndPaths, getWorldHeight } from './WorldTerrain';
import { buildFlowerMeadow } from './FlowerMeadow';
import { buildIceCreamVillage } from './IceCreamVillage';
import { buildSunsetHill } from './SunsetHill';
import { buildMoonlightLake } from './MoonlightLake';
import { buildSecretGarden } from './SecretGarden';
import { createCuteCharacterMesh } from '../systems/PlayerController';
import { EnvironmentManager } from '../systems/EnvironmentManager';
import { createSoftGlowTexture } from '../utils/threeHelpers';

export function buildWorldScene(scene, quality = 'medium') {
  const windUniforms = { uTime: { value: 0 } };
  const colliders = [];

  const envManager = new EnvironmentManager(scene, quality);
  createWorldTerrainAndPaths(scene, quality);

  const meadow = buildFlowerMeadow(scene, quality, windUniforms, colliders);
  const village = buildIceCreamVillage(scene, quality, colliders);
  const sunset = buildSunsetHill(scene, quality, colliders);
  const moonlight = buildMoonlightLake(scene, quality, colliders);
  const secret = buildSecretGarden(scene, quality, colliders);

  // World Fireflies
  const fireflyCount = quality === 'low' ? 35 : quality === 'medium' ? 75 : 120;
  const ffyGeom = new THREE.BufferGeometry();
  const ffyPos = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    const fx = (Math.random() - 0.5) * 68;
    const fz = (Math.random() - 0.5) * 68;
    ffyPos[i * 3] = fx;
    ffyPos[i * 3 + 1] = getWorldHeight(fx, fz) + 0.9 + Math.random() * 2.6;
    ffyPos[i * 3 + 2] = fz;
  }
  ffyGeom.setAttribute('position', new THREE.BufferAttribute(ffyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: createSoftGlowTexture('rgba(255, 240, 175, 1)', 'rgba(255, 240, 175, 0)'),
    size: 0.36,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(ffyGeom, fireflyMat);
  scene.add(fireflies);

  // Floating Quest Beacon above current mission target
  const questBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshBasicMaterial({ color: '#FFE082', transparent: true, opacity: 0.88 })
  );
  scene.add(questBeacon);

  // Player character mesh
  const playerMesh = createCuteCharacterMesh();
  scene.add(playerMesh);

  // All interactive objects registered for InteractionManager
  const interactables = [
    // Mission 01 — Flower Meadow
    {
      id: 'welcome_sign_entity',
      type: 'dialogue',
      dialogueKey: 'welcome_sign',
      objectiveId: 'welcome_sign',
      oneShot: false,
      label: 'Read Welcome Sign',
      x: 2.2,
      z: 11.2,
      radius: 2.5,
    },
    {
      id: 'meadow_fountain_entity',
      type: 'dialogue',
      dialogueKey: 'fountain',
      oneShot: false,
      label: 'Inspect Fountain',
      x: 0,
      z: 6,
      radius: 2.8,
    },
    ...meadow.collectibleFlowers.map((cf) => ({
      id: cf.id,
      type: 'collect_flower',
      itemId: cf.itemId,
      objectiveId: 'meadow_flowers',
      oneShot: true,
      label: `Collect ${cf.label}`,
      x: cf.x,
      z: cf.z,
      radius: 2.2,
    })),

    // Mission 02 — Ice Cream Village
    {
      id: 'village_sign_entity',
      type: 'dialogue',
      dialogueKey: 'village_sign',
      oneShot: false,
      label: 'Read Village Sign',
      x: 18.8,
      z: 2.5,
      radius: 2.4,
    },
    {
      id: 'icecream_shop_entity',
      type: 'icecream_shop',
      requiredArea: 'village',
      oneShot: false,
      label: 'Talk to Pip at Ice Cream Shop',
      x: 25.8,
      z: 2.0,
      radius: 3.4,
    },

    // Mission 03 — Sunset Hill
    ...sunset.stars.map((s) => ({
      id: s.id,
      type: 'collect_star',
      objectiveId: 'sunset_stars',
      requiredArea: 'sunset',
      oneShot: true,
      label: `Collect ${s.label}`,
      x: s.x,
      z: s.z,
      radius: 2.2,
    })),
    {
      id: 'sunset_viewpoint_entity',
      type: 'sunset_viewpoint',
      objectiveId: 'sunset_viewpoint',
      requiredArea: 'sunset',
      oneShot: false,
      label: 'Admire the Sunset Viewpoint',
      x: 0,
      z: -25.5,
      radius: 3.6,
    },

    // Mission 04 — Moonlight Lake
    ...moonlight.fireflies.map((f) => ({
      id: f.id,
      type: 'collect_firefly',
      objectiveId: 'fireflies',
      requiredArea: 'moonlight',
      oneShot: true,
      label: `Catch ${f.label}`,
      x: f.x,
      z: f.z,
      radius: 2.4,
    })),
    {
      id: 'moonstone_entity',
      type: 'moonstone',
      objectiveId: 'moonstone',
      requiredArea: 'moonlight',
      oneShot: false,
      label: 'Touch Glowing Moonstone',
      x: -32.5,
      z: 4.0,
      radius: 2.6,
    },

    // Mission 05 — Secret Garden
    {
      id: 'secret_arch_entity',
      type: 'secret_arch',
      objectiveId: 'flower_arch',
      requiredArea: 'secret',
      oneShot: true,
      label: 'Step through Flower Arch',
      x: 0,
      z: 20.6,
      radius: 2.8,
    },
    {
      id: 'magical_flower_entity',
      type: 'magical_flower',
      itemId: 'magical_flower',
      objectiveId: 'magical_flower',
      requiredArea: 'secret',
      oneShot: true,
      label: 'Collect Magical Flower',
      x: -4.2,
      z: 27.5,
      radius: 2.5,
    },
    {
      id: 'secret_letter_entity',
      type: 'secret_letter',
      requiredArea: 'secret',
      oneShot: false,
      label: 'Read Secret Letter',
      x: 4.5,
      z: 27.5,
      radius: 2.4,
    },
    {
      id: 'gift_box_entity',
      type: 'gift_box',
      objectiveId: 'open_gift_box',
      requiredArea: 'secret',
      oneShot: true,
      label: 'Open Special Gift Box',
      x: 0,
      z: 34.8,
      radius: 2.8,
    },
  ];

  function getQuestMarkerTarget(saveState) {
    const m = saveState.currentMissionId;
    const obj = saveState.objectives;
    if (m === 'mission_01') {
      if ((obj.welcome_sign || 0) < 1) return { x: 2.2, z: 11.2 };
      const nextFlower = meadow.collectibleFlowers.find((f) => !saveState.collectedEntityIds.includes(f.id));
      if (nextFlower) return { x: nextFlower.x, z: nextFlower.z };
    }
    if (m === 'mission_02') return { x: 25.8, z: 2.0 };
    if (m === 'mission_03') {
      const nextStar = sunset.stars.find((s) => !saveState.collectedEntityIds.includes(s.id));
      if (nextStar && (obj.sunset_stars || 0) < 3) return { x: nextStar.x, z: nextStar.z };
      return { x: 0, z: -25.5 };
    }
    if (m === 'mission_04') {
      const nextFly = moonlight.fireflies.find((f) => !saveState.collectedEntityIds.includes(f.id));
      if (nextFly && (obj.fireflies || 0) < 5) return { x: nextFly.x, z: nextFly.z };
      return { x: -32.5, z: 4.0 };
    }
    if (m === 'mission_05') {
      if ((obj.flower_arch || 0) < 1) return { x: 0, z: 20.6 };
      if ((obj.magical_flower || 0) < 1) return { x: -4.2, z: 27.5 };
      if ((obj.secret_letter || 0) < 1) return { x: 4.5, z: 27.5 };
      return { x: 0, z: 34.8 };
    }
    return null;
  }

  return {
    playerMesh,
    colliders,
    interactables,
    envManager,
    village,
    moonlight,
    secret,
    fireflyMat,
    setAtmosphere(modeKey) {
      envManager.transitionTo(modeKey, [moonlight.waterUniforms], fireflyMat);
    },
    update(dt, elapsed, playerPos, saveState) {
      windUniforms.uTime.value = elapsed;
      envManager.update(dt);
      meadow.update(dt, elapsed, playerPos, saveState.collectedEntityIds);
      village.update(elapsed);
      sunset.update(elapsed, saveState.collectedEntityIds);
      moonlight.update(elapsed, saveState.collectedEntityIds);
      secret.update(
        elapsed,
        saveState.unlockedAreas.includes('secret'),
        saveState.collectedEntityIds,
        saveState.collectedItems
      );
      fireflies.rotation.y = elapsed * 0.02;

      const markerTarget = getQuestMarkerTarget(saveState);
      if (markerTarget && !saveState.completedMissions.includes('mission_05')) {
        questBeacon.visible = true;
        questBeacon.position.set(
          markerTarget.x,
          getWorldHeight(markerTarget.x, markerTarget.z) + 2.35 + Math.sin(elapsed * 3) * 0.16,
          markerTarget.z
        );
        questBeacon.rotation.y = elapsed * 1.5;
      } else {
        questBeacon.visible = false;
      }
    },
  };
}
