import { useGame } from '../context/GameContext';

export default function ColonyInfoMenu({
  onBuy,
  onClose,
}: {
  onBuy?: (good?: any, amount?: number) => void;
  onClose: () => void;
}) {
  const { colony } = useGame();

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
        <div className="space-y-2 mb-3">
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400 text-sm">Einwohner:</span>
            <span className="text-slate-200 font-mono text-sm">{colony.population?.toLocaleString('de-DE') || '18.399'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Reichtum:</span>
              <span className="text-xs font-mono text-cyan-400">{Math.round(((colony.wealth || 5) / 10) * 100)}%</span>
            </div>
            <div className="wealth-bar">
              <div className="wealth-bar-fill" style={{ width: `${Math.min(100, ((colony.wealth || 5) / 10) * 100)}%` }} />
            </div>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400 text-sm">Steuer:</span>
            <span className="text-slate-200 text-sm">{colony.taxRate || '15%'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400 text-sm">Lohnniveau:</span>
            <span className="text-slate-200 text-sm">{colony.wageLevel || 'normal'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span className="text-slate-400 text-sm">Katastrophe:</span>
            <span className="text-slate-200 text-sm">{colony.disaster || 'Keine'}</span>
          </div>
        </div>

        {/* Produktion & begehrte Güter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
          <div className="border border-cyan-500/30 bg-slate-900/40 p-2 rounded card-transition glow-cyan">
            <h3 className="text-xs font-black text-cyan-400 mb-1 uppercase tracking-wider border-b border-cyan-500/30 pb-0.5">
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

          <div className="border border-amber-500/30 bg-slate-900/40 p-2 rounded card-transition glow-amber">
            <h3 className="text-xs font-black text-amber-400 mb-1 uppercase tracking-wider border-b border-amber-500/30 pb-0.5">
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
        <div className="border-2 border-cyan-500/50 bg-slate-900/30 rounded-lg p-3 card-transition glow-cyan">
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
              className={`w-full py-1.5 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] hover:glow-cyan cursor-pointer`}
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
