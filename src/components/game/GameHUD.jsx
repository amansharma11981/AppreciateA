import { Backpack, BookOpen, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { AREAS, MISSIONS } from '../../data/missions';
import { getInventorySummary } from '../../systems/CollectibleManager';
import MissionPanel from './MissionPanel';
import MiniMap from './MiniMap';
import InteractionPrompt from './InteractionPrompt';
import TouchJoystick from './TouchJoystick';

export default function GameHUD({
  saveState,
  currentArea,
  activeMission,
  questBanner,
  nearbyInteractable,
  playerCoords,
  onInteract,
  onOpenJournal,
  onOpenInventory,
  onOpenReset,
  onOpenPause,
  onJoystickChange,
}) {
  const area = AREAS[currentArea] || AREAS.meadow;
  const inv = getInventorySummary(saveState.collectedItems);
  const completedCount = saveState.completedMissions.length;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none p-3 sm:p-5 flex flex-col justify-between">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Player Profile & Current Location */}
        <div className="flex flex-col gap-2 pointer-events-auto">
          <div className="rounded-full px-3.5 py-2 bg-[#F8FCFF]/85 backdrop-blur-md border border-white/85 shadow-sm flex items-center gap-2.5 text-[#172747]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ECAFC3] to-[#C9B9E8] flex items-center justify-center text-sm shadow-inner">
              🌷
            </div>
            <div>
              <div className="text-xs font-bold leading-tight">Amisha</div>
              <div className="text-[11px] text-[#4D5E78] leading-tight">
                {area.emoji} {area.name}
              </div>
            </div>
          </div>

          {/* Mobile Compact Active Quest Chip */}
          {activeMission && (
            <button
              type="button"
              onClick={onOpenJournal}
              className="sm:hidden rounded-2xl px-3 py-1.5 bg-[#F8FCFF]/82 backdrop-blur-md border border-white/80 text-left text-[#172747] shadow-sm cursor-pointer"
            >
              <div className="text-[10px] font-bold text-[#9E566E]">
                Quest {activeMission.number}: {activeMission.title}
              </div>
            </button>
          )}
        </div>

        {/* Top-Right: Progress + Collectibles + Pause + Active Mission Card */}
        <div className="flex flex-col items-end gap-2.5 pointer-events-auto">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="px-3 py-1.5 rounded-full bg-[#F8FCFF]/85 backdrop-blur-md border border-white/85 text-xs font-semibold text-[#172747] shadow-sm">
              Quests {completedCount}/{MISSIONS.length}
            </div>
            <div className="px-3 py-1.5 rounded-full bg-[#F8FCFF]/85 backdrop-blur-md border border-white/85 text-xs font-semibold text-[#172747] shadow-sm">
              ✨ {inv.collectedCount}/{inv.totalCount}
            </div>
            <button
              type="button"
              onClick={onOpenReset}
              title="Reset position or progress"
              className="p-2 rounded-full bg-[#F8FCFF]/88 hover:bg-white border border-white text-[#172747] shadow-sm cursor-pointer"
              aria-label="Reset game or position"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenPause}
              className="p-2 rounded-full bg-[#F8FCFF]/88 hover:bg-white border border-white text-[#172747] shadow-sm cursor-pointer"
              aria-label="Pause and settings"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          <MissionPanel
            activeMission={activeMission}
            objectives={saveState.objectives}
            questBanner={questBanner}
          />
        </div>
      </div>

      {/* Interaction Prompt */}
      <InteractionPrompt interactable={nearbyInteractable} onInteract={onInteract} />

      {/* BOTTOM BAR */}
      <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left: Touch Joystick (Mobile) & Key Hints (Desktop) */}
        <div className="pointer-events-auto">
          <div className="md:hidden">
            <TouchJoystick onChange={onJoystickChange} />
          </div>

          <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-full bg-[#F8FCFF]/78 backdrop-blur-md border border-white/85 text-[11px] text-[#172747] shadow-sm pointer-events-none">
            <span><strong>WASD / Arrows</strong> Move</span>
            <span>•</span>
            <span><strong>Shift</strong> Run</span>
            <span>•</span>
            <span><strong>Drag</strong> Look</span>
            <span>•</span>
            <span><strong>E</strong> Interact</span>
            <span>•</span>
            <span><strong>Esc</strong> Pause</span>
          </div>
        </div>

        {/* Bottom-Right: MiniMap + Shortcuts (Interact, Backpack, Journal) */}
        <div className="flex flex-col items-end gap-2.5 pointer-events-auto">
          <div className="hidden sm:block">
            <MiniMap
              playerCoords={playerCoords}
              unlockedAreas={saveState.unlockedAreas}
            />
          </div>

          <div className="flex items-center gap-2">
            {nearbyInteractable && (
              <button
                type="button"
                onClick={() => onInteract(nearbyInteractable)}
                className="md:hidden px-4 py-3 rounded-full bg-[#172747] text-[#F8FCFF] text-xs font-semibold shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#ECAFC3]" />
                <span>Interact</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenInventory}
              className="px-3.5 py-2.5 rounded-full bg-[#F8FCFF]/88 hover:bg-white border border-white text-[#172747] text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Backpack className="w-4 h-4 text-[#C76D8A]" />
              <span className="hidden sm:inline">Backpack (I)</span>
            </button>

            <button
              type="button"
              onClick={onOpenJournal}
              className="px-3.5 py-2.5 rounded-full bg-[#F8FCFF]/88 hover:bg-white border border-white text-[#172747] text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#C76D8A]" />
              <span className="hidden sm:inline">Journal (J)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
