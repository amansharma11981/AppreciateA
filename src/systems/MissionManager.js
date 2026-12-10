import { MISSIONS } from '../data/missions';

export function getMissionById(missionId) {
  return MISSIONS.find((m) => m.id === missionId) || MISSIONS[0];
}

export function isMissionComplete(mission, objectives) {
  return mission.objectives.every((obj) => (objectives[obj.id] || 0) >= obj.target);
}

/**
 * Pure state transition when an objective increments or a collectible is picked up.
 * Prevents duplicate mission completion and returns newly completed / started mission events.
 */
export function advanceObjective(saveState, objectiveId, amount = 1, entityId = null, bonusItemIds = []) {
  // Prevent collecting the same world entity twice
  if (entityId && saveState.collectedEntityIds.includes(entityId)) {
    return { nextState: saveState, completedMission: null, nextMission: null };
  }

  const nextCollectedEntities = entityId
    ? [...saveState.collectedEntityIds, entityId]
    : saveState.collectedEntityIds;

  const nextObjectives = {
    ...saveState.objectives,
    [objectiveId]: (saveState.objectives[objectiveId] || 0) + amount,
  };

  let nextCollectedItems = [...saveState.collectedItems];
  bonusItemIds.forEach((id) => {
    if (id && !nextCollectedItems.includes(id)) {
      nextCollectedItems.push(id);
    }
  });

  let nextCompletedMissions = [...saveState.completedMissions];
  let nextUnlockedAreas = [...saveState.unlockedAreas];
  let nextCurrentMissionId = saveState.currentMissionId;
  let completedMission = null;
  let nextMission = null;

  // Check missions sequentially in order
  for (let i = 0; i < MISSIONS.length; i++) {
    const m = MISSIONS[i];
    if (nextCompletedMissions.includes(m.id)) continue;

    // Only allow active current mission (or earlier prerequisites) to complete
    if (m.id !== nextCurrentMissionId) break;

    if (isMissionComplete(m, nextObjectives)) {
      nextCompletedMissions.push(m.id);
      completedMission = m;

      m.rewardItems.forEach((itemId) => {
        if (!nextCollectedItems.includes(itemId)) {
          nextCollectedItems.push(itemId);
        }
      });

      if (m.unlocksArea && !nextUnlockedAreas.includes(m.unlocksArea)) {
        nextUnlockedAreas.push(m.unlocksArea);
      }

      if (i + 1 < MISSIONS.length) {
        nextMission = MISSIONS[i + 1];
        nextCurrentMissionId = nextMission.id;
      }
    } else {
      break;
    }
  }

  return {
    nextState: {
      ...saveState,
      objectives: nextObjectives,
      collectedItems: nextCollectedItems,
      collectedEntityIds: nextCollectedEntities,
      completedMissions: nextCompletedMissions,
      unlockedAreas: nextUnlockedAreas,
      currentMissionId: nextCurrentMissionId,
    },
    completedMission,
    nextMission,
  };
}
