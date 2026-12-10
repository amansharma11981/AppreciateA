import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Lock, X } from 'lucide-react';
import { MISSIONS } from '../../data/missions';

export default function MissionJournal({ saveState, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#172747]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[84vh] overflow-y-auto rounded-[32px] p-6 sm:p-8 glass-sky text-[#172747]"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#C76D8A]" />
            <h2 className="font-serif-display text-3xl font-semibold">Adventure Journal</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/70 cursor-pointer"
            aria-label="Close journal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {MISSIONS.map((m) => {
            const isCompleted = saveState.completedMissions.includes(m.id);
            const isCurrent = saveState.currentMissionId === m.id && !isCompleted;
            const isUnlocked = saveState.unlockedAreas.includes(m.areaId);

            return (
              <div
                key={m.id}
                className={`rounded-2xl p-5 border transition-all ${
                  isCompleted
                    ? 'bg-[#EFF6EE]/85 border-[#91AD88]/50'
                    : isCurrent
                    ? 'bg-white/90 border-[#ECAFC3] shadow-sm'
                    : 'bg-white/45 border-white/60 opacity-75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9E566E]">
                    Mission {m.number} • {m.areaName}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A7840]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  ) : isCurrent ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECAFC3]/40 text-[#172747] text-[11px] font-semibold">
                      Active Quest
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#6B7A90]">
                      <Lock className="w-3 h-3" /> {isUnlocked ? 'Available' : 'Complete previous quest'}
                    </span>
                  )}
                </div>

                <h3 className="font-serif-display text-2xl font-semibold mb-1">{m.title}</h3>
                <p className="text-sm text-[#4D5E78] mb-3">{m.description}</p>

                <ul className="space-y-1.5 mb-3">
                  {m.objectives.map((obj) => {
                    const curr = Math.min(obj.target, saveState.objectives[obj.id] || 0);
                    const done = curr >= obj.target;
                    return (
                      <li key={obj.id} className="text-xs sm:text-sm flex items-center justify-between gap-3">
                        <span className={done ? 'line-through text-[#6B7A90]' : 'text-[#1E2B42]'}>
                          • {obj.label}
                        </span>
                        <span className="font-semibold text-[#4D5E78]">
                          {curr}/{obj.target}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <p className="text-xs font-medium text-[#5D7260]">Reward: {m.rewardText}</p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
