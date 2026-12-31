import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';

export default function AdvertisingMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const {
    gameState,
    colony,
    advertise,
    advertisingActive,
    advertisingUntilTurn,
    advertisingColonyId,
    credits,
  } = useGame();

  const canAfford = credits >= 5000;
  const isActive = advertisingActive && advertisingColonyId === gameState.locationId;

  const handleAdvertise = () => {
    if (!canAfford) {
      sound.playError();
      return;
    }
    if (isActive) {
      sound.playError();
      return;
    }
    sound.playTrade('buy');
    advertise();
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
            Werbeagentur · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » {colony.name} » Werbeagentur
        </p>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Kampagne
          </h3>
          <p className="text-sm text-slate-400 mb-1">
            Schalte eine Werbekampagne in dieser Kolonie. Erhöht die Reputation bei
            Bürgern und der Unterwelt und verbessert Verkaufspreise für 5 Turns.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-2">
            <div>Kosten: <span className="text-slate-200">5.000 CR</span></div>
            <div>Dauer: <span className="text-slate-200">5 Turns</span></div>
            <div>Reputation: <span className="text-slate-200">+10 Bürger</span></div>
            <div>Preise: <span className="text-slate-200">+5 % Verkauf</span></div>
          </div>

          {isActive && (
            <div className="mt-2 p-2 bg-green-900/20 border border-green-500/30 rounded text-[10px] text-green-400 font-mono">
              Aktiv bis Turn {advertisingUntilTurn} in {colony.name}
            </div>
          )}

          <button
            onClick={handleAdvertise}
            disabled={!canAfford || isActive}
            className={`w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all ${
              canAfford && !isActive
                ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer'
                : 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isActive ? 'Bereits aktiv' : 'Kampagne starten (5.000 CR)'}
          </button>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Werbung
        </p>
      </div>
    </div>
  );
}