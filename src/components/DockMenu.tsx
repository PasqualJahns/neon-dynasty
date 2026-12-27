import { Colony, Rival } from '../types/game';
import { COLONIES } from '../data/gameData';
import { useGame } from '../context/GameContext';

export default function DockMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, travel } = useGame();
  const usedCargo = Object.values(gameState.cargo || {}).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Raumdock · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Raumdock
        </p>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-3 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Reise zu anderen Kolonien
          </h3>
          <div className="space-y-2">
            {COLONIES.map((col: Colony) => {
              const isHere = col.id === gameState.locationId;
              const canTravelHere = colony.connections.includes(col.id);
              const rivalCount = (gameState.rivals || []).filter((r: Rival) => r.location === col.id).length;
              const fuelCost = col.risk === 'high' ? 800 : col.risk === 'medium' ? 500 : 300;

              return (
                <button
                  key={col.id}
                  onClick={() => canTravelHere && !isHere && travel(col.id)}
                  disabled={!canTravelHere || isHere}
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-lg border backdrop-blur-md transition ${isHere ? 'bg-cyan-500/90 text-slate-950 border-cyan-200 shadow-lg shadow-cyan-500/50' : canTravelHere ? 'bg-slate-900/40 text-slate-200 border-cyan-500/40 hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer' : 'bg-slate-950/70 text-slate-500 border-slate-700/60 cursor-not-allowed'}`}
                >
                  <div>
                    <div className="font-bold text-slate-200">{col.name}</div>
                    <div className="text-[10px] text-slate-500">Risiko: {col.risk} · {fuelCost} CR Treibstoff</div>
                    {rivalCount > 0 && <span className="text-[10px] text-cyan-300">• {rivalCount} Rival(e)</span>}
                  </div>
                  {canTravelHere && !isHere && <span className="text-[10px] font-mono text-cyan-400 font-bold">↑ Reisen</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3 mt-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Schiffsinfo
          </h3>
          <p className="text-sm text-slate-400">Frachtraum: <span className="font-mono font-bold text-slate-200">{usedCargo} / {gameState.cargoCap}</span> · Standort: {colony.name}</p>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Raumdock
        </p>
      </div>
    </div>
  );
}

