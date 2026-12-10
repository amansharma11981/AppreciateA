import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, HelpCircle, Play, RotateCcw, Settings, Sparkles } from 'lucide-react';
import { audioManager } from '../../systems/AudioManager';

export default function MainMenu({
  hasSavedProgress,
  onStartNew,
  onContinue,
  onResetProgress,
  onHowToPlay,
  onSettings,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
      {/* Subtle top-to-bottom vignette to ensure text legibility over live 3D meadow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(248, 252, 255, 0.25) 0%, rgba(23, 39, 71, 0.22) 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg rounded-[34px] p-7 sm:p-10 glass-sky text-center pointer-events-auto border border-white/85"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#A9D8F5]/40 text-[#172747] text-xs font-semibold tracking-wider uppercase mb-5">
          <Sparkles className="w-3.5 h-3.5 text-[#C76D8A]" />
          <span>Cozy 3D Exploration Gift</span>
        </div>

        <h1 className="font-serif-display text-4xl sm:text-5xl font-bold tracking-tight text-[#172747] leading-tight mb-3">
          AMISHA&apos;S LITTLE WORLD
        </h1>

        <p className="font-serif-display italic text-xl sm:text-2xl text-[#3E4F6D] mb-2">
          “A little world made just for you.”
        </p>

        <p className="text-xs sm:text-sm text-[#586A85] max-w-sm mx-auto mb-8">
          A tiny adventure filled with flowers, sunsets, ice cream, and little surprises.
        </p>

        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <motion.button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onStartNew();
            }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3.5 px-6 rounded-full bg-[#172747] text-[#F8FCFF] font-semibold text-sm tracking-wide shadow-[0_14px_30px_-10px_rgba(23,39,71,0.5)] hover:bg-[#233966] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>START ADVENTURE</span>
          </motion.button>

          {hasSavedProgress && (
            <motion.button
              type="button"
              onClick={() => {
                audioManager.playClick();
                onContinue();
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 px-6 rounded-full bg-[#ECAFC3]/75 hover:bg-[#ECAFC3] text-[#172747] font-semibold text-sm tracking-wide border border-white/80 shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>CONTINUE JOURNEY</span>
            </motion.button>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                onHowToPlay();
              }}
              className="py-2.5 px-4 rounded-full bg-white/75 hover:bg-white text-[#1E2B42] text-xs font-semibold border border-white/80 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>HOW TO PLAY</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                onSettings();
              }}
              className="py-2.5 px-4 rounded-full bg-white/75 hover:bg-white text-[#1E2B42] text-xs font-semibold border border-white/80 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>SETTINGS</span>
            </button>
          </div>

          {hasSavedProgress && !confirmReset && (
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setConfirmReset(true);
              }}
              className="mt-1 py-2 px-4 rounded-full text-xs font-semibold text-[#9E566E] hover:bg-[#ECAFC3]/20 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESET PROGRESS</span>
            </button>
          )}

          {hasSavedProgress && confirmReset && (
            <div className="mt-1 p-3 rounded-2xl bg-[#FFEAF0] border border-[#ECAFC3] space-y-2">
              <p className="text-xs font-semibold text-[#6E3448]">
                Reset all missions &amp; collectibles?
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
    </div>
  );
}
