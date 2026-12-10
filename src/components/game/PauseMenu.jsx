import { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Home, Play, RotateCcw, Settings, Trash2, X } from 'lucide-react';

export default function PauseMenu({
  mode, // 'pause' | 'settings' | 'howToPlay' | 'reset'
  isInGame,
  settings,
  onUpdateSettings,
  onResume,
  onResetCamera,
  onReturnToMenu,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(mode === 'reset');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#172747]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onResume}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[32px] p-6 sm:p-8 glass-sky text-[#172747]"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif-display text-3xl font-semibold flex items-center gap-2">
            {mode === 'howToPlay' ? (
              <>
                <HelpCircle className="w-5 h-5 text-[#C76D8A]" />
                <span>How to Play</span>
              </>
            ) : mode === 'settings' ? (
              <>
                <Settings className="w-5 h-5 text-[#C76D8A]" />
                <span>Settings</span>
              </>
            ) : mode === 'reset' ? (
              <>
                <RotateCcw className="w-5 h-5 text-[#C76D8A]" />
                <span>Reset Options</span>
              </>
            ) : (
              <span>Game Paused</span>
            )}
          </h2>
          <button
            type="button"
            onClick={onResume}
            className="p-2 rounded-full hover:bg-white/70 cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'howToPlay' ? (
          <div className="space-y-3 text-sm text-[#394A63] mb-6">
            <p><strong>Desktop Movement:</strong> W/A/S/D or Arrow keys to walk, hold <strong>Shift</strong> to run.</p>
            <p><strong>Desktop Camera:</strong> Click &amp; drag anywhere to look around, scroll wheel to zoom.</p>
            <p><strong>Mobile Controls:</strong> Use the left touch joystick to move and drag the right side to turn the camera.</p>
            <p><strong>Interact:</strong> Walk close to glowing flowers, signs, Pip&apos;s Ice Cream Shop, Sunset Viewpoint, fireflies, the Moonstone, or the Secret Letter and press <strong>E</strong> (or tap the prompt).</p>
            <p><strong>Relaxed Pace:</strong> There are no timers, enemies, or fail states — explore freely!</p>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            {/* Quality Setting */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4D5E78] mb-2">
                Graphics Quality
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['low', 'medium', 'high'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdateSettings({ quality: q })}
                    className={`py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer border ${
                      settings.quality === q
                        ? 'bg-[#172747] text-white border-[#172747]'
                        : 'bg-white/75 text-[#172747] border-white'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Audio & Sakura Toggles */}
            <div className="space-y-2">
              {[
                { key: 'musicEnabled', label: 'Ambient Music & Nature Sounds' },
                { key: 'sfxEnabled', label: 'Interaction Sound Effects' },
                { key: 'petalsEnabled', label: 'Falling Sakura Petals' },
              ].map((row) => (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => onUpdateSettings({ [row.key]: !settings[row.key] })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/75 hover:bg-white border border-white flex items-center justify-between text-sm font-medium cursor-pointer"
                >
                  <span>{row.label}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      settings[row.key] ? 'bg-[#91AD88]/30 text-[#3B5934]' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {settings[row.key] ? 'On' : 'Off'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 rounded-full bg-[#172747] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isInGame ? 'Resume Adventure' : 'Back'}</span>
          </button>

          {isInGame && (
            <>
              <button
                type="button"
                onClick={() => {
                  onResetCamera();
                  onResume();
                }}
                className="w-full py-2.5 rounded-full bg-white/80 hover:bg-white text-[#172747] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Camera &amp; Position</span>
              </button>

              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full py-2.5 rounded-full bg-white/80 hover:bg-white text-[#172747] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Main Menu</span>
              </button>
            </>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2 rounded-full text-xs font-medium text-[#9E566E] hover:bg-[#ECAFC3]/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Saved Progress</span>
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-[#FFEAF0] border border-[#ECAFC3] text-center space-y-2">
              <p className="text-xs font-semibold text-[#6E3448]">
                Start a completely fresh journey?
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-4 py-1.5 rounded-full bg-white text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#C76D8A] text-white text-xs font-semibold cursor-pointer"
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
