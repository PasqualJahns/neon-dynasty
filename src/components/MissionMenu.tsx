import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';
import type { MissionStatus } from '../types/state';

export default function MissionMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const {
    gameState,
    credits,
    acceptMission,
    completeMission,
    failMission,
    generateMissions,
  } = useGame();

  const available = gameState.missions.filter((m) => m.status === 'available');
  const active = gameState.missions.filter((m) => m.status === 'active');
  const completed = gameState.missions.filter((m) => m.status === 'completed');
  const failed = gameState.missions.filter((m) => m.status === 'failed');

  const handleGenerate = () => {
    sound.playClick();
    generateMissions(3);
  };

  const handleAccept = (missionId: string) => {
    sound.playTrade('buy');
    acceptMission(missionId);
  };

  const handleComplete = (missionId: string) => {
    sound.playTrade('sell');
    completeMission(missionId);
  };

  const handleFail = (missionId: string) => {
    sound.playError();
    failMission(missionId);
  };

  const statusBadge = (status: MissionStatus) => {
    switch (status) {
      case 'available':
        return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
      case 'active':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'completed':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'failed':
        return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
    }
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
            Syndikat · Missionen
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ? Zurück zu {gameState.locationId}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » Syndikat » Missionen » Guthaben {credits.toLocaleString('de-DE')} CR
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleGenerate}
            disabled={available.length > 0}
            className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
          >
            {available.length > 0 ? 'Neue Missionen gesperrt' : '+ Missionen generieren'}
          </button>
        </div>

        {available.length > 0 && (
          <section>
            <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Verfügbar
            </h3>
            <div className="space-y-2">
              {available.map((m) => (
                <div key={m.id} className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-2">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <span className="text-xs font-bold">{m.title}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge(m.status)} border`}>
                      {m.client}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-2">{m.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-300 font-mono">
                      Belohnung: {m.rewardCredits.toLocaleString('de-DE')} CR
                    </span>
                    <button
                      onClick={() => handleAccept(m.id)}
                      className="text-xs font-bold text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40"
                    >
                      Annehmen
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {active.length > 0 && (
          <section>
            <h3 className="text-xs font-black text-amber-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Aktiv
            </h3>
            <div className="space-y-2">
              {active.map((m) => (
                <div key={m.id} className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-2">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <span className="text-xs font-bold">{m.title}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge(m.status)} border`}>
                      {m.client}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-2">{m.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-300 font-mono">
                      Frist: Turn {m.deadlineTurn ?? '—'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleComplete(m.id)}
                        className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40"
                      >
                        Abschließen
                      </button>
                      <button
                        onClick={() => handleFail(m.id)}
                        className="text-xs font-bold text-rose-400 hover:text-rose-300 underline decoration-rose-500/40"
                      >
                        Aufgeben
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(completed.length > 0 || failed.length > 0) && (
          <section>
            <h3 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Historie
            </h3>
            <div className="space-y-2">
              {[...completed, ...failed]
                .slice(0, 5)
                .map((m) => (
                  <div key={m.id} className="border border-slate-700/30 bg-slate-900/20 rounded-lg p-2">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <span className="text-xs font-bold">{m.title}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge(m.status)} border`}>
                        {m.client}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {m.rewardCredits.toLocaleString('de-DE')} CR
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {gameState.locationId} » Syndikat-Missionen
        </p>
      </div>
    </div>
  );
}
