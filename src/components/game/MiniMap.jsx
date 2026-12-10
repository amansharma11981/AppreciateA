import { AREAS } from '../../data/missions';

export default function MiniMap({ playerCoords, unlockedAreas }) {
  // Map world coordinates [-40..40] into SVG [0..120]
  const toMap = (val) => ((val + 40) / 80) * 120;
  const px = toMap(playerCoords.x);
  const pz = toMap(playerCoords.z);

  return (
    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-[#F8FCFF]/80 backdrop-blur-md border border-white/85 shadow-md p-2 flex flex-col">
      <div className="text-[9px] font-bold uppercase tracking-wider text-[#4D5E78] text-center mb-1">
        World Map
      </div>
      <svg viewBox="0 0 120 120" className="w-full h-full rounded-xl bg-[#EAF4EC]/80">
        {/* Connecting paths */}
        <line x1="60" y1="69" x2="96" y2="66" stroke="#D5CFC5" strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="69" x2="60" y2="24" stroke="#D5CFC5" strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="69" x2="24" y2="66" stroke="#D5CFC5" strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="69" x2="60" y2="105" stroke="#D5CFC5" strokeWidth="3" strokeLinecap="round" />

        {/* Area Nodes */}
        {Object.values(AREAS).map((area) => {
          const ax = toMap(area.center.x);
          const az = toMap(area.center.z);
          const isUnlocked = unlockedAreas.includes(area.id);
          return (
            <g key={area.id}>
              <circle
                cx={ax}
                cy={az}
                r="7"
                fill={isUnlocked ? '#ECAFC3' : '#CBD5E1'}
                opacity={isUnlocked ? 0.9 : 0.55}
              />
              <text x={ax} y={az + 3} textAnchor="middle" fontSize="8">
                {area.emoji}
              </text>
            </g>
          );
        })}

        {/* Player Marker */}
        <circle cx={px} cy={pz} r="4.2" fill="#172747" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
