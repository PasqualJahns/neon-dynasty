import { useGame } from '../context/GameContext';
import { sound } from '../utils/soundEngine';

export default function TownHallMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, buildFactory, expandCargoCap, addLog } = useGame();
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
            Rathaus · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Rathaus
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
            <p className="text-[10px] text-slate-400 mb-2">Aktuelle Fabrik hier: <span className="font-bold text-slate-200">{gameState.factories[colony.id] || 'Keine'}</span></p>
            <div className="flex gap-2">
              <button
                onClick={() => buildFactory('synthBio')}
                className="flex-1 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              >
                Synth-Bio Werk (12k CR)
              </button>
              <button
                onClick={() => buildFactory('synthWorkers')}
                className="flex-1 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              >
                Synth-Worker Werk (12k CR)
              </button>
            </div>
          </div>
          <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
            <p className="text-[10px] text-slate-400 mb-2">Frachtraum erweitern (+25 Kapazität)</p>
            <button
              onClick={() => {
                if (gameState.credits < 8000) {
                  sound.playError();
                  return addLog('Upgrade kostet 8.000 CR!');
                }
                sound.playSuccess();
                expandCargoCap();
                addLog('[Monat ' + gameState.turn + '] Frachtraum um 25 Einheiten vergrößert!');
              }}
              className="w-full py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              disabled={gameState.credits < 8000}
            >
              Frachter ausbauen (8.000 CR)
            </button>
          </div>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Rathaus
        </p>
      </div>
    </div>
  );
}

