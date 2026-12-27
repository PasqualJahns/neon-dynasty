import { COLONIES } from '../data/gameData';

interface StarmapProps {
  gameState: { locationId: string; credits: number };
  setSelectedColonyId: (v: string | null) => void;
  handleSelectColony: (id: string) => void;
}

export const Starmap: React.FC<StarmapProps> = ({
  gameState,
  setSelectedColonyId,
  handleSelectColony,
}) => {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h2 className="text-lg font-black tracking-widest text-cyan-400 uppercase italic">
          Holotisch // Sektor-Karte
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedColonyId(gameState.locationId);
            }}
            className="px-3 py-1.5 bg-slate-900/60 backdrop-blur-md border border-cyan-500/40 text-xs text-cyan-400 font-medium rounded-lg hover:bg-cyan-500/30 hover:border-cyan-400 hover:text-cyan-400 transition-all shadow-[0_0_20px_rgba(34,211,238,0.25)]"
            title="Zurück zur aktuellen Kolonie"
          >
            ↑ Zurück zur Kolonie
          </button>
          <span className="text-xs text-slate-400">
            Klicke auf einen verbundenen Sektor-Marker zum Starten
          </span>
        </div>
      </div>
      <div className="relative w-full aspect-video bg-slate-950/60 rounded-xl border border-cyan-500/30 overflow-hidden shadow-inner">
        <img
          src="/starmap.jpg"
          alt="Neon Dynasty Sektor-Karte"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {COLONIES.map((col) =>
            col.connections.map((targetId) => {
              const target = COLONIES.find((c) => c.id === targetId);
              if (!target || col.id > target.id) return null;
              const isAvailable =
                col.id === gameState.locationId || target.id === gameState.locationId;
              if (!isAvailable) return null;
              return (
                <line
                  key={`${col.id}-${target.id}`}
                  x1={`${col.x}%`}
                  y1={`${col.y}%`}
                  x2={`${target.x}%`}
                  y2={`${target.y}%`}
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              );
            }),
          )}
        </svg>
        {COLONIES.map((col) => {
          const isHere = col.id === gameState.locationId;
          const canTravel = col.connections.includes(gameState.locationId);
          const rivalCount = (gameState as any).rivals?.filter((r: any) => r.location === col.id).length || 0;

          return (
            <button
              key={col.id}
              onClick={() => handleSelectColony(col.id)}
              style={{ left: `${col.x}%`, top: `${col.y}%` }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border backdrop-blur-md transition flex items-center gap-1.5 ${
                isHere
                  ? 'bg-cyan-500/95 text-slate-950 border-cyan-200 scale-110 shadow-lg shadow-amber-500/30 ring-4 ring-amber-400/30'
                  : canTravel
                    ? 'bg-slate-950/85 text-cyan-300 border-amber-400 hover:bg-amber-500 hover:text-slate-950 cursor-pointer shadow-md shadow-amber-500/30'
                    : 'bg-slate-950/75 text-slate-400 border-slate-700/80 cursor-not-allowed'
              }`}
            >
              <span>{col.name}</span>
              {rivalCount > 0 && (
                <span
                  title={rivalCount + ' Konkurrent(en) vor Ort'}
                  className="w-2 h-2 rounded-full bg-rose-500 inline-block"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};