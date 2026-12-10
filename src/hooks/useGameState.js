import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearGameSave,
  getDefaultSaveState,
  loadGameSave,
  writeGameSave,
} from '../systems/SaveManager';
import { advanceObjective, getMissionById } from '../systems/MissionManager';
import { audioManager } from '../systems/AudioManager';
import { isMobileDevice } from '../utils/webgl';

export function useGameState() {
  const [saveState, setSaveState] = useState(() => {
    const existing = loadGameSave();
    if (existing) return existing;
    const fresh = getDefaultSaveState();
    fresh.settings.quality = isMobileDevice() ? 'low' : 'medium';
    return fresh;
  });

  const [hasSavedProgress, setHasSavedProgress] = useState(() => {
    const existing = loadGameSave();
    return !!(existing && existing.started);
  });

  const [screen, setScreen] = useState('menu'); // 'menu' | 'playing'
  const [currentArea, setCurrentArea] = useState('meadow');
  const [activeOverlay, setActiveOverlay] = useState(null); // null | 'journal' | 'inventory' | 'pause' | 'howToPlay' | 'settings' | 'secretLetter' | 'ending'
  const [dialogueQueue, setDialogueQueue] = useState([]);
  const [iceCreamShopOpen, setIceCreamShopOpen] = useState(false);
  const [questBanner, setQuestBanner] = useState(null); // { type: 'start' | 'complete', mission }
  const [nearbyInteractable, setNearbyInteractable] = useState(null);
  const [playerCoords, setPlayerCoords] = useState({ x: 0, z: 12.5, yaw: Math.PI });
  const [cinematicEvent, setCinematicEvent] = useState(null); // { id, type }

  const saveRef = useRef(saveState);
  useEffect(() => {
    saveRef.current = saveState;
    writeGameSave(saveState);
    setHasSavedProgress(!!saveState.started);
    audioManager.setSettings({
      musicEnabled: saveState.settings.musicEnabled,
      sfxEnabled: saveState.settings.sfxEnabled,
    });
  }, [saveState]);

  useEffect(() => {
    audioManager.setArea(currentArea);
  }, [currentArea]);

  const showBanner = useCallback((type, mission) => {
    setQuestBanner({ type, mission, key: `${type}-${mission.id}-${Date.now()}` });
    setTimeout(() => {
      setQuestBanner((curr) => (curr?.mission?.id === mission.id && curr?.type === type ? null : curr));
    }, 4200);
  }, []);

  const startNewAdventure = useCallback(() => {
    const prevSettings = saveRef.current.settings;
    const fresh = getDefaultSaveState();
    fresh.started = true;
    fresh.settings = prevSettings;
    setSaveState(fresh);
    setCurrentArea('meadow');
    setActiveOverlay(null);
    setScreen('playing');
    audioManager.unlock();
    setCinematicEvent({ type: 'welcome', id: Date.now() });
  }, []);

  const continueAdventure = useCallback(() => {
    setSaveState((prev) => ({ ...prev, started: true }));
    setActiveOverlay(null);
    setScreen('playing');
    audioManager.unlock();
    showBanner('start', getMissionById(saveRef.current.currentMissionId));
  }, [showBanner]);

  const resetProgress = useCallback(() => {
    const prevSettings = saveRef.current.settings;
    clearGameSave();
    const fresh = getDefaultSaveState();
    fresh.settings = prevSettings;
    setSaveState(fresh);
    setHasSavedProgress(false);
    setCurrentArea('meadow');
    setActiveOverlay(null);
    setScreen('menu');
  }, []);

  const updateSettings = useCallback((patch) => {
    setSaveState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const savePlayerPosition = useCallback((pos) => {
    setPlayerCoords(pos);
    setSaveState((prev) => ({
      ...prev,
      playerPosition: pos,
    }));
  }, []);

  const triggerObjective = useCallback(
    (objectiveId, amount = 1, entityId = null, bonusItemIds = []) => {
      const current = saveRef.current;
      const { nextState, completedMission, nextMission } = advanceObjective(
        current,
        objectiveId,
        amount,
        entityId,
        bonusItemIds
      );
      setSaveState(nextState);

      if (completedMission) {
        audioManager.playQuestComplete();
        showBanner('complete', completedMission);
        if (nextMission) {
          setTimeout(() => showBanner('start', nextMission), 3200);
        }
      } else {
        audioManager.playCollect();
      }
      return { completedMission, nextMission };
    },
    [showBanner]
  );

  const selectFlavor = useCallback(
    (flavor) => {
      audioManager.playScoop();
      setSaveState((prev) => ({
        ...prev,
        selectedFlavor: flavor.id,
      }));
      triggerObjective('visit_shop', 1, 'visit_shop_done');
      triggerObjective('choose_flavor', 1, 'choose_flavor_done');
      setIceCreamShopOpen(false);
      setDialogueQueue([
        {
          speaker: 'Pip (Shopkeeper)',
          emoji: flavor.emoji,
          text: flavor.dialogue,
        },
      ]);
    },
    [triggerObjective]
  );

  const activeMission = getMissionById(saveState.currentMissionId);

  return {
    saveState,
    hasSavedProgress,
    screen,
    setScreen,
    currentArea,
    setCurrentArea,
    activeOverlay,
    setActiveOverlay,
    dialogueQueue,
    setDialogueQueue,
    iceCreamShopOpen,
    setIceCreamShopOpen,
    questBanner,
    showBanner,
    nearbyInteractable,
    setNearbyInteractable,
    playerCoords,
    savePlayerPosition,
    cinematicEvent,
    setCinematicEvent,
    activeMission,
    startNewAdventure,
    continueAdventure,
    resetProgress,
    updateSettings,
    triggerObjective,
    selectFlavor,
  };
}
