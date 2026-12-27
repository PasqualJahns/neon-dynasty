import { useGame } from '../context/GameContext';

export default function ColonyInfoMenu({
  onBuy,
  onClose,
}: {
  onBuy?: (good?: any, amount?: number) => void;
  onClose: () => void;
}) {
  const { colony } = useGame();
  const wealthCoins = '●'.repeat(colony.wealth || 5);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 bg-slate-950/80 backdrop-blur-lg">
      <div className="relative z-10 p-3 md:p-4 text-slate-200 space-y-4">

        {/* Kopfzeile */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Information {colony.name.split(' ')[0]}
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-xs font-bold text-cyan-400 underline decoration-cyan-500/40 hover:text-cyan-200 transition-colors"
            >
              Schließen
            </button>
          )}
        </div>

        {/* Grunddaten */}
        <div className="space-y-1 mb-3 text-sm font-bold tracking-wide">
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400">Einwohner:</span>
            <span className="text-slate-200 font-mono">{colony.population?.toLocaleString('de-DE') || '18.399'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400">Reichtum:</span>
            <span className="text-cyan-400 font-mono tracking-widest">{wealthCoins}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400">Steuer:</span>
            <span className="text-slate-200">{colony.taxRate || '15%'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400">Lohnniveau:</span>
            <span className="text-slate-200">{colony.wageLevel || 'normal'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400">Katastrophe:</span>
            <span className="text-slate-200">{colony.disaster || 'Keine'}</span>
          </div>
        </div>

        {/* Produktion & begehrte Güter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
          <div className="border border-slate-700/50 bg-slate-900/40 p-2 rounded">
            <h3 className="text-xs font-black text-cyan-400 mb-1 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Hauptproduktion
            </h3>
            <div className="text-lg md:text-xl flex gap-1 flex-wrap">
              {(colony.mainProduction || ['🏭', '🏭', '🏭']).map((icon, i) => (
                <span key={i} className="drop-shadow">
                  {icon}
                </span>
              ))}
            </div>
          </div>

          <div className="border border-slate-700/50 bg-slate-900/40 p-2 rounded">
            <h3 className="text-xs font-black text-cyan-400 mb-1 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Begehrte Güter
            </h3>
            <div className="text-lg md:text-xl flex gap-1 flex-wrap">
              {(colony.desiredGoods || ['🍞', '🥩', '👷']).map((icon, i) => (
                <span key={i} className="drop-shadow">
                  {icon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Lager-Eröffnung */}
        <div className="border-2 border-cyan-500/50 bg-slate-900/30 rounded-lg p-3">
          <h3 className="text-sm font-black text-cyan-400 mb-2 uppercase tracking-wider">
            Lager eröffnen
          </h3>
          <p className="text-sm text-slate-400 mb-4">
            Ein Kontor auf {colony.name} gründen und Lager für{' '}
            <span className="font-black text-slate-200">{colony.buyCost?.toLocaleString('de-DE') || '33.520'}</span>{' '}
            CR eröffnen!
          </p>
          {onBuy && (
            <button
              onClick={onBuy}
              className={`w-full py-1 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer`}
            >
              Lager eröffnen
            </button>
          )}
        </div>

        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » {colony.name} » Kolonie-Information
        </p>
      </div>
    </div>
  );
}
