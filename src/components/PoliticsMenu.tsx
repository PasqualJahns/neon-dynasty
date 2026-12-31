import { OFFICES } from '../data/gameData';
import { OFFICE_VICTORY_LEVEL } from '../data/constants';
import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';

export default function PoliticsMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, dispatch, addLog } = useGame();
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
            Konzern-Ämter
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » Konzern-Direktion
        </p>

        <div className="space-y-2">
          {OFFICES.map((office) => {
            const unlocked = gameState.officeIdx >= office.id;
            const next = gameState.officeIdx + 1 === office.id;
            return (
              <div key={office.id} className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-black text-xs text-cyan-400 uppercase tracking-wider mb-1">{office.title}</div>
                    <p className="text-[10px] text-slate-500 mb-1">{((office as any).description || '')}</p>
                    <div className="text-[10px] text-slate-400">Bonus: {office.perk}</div>
                  </div>
                  {unlocked ? (
                    <span className="text-xs font-bold text-slate-200 bg-slate-800/60 border border-slate-700/30 px-2 py-0.5 rounded">Aktiv</span>
                  ) : next ? (
                    <button
                      onClick={() => {
                        if (gameState.credits < office.cost) {
                          sound.playError();
                          return addLog('Zu wenig CR für Wahlkampf!');
                        }
                        sound.playSuccess();
                        dispatch((prev) => ({
                          ...prev,
                          credits: prev.credits - office.cost,
                          officeIdx: office.id,
                          victory: office.id === OFFICE_VICTORY_LEVEL,
                          victoryAtTurn: office.id === OFFICE_VICTORY_LEVEL ? prev.turn : prev.victoryAtTurn,
                          logs: ['[Monat ' + prev.turn + '] Beförderung zum ' + office.title + '!', ...prev.logs.slice(0, 14)]
                        }));
                      }}
                      className="px-2.5 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
                    >
                      Amt kaufen ({office.cost.toLocaleString('de-DE')} CR)
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500">Gesperrt</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » Konzern-Direktion » Ämter
        </p>
      </div>
    </div>
  );
}

