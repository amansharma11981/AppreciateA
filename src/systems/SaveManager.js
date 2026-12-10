const SAVE_KEY = 'amishas_little_world_save_v1';

export function getDefaultSaveState() {
  return {
    started: false,
    completedMissions: [],
    currentMissionId: 'mission_01',
    objectives: {
      welcome_sign: 0,
      meadow_flowers: 0,
      visit_shop: 0,
      choose_flavor: 0,
      sunset_stars: 0,
      sunset_viewpoint: 0,
      fireflies: 0,
      cross_bridge: 0,
      moonstone: 0,
      flower_arch: 0,
      magical_flower: 0,
      secret_letter: 0,
      open_gift_box: 0,
    },
    collectedItems: [],
    collectedEntityIds: [],
    unlockedAreas: ['meadow'],
    selectedFlavor: 'strawberry',
    playerPosition: { x: 0, z: 12.5, yaw: Math.PI },
    settings: {
      quality: 'medium',
      musicEnabled: true,
      sfxEnabled: true,
      petalsEnabled: true,
    },
  };
}

export function loadGameSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = getDefaultSaveState();
    return {
      ...base,
      ...parsed,
      objectives: { ...base.objectives, ...(parsed.objectives || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      playerPosition: { ...base.playerPosition, ...(parsed.playerPosition || {}) },
    };
  } catch {
    return null;
  }
}

export function writeGameSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearGameSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}
