import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';

export default function MissionPanel({ activeMission, objectives, questBanner }) {
  return (
    <>
      {/* Active Mission Compact Card (Top-Right under stats on desktop) */}
      {activeMission && (
        <div className="hidden sm:block w-64 rounded-2xl p-3.5 bg-[#F8FCFF]/82 backdrop-blur-md border border-white/85 shadow-sm text-[#172747]">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#9E566E] mb-1">
            <span>Mission {activeMission.number}</span>
            <span>{activeMission.areaName}</span>
          </div>
          <p className="font-serif-display text-lg font-semibold leading-tight mb-2">
            {activeMission.title}
          </p>
          <ul className="space-y-1">
            {activeMission.objectives.map((obj) => {
              const curr = Math.min(obj.target, objectives[obj.id] || 0);
              const done = curr >= obj.target;
              return (
                <li
                  key={obj.id}
                  className={`text-[11px] flex items-center justify-between gap-2 ${
                    done ? 'line-through text-[#7A8A9E]' : 'text-[#394A63]'
                  }`}
                >
                  <span className="truncate">{obj.label}</span>
                  <span className="font-semibold shrink-0">
                    {curr}/{obj.target}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Animated Quest Start / Completion Banner */}
      <AnimatePresence>
        {questBanner && (
          <motion.div
            key={questBanner.key}
            initial={{ opacity: 0, y: -22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -22, scale: 0.94 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90vw] max-w-md rounded-3xl px-6 py-4 glass-sky text-center border-2 border-white shadow-xl pointer-events-none"
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#9E566E] mb-1">
              {questBanner.type === 'complete' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#5D8A52]" />
                  <span>QUEST COMPLETED</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#C76D8A]" />
                  <span>NEW QUEST</span>
                </>
              )}
            </div>
            <h4 className="font-serif-display text-2xl font-semibold text-[#172747]">
              {questBanner.mission.title}
            </h4>
            <p className="text-xs sm:text-sm text-[#4D5E78] mt-0.5">
              {questBanner.type === 'complete'
                ? questBanner.mission.completionMessage
                : questBanner.mission.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
