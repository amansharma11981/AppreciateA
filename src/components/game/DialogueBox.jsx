import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FLAVORS } from '../../data/dialogues';

export default function DialogueBox({
  dialogueQueue,
  onAdvance,
  iceCreamShopOpen,
  onSelectFlavor,
  onCloseIceCreamShop,
}) {
  const current = dialogueQueue[0] || null;
  const [typedLength, setTypedLength] = useState(0);

  useEffect(() => {
    if (!current) return undefined;
    setTypedLength(0);
    const interval = setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= current.text.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => clearInterval(interval);
  }, [current]);

  const handleBoxClick = () => {
    if (!current) return;
    if (typedLength < current.text.length) {
      setTypedLength(current.text.length);
    } else {
      onAdvance();
    }
  };

  return (
    <>
      {/* Cozy Typewriter Dialogue Box */}
      <AnimatePresence>
        {current && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-2xl pointer-events-auto"
          >
            <button
              type="button"
              onClick={handleBoxClick}
              className="w-full text-left rounded-[28px] p-5 sm:p-6 bg-[#FFF9F2]/95 backdrop-blur-lg border-2 border-white shadow-[0_24px_60px_-16px_rgba(23,39,71,0.35)] cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECAFC3]/35 text-[#172747] text-xs font-semibold">
                  <span>{current.emoji}</span>
                  <span>{current.speaker}</span>
                </span>
                <span className="text-[11px] font-medium text-[#6B7A90]">
                  {typedLength < current.text.length ? 'Tap to reveal' : 'Tap to continue ▸'}
                </span>
              </div>
              <p className="font-serif-display text-xl sm:text-2xl text-[#172747] leading-relaxed min-h-[3.2rem]">
                {current.text.slice(0, typedLength)}
              </p>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ice Cream Shop Interactive Flavour Selection Modal */}
      <AnimatePresence>
        {iceCreamShopOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#172747]/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onCloseIceCreamShop}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[30px] p-6 sm:p-8 glass-sky text-[#172747]"
            >
              <div className="text-center mb-5">
                <span className="text-4xl block mb-2">🍦</span>
                <h3 className="font-serif-display text-3xl font-semibold mb-1">
                  Pip&apos;s Ice Cream Shop
                </h3>
                <p className="text-sm text-[#4D5E78]">
                  &ldquo;Take a little break. Pick your favourite flavour!&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {FLAVORS.map((flavor) => (
                  <motion.button
                    key={flavor.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelectFlavor(flavor)}
                    className="p-4 rounded-2xl bg-white/85 hover:bg-white border border-white shadow-sm text-left cursor-pointer flex items-center gap-2.5"
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: flavor.color }}
                    />
                    <span className="font-semibold text-sm text-[#172747]">
                      {flavor.emoji} {flavor.name}
                    </span>
                  </motion.button>
                ))}
              </div>

              <button
                type="button"
                onClick={onCloseIceCreamShop}
                className="w-full py-2.5 rounded-full bg-white/75 text-xs font-semibold text-[#4D5E78] cursor-pointer"
              >
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
