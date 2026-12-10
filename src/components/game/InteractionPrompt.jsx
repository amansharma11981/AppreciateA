import { motion, AnimatePresence } from 'framer-motion';

export default function InteractionPrompt({ interactable, onInteract }) {
  return (
    <AnimatePresence>
      {interactable && (
        <motion.div
          key={interactable.id}
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-40 pointer-events-auto"
        >
          <button
            type="button"
            onClick={() => onInteract(interactable)}
            className="px-5 py-2.5 rounded-full bg-[#172747]/92 hover:bg-[#172747] text-[#F8FCFF] text-xs sm:text-sm font-medium shadow-[0_14px_30px_-8px_rgba(23,39,71,0.55)] border border-white/30 flex items-center gap-2.5 cursor-pointer"
          >
            <span className="hidden sm:inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-white/20 text-[11px] font-bold">
              E
            </span>
            <span>{interactable.label}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
