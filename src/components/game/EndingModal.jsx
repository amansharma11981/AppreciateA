import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { FINAL_GIFT_PARAGRAPHS, SECRET_LETTER_PARAGRAPHS } from '../../data/dialogues';

export default function EndingModal({ variant = 'ending', onClose, onReturnMenu }) {
  const isEnding = variant === 'ending';
  const paragraphs = isEnding ? FINAL_GIFT_PARAGRAPHS : SECRET_LETTER_PARAGRAPHS;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#172747]/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.article
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-[32px] p-7 sm:p-11 paper-stationery border-2 border-[#EBD6C3] text-[#282B3A] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 cursor-pointer"
          aria-label="Close letter"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9E566E] mb-4">
          <Sparkles className="w-4 h-4" />
          <span>{isEnding ? 'The Secret Garden Gift 🎁' : 'A Little Reminder for You 💌'}</span>
        </div>

        <div className="font-serif-display text-xl sm:text-[1.4rem] leading-[1.82] space-y-4">
          {paragraphs.map((line, idx) => (
            <p
              key={line}
              className={
                idx === 0
                  ? 'font-handwritten text-3xl sm:text-4xl text-[#9E566E]'
                  : undefined
              }
            >
              {line}
            </p>
          ))}

          {!isEnding ? (
            <div className="pt-2">
              <p className="text-[#4D5E78]">With lots of warmth,</p>
              <p className="font-handwritten text-3xl text-[#9E566E]">Your friend 💗</p>
            </div>
          ) : (
            <p className="font-handwritten text-3xl text-[#9E566E] pt-3">
              Your little world will always be here.
            </p>
          )}
        </div>

        <div className="mt-8 pt-5 border-t border-[#E8D5C4]/70 flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#172747] text-[#F8FCFF] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Continue Exploring Garden
          </button>
          {isEnding && onReturnMenu && (
            <button
              type="button"
              onClick={onReturnMenu}
              className="px-5 py-2.5 rounded-full bg-white/85 border border-[#E4CEBA] text-[#4D5E78] text-xs sm:text-sm font-medium cursor-pointer"
            >
              Main Menu
            </button>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}
