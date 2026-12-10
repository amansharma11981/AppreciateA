import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useGameState } from './hooks/useGameState';
import { AREA_DIALOGUES, WELCOME_DIALOGUE } from './data/dialogues';
import { COLLECTIBLE_MAP } from './data/collectibles';
import { supportsWebGL } from './utils/webgl';
import { audioManager } from './systems/AudioManager';

import SakuraController from './components/SakuraController';
import LoadingScreen from './components/game/LoadingScreen';
import GameCanvas from './components/game/GameCanvas';
import MainMenu from './components/game/MainMenu';
import GameHUD from './components/game/GameHUD';
import DialogueBox from './components/game/DialogueBox';
import MissionJournal from './components/game/MissionJournal';
import Inventory from './components/game/Inventory';
import PauseMenu from './components/game/PauseMenu';
import EndingModal from './components/game/EndingModal';
import WebGLFallback from './components/game/WebGLFallback';

export default function App() {
  const {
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
  } = useGameState();

  const [hasWebGL] = useState(() => supportsWebGL());
  const [worldLoaded, setWorldLoaded] = useState(false);
  const joystickRef = useRef({ x: 0, y: 0 });

  const handleStartNew = () => {
    startNewAdventure();
    setDialogueQueue(WELCOME_DIALOGUE);
  };

  const handleAdvanceDialogue = () => {
    audioManager.playClick();
    setDialogueQueue((prev) => {
      const rest = prev.slice(1);
      if (rest.length === 0 && saveState.completedMissions.length === 0 && (saveState.objectives.welcome_sign || 0) === 0) {
        showBanner('start', activeMission);
      }
      return rest;
    });
  };

  const handleInteract = useCallback(
    (item) => {
      if (!item) return;

      if (item.type === 'dialogue') {
        audioManager.playClick();
        if (item.objectiveId) {
          triggerObjective(item.objectiveId, 1, item.id);
        }
        const dlg = AREA_DIALOGUES[item.dialogueKey];
        if (dlg) setDialogueQueue([dlg]);
      } else if (item.type === 'collect_flower') {
        const meta = COLLECTIBLE_MAP[item.itemId];
        triggerObjective(item.objectiveId, 1, item.id, [item.itemId]);
        if (meta) {
          setDialogueQueue([
            {
              speaker: meta.name,
              emoji: meta.emoji,
              text: `Collected ${meta.name}! “${meta.flowerNote}”`,
            },
          ]);
        }
      } else if (item.type === 'icecream_shop') {
        audioManager.playClick();
        triggerObjective('visit_shop', 1, 'visit_shop_done');
        setIceCreamShopOpen(true);
      } else if (item.type === 'collect_star') {
        triggerObjective(item.objectiveId, 1, item.id);
        setDialogueQueue([
          {
            speaker: 'Sunset Star',
            emoji: '✨',
            text: 'You found a glowing Sunset Star! Keep climbing toward the viewpoint.',
          },
        ]);
      } else if (item.type === 'sunset_viewpoint') {
        setCinematicEvent({ type: 'sunset', id: Date.now() });
        triggerObjective(item.objectiveId, 1, item.id);
        setDialogueQueue([AREA_DIALOGUES.sunset_viewpoint]);
      } else if (item.type === 'collect_firefly') {
        triggerObjective(item.objectiveId, 1, item.id);
        setDialogueQueue([
          {
            speaker: 'Moonlight Firefly',
            emoji: '✨',
            text: 'A gentle firefly swirled around you and lit up the lakeside.',
          },
        ]);
      } else if (item.type === 'moonstone') {
        setCinematicEvent({ type: 'moonlight', id: Date.now() });
        triggerObjective(item.objectiveId, 1, item.id);
        setDialogueQueue([AREA_DIALOGUES.moonstone]);
      } else if (item.type === 'secret_arch') {
        triggerObjective(item.objectiveId, 1, item.id);
        setDialogueQueue([AREA_DIALOGUES.secret_arch]);
      } else if (item.type === 'magical_flower') {
        const meta = COLLECTIBLE_MAP.magical_flower;
        triggerObjective(item.objectiveId, 1, item.id, ['magical_flower']);
        setDialogueQueue([
          {
            speaker: meta.name,
            emoji: meta.emoji,
            text: `You found the Magical Flower! Now open the Special Gift Box nearby.`,
          },
        ]);
      } else if (item.type === 'secret_letter') {
        audioManager.playClick();
        setActiveOverlay('secretLetter');
      } else if (item.type === 'gift_box') {
        audioManager.playQuestComplete();
        setCinematicEvent({ type: 'finale', id: Date.now() });
      }
    },
    [setActiveOverlay, setCinematicEvent, setDialogueQueue, setIceCreamShopOpen, triggerObjective]
  );

  const handleFinaleReady = useCallback(() => {
    setActiveOverlay('ending');
  }, [setActiveOverlay]);

  const handleCollectSecretLetter = useCallback(() => {
    triggerObjective('secret_letter', 1, 'secret_letter_collected', ['secret_letter']);
  }, [triggerObjective]);

  const handleCollectBouquet = useCallback(() => {
    triggerObjective('open_gift_box', 1, 'gift_box_opened', ['special_bouquet']);
  }, [triggerObjective]);

  if (!hasWebGL) {
    return (
      <WebGLFallback
        saveState={saveState}
        onTriggerObjective={(id, target) => triggerObjective(id, target)}
      />
    );
  }

  const sakuraTheme =
    activeOverlay === 'secretLetter' || activeOverlay === 'ending'
      ? 'letter'
      : currentArea === 'moonlight'
      ? 'moonlight'
      : currentArea === 'sunset' || currentArea === 'village'
      ? 'sunset'
      : 'sky';

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 overflow-hidden bg-[#A9D8F5] select-none">
        <SakuraController
          activeSection={sakuraTheme}
          userEnabled={saveState.settings.petalsEnabled}
          zIndex={28}
        />

        <AnimatePresence>{!worldLoaded && <LoadingScreen />}</AnimatePresence>

        {/* Full-Screen Connected 3D World */}
        <GameCanvas
          screen={screen}
          saveState={saveState}
          activeOverlay={activeOverlay}
          dialogueOpen={dialogueQueue.length > 0}
          iceCreamShopOpen={iceCreamShopOpen}
          joystickRef={joystickRef}
          cinematicEvent={cinematicEvent}
          onClearCinematic={() => setCinematicEvent(null)}
          onAreaChange={setCurrentArea}
          onPlayerMove={savePlayerPosition}
          onNearbyChange={setNearbyInteractable}
          onInteract={handleInteract}
          onTriggerObjective={triggerObjective}
          onToggleJournal={() =>
            setActiveOverlay((curr) => (curr === 'journal' ? null : 'journal'))
          }
          onToggleInventory={() =>
            setActiveOverlay((curr) => (curr === 'inventory' ? null : 'inventory'))
          }
          onTogglePause={() =>
            setActiveOverlay((curr) => (curr === 'pause' ? null : 'pause'))
          }
          onFinaleReady={handleFinaleReady}
          onReady={() => setWorldLoaded(true)}
        />

        {/* Opening Main Menu */}
        {screen === 'menu' && worldLoaded && !activeOverlay && (
          <MainMenu
            hasSavedProgress={hasSavedProgress}
            onStartNew={handleStartNew}
            onContinue={continueAdventure}
            onResetProgress={resetProgress}
            onHowToPlay={() => setActiveOverlay('howToPlay')}
            onSettings={() => setActiveOverlay('settings')}
          />
        )}

        {/* Active Gameplay HUD */}
        {screen === 'playing' && (
          <GameHUD
            saveState={saveState}
            currentArea={currentArea}
            activeMission={activeMission}
            questBanner={questBanner}
            nearbyInteractable={nearbyInteractable}
            playerCoords={playerCoords}
            onInteract={handleInteract}
            onOpenJournal={() => setActiveOverlay('journal')}
            onOpenInventory={() => setActiveOverlay('inventory')}
            onOpenReset={() => setActiveOverlay('reset')}
            onOpenPause={() => setActiveOverlay('pause')}
            onJoystickChange={(vec) => {
              joystickRef.current = vec;
            }}
          />
        )}

        {/* Dialogue & Ice Cream Shop Picker */}
        <DialogueBox
          dialogueQueue={dialogueQueue}
          onAdvance={handleAdvanceDialogue}
          iceCreamShopOpen={iceCreamShopOpen}
          onSelectFlavor={selectFlavor}
          onCloseIceCreamShop={() => setIceCreamShopOpen(false)}
        />

        {/* Overlays: Journal, Inventory, Pause/Settings/Help, Secret Letter, Finale */}
        <AnimatePresence>
          {activeOverlay === 'journal' && (
            <MissionJournal saveState={saveState} onClose={() => setActiveOverlay(null)} />
          )}

          {activeOverlay === 'inventory' && (
            <Inventory
              collectedItems={saveState.collectedItems}
              onOpenCollectible={(id) =>
                setActiveOverlay(id === 'secret_letter' ? 'secretLetter' : 'ending')
              }
              onClose={() => setActiveOverlay(null)}
            />
          )}

          {(activeOverlay === 'pause' ||
            activeOverlay === 'settings' ||
            activeOverlay === 'howToPlay' ||
            activeOverlay === 'reset') && (
            <PauseMenu
              mode={activeOverlay}
              isInGame={screen === 'playing'}
              settings={saveState.settings}
              onUpdateSettings={updateSettings}
              onResume={() => setActiveOverlay(null)}
              onResetCamera={() =>
                setCinematicEvent({ type: 'reset_camera', id: Date.now() })
              }
              onReturnToMenu={() => {
                setActiveOverlay(null);
                setScreen('menu');
              }}
              onResetProgress={resetProgress}
            />
          )}

          {(activeOverlay === 'secretLetter' || activeOverlay === 'ending') && (
            <EndingModal
              variant={activeOverlay === 'ending' ? 'ending' : 'letter'}
              isCollected={
                activeOverlay === 'ending'
                  ? saveState.collectedItems.includes('special_bouquet')
                  : saveState.collectedItems.includes('secret_letter')
              }
              onCollect={
                activeOverlay === 'ending' ? handleCollectBouquet : handleCollectSecretLetter
              }
              onClose={() => {
                if (activeOverlay === 'ending' && !saveState.collectedItems.includes('special_bouquet')) {
                  handleCollectBouquet();
                } else if (activeOverlay === 'secretLetter' && !saveState.collectedItems.includes('secret_letter')) {
                  handleCollectSecretLetter();
                }
                setActiveOverlay(null);
              }}
              onReturnMenu={() => {
                if (!saveState.collectedItems.includes('special_bouquet')) {
                  handleCollectBouquet();
                }
                setActiveOverlay(null);
                setScreen('menu');
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
