import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';
import { CLONE_COST, SABOTAGE_COST } from '../data/constants';

export default function DynastyMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, dispatch, addLog } = useGame();
  const handleBuyClone = () => {
    const cost = CLONE_COST;
    if (gameState.credits < cost) {
      sound.playError();
      return addLog(`Ein Klon kostet ${cost.toLocaleString('de-DE')} CR!`);
    }
    sound.playSuccess();
    dispatch((prev) => ({
      ...prev,
      credits: prev.credits - cost,
      clones: prev.clones + 1,
      suspicion: Math.min(100, prev.suspicion + 25),
      logs: ['[Monat ' + prev.turn + '] Geheimer Klon im Bio-Tank eingelagert. Verdacht gestiegen!', ...prev.logs.slice(0, 14)]
    }));
  };

  const handleSabotageRival = (rivalId: string) => {
    const cost = SABOTAGE_COST;
    if (gameState.credits < cost) {
      sound.playError();
      return addLog(`Sabotage kostet ${cost.toLocaleString('de-DE')} CR!`);
    }
    sound.playAlarm();
    dispatch((prev) => ({
      ...prev,
      credits: prev.credits - cost,
      rivals: prev.rivals.map((r) => (r.id === rivalId ? { ...r, credits: Math.max(0, r.credits - 9000) } : r)),
      logs: ['[Monat ' + prev.turn + '] Sabotage-Team hat Frachter der Konkurrenz beschädigt!', ...prev.logs.slice(0, 14)]
    }));
  };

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
            Dynasty · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Klon-Labor
        </p>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Dynastie-Oberhaupt
          </h3>
          <p className="text-sm text-slate-400 mb-1">
            Aktives Oberhaupt: <span className="font-bold text-slate-200">CEO Vance-Prime</span> ({Math.floor(gameState.age)} Jahre)
          </p>
          <p className="text-sm text-slate-400">
            Reserve-Klone: <span className="font-mono font-bold text-slate-200">{gameState.clones}</span> ·{' '}
            Bio-Polizei-Verdacht: <span className="font-mono font-bold text-slate-200">{gameState.suspicion}%</span>
          </p>
        </div>

        <button
          onClick={handleBuyClone}
          className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
        >
          Neuen Klon züchten (20.000 CR)
        </button>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3 mt-3">
          <h3 className="text-xs font-black text-cyan-400 mb-3 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Konkurrierende Syndikate
          </h3>
          <div className="space-y-2">
            {gameState.rivals.map((rival) => (
              <div key={rival.id} className="flex items-center justify-between bg-slate-900/40 p-2 rounded border border-slate-700/30">
                <div>
                  <div className="font-bold text-[#3a2e1e]">{rival.name}</div>
                  <div className="text-[10px] text-slate-500">Vermögen: {rival.credits.toLocaleString('de-DE')} CR · Sektor: {rival.location.toUpperCase()}</div>
                </div>
                <button
                  onClick={() => handleSabotageRival(rival.id)}
                  className="px-2.5 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
                >
                  Sabotieren
                </button>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Dynasty
        </p>
      </div>
    </div>
  );
}

