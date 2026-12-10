export class InteractionManager {
  constructor() {
    this.interactables = [];
  }

  setInteractables(list) {
    this.interactables = list;
  }

  findNearest(playerPos, saveState) {
    const collectedEntities = new Set(saveState.collectedEntityIds || []);
    const unlocked = new Set(saveState.unlockedAreas || ['meadow']);

    let nearest = null;
    let bestDist = Infinity;

    for (let i = 0; i < this.interactables.length; i++) {
      const item = this.interactables[i];
      if (item.oneShot && collectedEntities.has(item.id)) continue;
      if (item.requiredArea && !unlocked.has(item.requiredArea)) continue;

      const dist = Math.hypot(playerPos.x - item.x, playerPos.z - item.z);
      if (dist <= item.radius && dist < bestDist) {
        bestDist = dist;
        nearest = item;
      }
    }

    return nearest;
  }
}
