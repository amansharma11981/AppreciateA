import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-gradient-to-b from-[#A9D8F5] via-[#E8F6FF] to-[#FFF5E9] text-[#172747] p-6"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="text-5xl mb-4"
      >
        🌷
      </motion.div>
      <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold mb-2">
        AMISHA&apos;S LITTLE WORLD
      </h2>
      <p className="text-sm text-[#4D5E78]">Preparing flowers, sunsets & soft clouds…</p>
    </motion.div>
  );
}
