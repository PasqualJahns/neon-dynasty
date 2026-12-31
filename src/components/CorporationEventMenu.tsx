import { useGame } from '../context/GameContext';

interface CorporationEventMenuProps {
  onClose: () => void;
}

export function CorporationEventMenu({ onClose }: CorporationEventMenuProps) {
  const { corporationEvent, applyEventPriceModifier, heat, credits } = useGame();

  if (!corporationEvent) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 p-6 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-2xl font-bold text-rose-300">Korporations-Event</h2>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-rose-500/30 rounded text-rose-100 text-sm"
        >
          Schließen
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4">
        <div className="bg-rose-900/40 border border-rose-500/30 rounded-xl p-4">
          <h3 className="text-rose-200 font-semibold mb-2">{corporationEvent.title}</h3>
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
            <span className="text-cyan-400 font-mono">Heat: {heat}</span>
            <span className="text-emerald-400 font-mono">Credits: {credits.toLocaleString('de-DE')} CR</span>
            <span className="text-rose-400 font-mono">Faktion: {corporationEvent.faction}</span>
            <span className="text-amber-400 font-mono">Verbleibend: {corporationEvent.turnsLeft} Turns</span>
          </div>
        </div>

        <h3 className="text-cyan-300 font-semibold mb-2">Warenpreis-Modifikatoren</h3>
        <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 mb-4">
          {Object.entries(corporationEvent.priceModifier).map(([goodId, modifier]) => (
            <div key={goodId} className="bg-slate-800 border border-slate-700 rounded-lg p-3">
              <h4 className="text-cyan-200 font-semibold text-sm">{goodId}</h4>
              <p className={`text-xs font-bold mt-1 ${
                modifier > 1 ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                {modifier > 1 ? '+' : ''}{((modifier - 1) * 100).toFixed(0)}%
              </p>
              <p className="text-slate-400 text-xs">
                Beispielpreis: {applyEventPriceModifier(100, goodId)} CR
              </p>
            </div>
          ))}
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
          <p className="text-sm text-slate-300">
            Während dieses Events sind die Warenpreise verändert und sich das Heat-Level pro Turn um
            {corporationEvent.heatPerTurn > 0 ? '+' : ''}{corporationEvent.heatPerTurn} ändert.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={onClose}
          className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold transition"
        >
          Verstanden
        </button>
      </div>
    </div>
  );
}