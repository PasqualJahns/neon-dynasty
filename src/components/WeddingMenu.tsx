import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';
import { COLONIES } from '../data/gameData';
import type { Rival } from '../types/game';

export default function WeddingMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const {
    gameState,
    colony,
    marry,
    marriedTo,
    credits,
    rivals,
  } = useGame();

  const currentColonyId = gameState.locationId;
  const localRivals = (rivals || []).filter((r: Rival) => r.location === currentColonyId);
  const canAfford = credits >= 20000;
  const isMarried = !!marriedTo;

  const handleMarry = (rivalId: string) => {
    if (isMarried) {
      sound.playError();
      return;
    }
    if (!canAfford) {
      sound.playError();
      return;
    }
    sound.playTrade('buy');
    marry(rivalId);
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
            Heiratsvermittlung · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » {colony.name} » Heiratsamt
        </p>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Bündnis schließen
          </h3>
          <p className="text-sm text-slate-400 mb-1">
            Heirate ein Mitglied einer Rivalen-Familie an diesem Ort. Schließt ein
            Bündnis, senkt dein Alter um 5 Jahre und schwächt den Rivalen.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-2 mb-3">
            <div>Mitgift: <span className="text-slate-200">20.000 CR</span></div>
            <div>Alter: <span className="text-slate-200">-5 Jahre</span></div>
            <div>Reputation: <span className="text-slate-200">+20 Bürger</span></div>
            <div>Einmalig: <span className="text-slate-200">ja</span></div>
          </div>

          {isMarried && (
            <div className="mt-2 p-2 bg-green-900/20 border border-green-500/30 rounded text-[10px] text-green-400 font-mono">
              Bereits verheiratet mit {gameState.marriedTo}. Bündnis besteht seit Turn {gameState.weddingTurn}.
            </div>
          )}

          {!isMarried && localRivals.length === 0 && (
            <div className="mt-2 p-2 bg-amber-900/20 border border-amber-500/30 rounded text-[10px] text-amber-400 font-mono">
              Keine heiratsfähige Familie an diesem Ort.
            </div>
          )}

          {!isMarried && localRivals.length > 0 && (
            <div className="space-y-2">
              {localRivals.map((rival: Rival) => {
                const rivalColony = COLONIES.find((c) => c.id === rival.location);
                return (
                  <div
                    key={rival.id}
                    className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-black text-xs text-cyan-400 uppercase tracking-wider mb-1">
                          {rival.name}
                        </div>
                        <p className="text-[10px] text-slate-500 mb-1">
                          {rivalColony?.name || rival.location} • {rival.credits?.toLocaleString('de-DE')} CR
                        </p>
                        <div className="text-[10px] text-slate-400">
                          Ruf: {rival.reputation || 50}
                        </div>
                      </div>
                      <button
                        onClick={() => handleMarry(rival.id)}
                        disabled={!canAfford}
                        className={`px-2.5 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all ${
                          canAfford
                            ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer'
                            : 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Heiraten
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Hochzeit
        </p>
      </div>
    </div>
  );
}