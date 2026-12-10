import { COLLECTIBLES } from '../data/collectibles';

export function getInventorySummary(collectedIds = []) {
  const owned = new Set(collectedIds);
  const items = COLLECTIBLES.map((item) => ({
    ...item,
    collected: owned.has(item.id),
  }));

  const flowers = items.filter((i) => i.category === 'flower');
  const keepsakes = items.filter((i) => i.category === 'keepsake');

  return {
    items,
    flowers,
    keepsakes,
    collectedCount: items.filter((i) => i.collected).length,
    totalCount: items.length,
  };
}
