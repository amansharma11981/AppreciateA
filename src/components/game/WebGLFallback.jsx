import { useState } from 'react';
import { MISSIONS } from '../../data/missions';
import { COLLECTIBLES } from '../../data/collectibles';

export default function WebGLFallback({ saveState, onTriggerObjective }) {
  const [selectedFlavor, setSelectedFlavor] = useState('Strawberry');

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#A9D8F5] via-[#FFF5E9] to-[#172747] p-6 sm:p-10 text-[#172747]">
      <div className="max-w-3xl mx-auto rounded-[32px] p-7 sm:p-10 glass-sky">
        <h1 className="font-serif-display text-4xl font-bold mb-2">AMISHA&apos;S LITTLE WORLD</h1>
        <p className="text-sm text-[#4D5E78] mb-6">
          Your device does not support 3D WebGL right now, so here is the peaceful interactive story edition of Amisha&apos;s journey.
        </p>

        <div className="space-y-4 mb-8">
          {MISSIONS.map((m) => {
            const done = saveState.completedMissions.includes(m.id);
            return (
              <div key={m.id} className="p-4 rounded-2xl bg-white/80 border border-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#9E566E]">Mission {m.number} • {m.areaName}</span>
                  <h2 className="font-serif-display text-2xl font-semibold">{m.title}</h2>
                  <p className="text-xs text-[#4D5E78]">{m.description}</p>
                </div>
                {done ? (
                  <span className="text-xs font-semibold text-[#4A7840]">Completed ✓</span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      m.objectives.forEach((obj) => onTriggerObjective(obj.id, obj.target))
                    }
                    className="px-4 py-2 rounded-full bg-[#172747] text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Complete Chapter
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-5 rounded-2xl bg-[#FFF5E9] border border-white mb-6">
          <p className="text-sm font-semibold mb-2">Ice Cream Break ({selectedFlavor}):</p>
          <div className="flex flex-wrap gap-2">
            {['Strawberry', 'Vanilla', 'Chocolate', 'Blueberry'].map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setSelectedFlavor(fl)}
                className="px-3 py-1.5 rounded-full bg-white text-xs font-medium cursor-pointer"
              >
                {fl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {COLLECTIBLES.map((c) => (
            <span key={c.id} className="px-3 py-1.5 rounded-full bg-white/80 text-xs">
              {c.emoji} {c.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
