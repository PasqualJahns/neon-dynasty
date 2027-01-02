import React from 'react';

export default function ColonyInfoMenu({ colony, onBuy, onClose, market, depots, depotLevel, rivals }) {
  const wealthCoins = '○'.repeat(colony.wealth || 5);

  return (
    <div
      className="relative rounded-xl overflow-hidden shadow-lg border border-amber-500/40 space-y-0"
      style={{
        backgroundImage:
          'linear-gradient(135deg, #f3e5ab 0%, #e6cf8a 25%, #d4b86e 50%, #f3e5ab 75%, #e6cf8a 100%)',
        backgroundSize: '200% 200%',
        animation: 'parchment-shift 8s ease-in-out infinite',
      }}
    >
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      {/* Ornamentale Ecken */ }
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-amber-600/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-amber-600/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-amber-600/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-amber-600/60" />

      <div className="relative z-10 p-2 md:p-3 text-[#3a2e1e]">

        {/* Kopfzeile */ }
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base md:text-lg font-black tracking-widest text-[#4a3728] drop-shadow-md uppercase italic">
            Information {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={onClose}
            className="text-xs font-bold text-[#6b4a1e] underline decoration-amber-500/40 hover:text-[#8a621e] transition-colors"
          >
            ← Zurück zur Sternenkarte
          </button>
        </div>

        {/* Grunddaten */ }
        <div className="space-y-1 mb-3 text-sm font-bold tracking-wide">
          <div className="flex justify-between border-b border-amber-600/30 pb-1">
            <span className="text-[#5c4a2e]">Einwohner:</span>
            <span className="text-[#2a1f10]">{colony.population?.toLocaleString('de-DE') || '18.399'}</span>
          </div>
          <div className="flex justify-between border-b border-amber-600/30 pb-1">
            <span className="text-[#5c4a2e]">Reichtum:</span>
            <span className="text-amber-600 font-mono tracking-widest">{wealthCoins}</span>
          </div>
          <div className="flex justify-between border-b border-amber-600/30 pb-1">
            <span className="text-[#5c4a2e]">Steuer:</span>
            <span className="text-[#2a1f10]">{colony.taxRate || '15%'}</span>
          </div>
          <div className="flex justify-between border-b border-amber-600/30 pb-1">
            <span className="text-[#5c4a2e]">Lohnniveau:</span>
            <span className="text-[#2a1f10]">{colony.wageLevel || 'normal'}</span>
          </div>
          <div className="flex justify-between border-b border-amber-600/30 pb-1">
            <span className="text-[#5c4a2e]">Katastrophe:</span>
            <span className="text-[#2a1f10]">{colony.disaster || 'Keine'}</span>
          </div>
        </div>

        {/* Produktion & begehrte Güter */ }
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
          <div className="border border-amber-600/30 p-2 rounded bg-[#fdf6e3]/40">
            <h3 className="text-xs font-black text-[#4a3728] mb-1 uppercase tracking-wider border-b border-amber-600/20 pb-0.5">
              Hauptproduktion
            </h3>
            <div className="text-lg md:text-xl flex gap-1 flex-wrap">
              {(colony.mainProduction || ['🐑', '🍷', '⚔']).map((icon, i) => (
                <span key={i} className="drop-shadow">
                  {icon}
                </span>
              ))}
            </div>
          </div>

          <div className="border border-amber-600/30 p-2 rounded bg-[#fdf6e3]/40">
            <h3 className="text-xs font-black text-[#4a3728] mb-1 uppercase tracking-wider border-b border-amber-600/20 pb-0.5">
              Begehrte Güter
            </h3>
            <div className="text-lg md:text-xl flex gap-1 flex-wrap">
              {(colony.desiredGoods || ['📜', '🔴', '📄']).map((icon, i) => (
                <span key={i} className="drop-shadow">
                  {icon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Lager-Eröffnung */ }
        <div className="border-2 border-amber-600/50 bg-[#fdf6e3]/30 rounded-lg p-3">
          <h3 className="text-sm font-black text-[#4a3728] mb-2 uppercase tracking-wider">
            Lager eröffnen
          </h3>
          <p className="text-sm text-[#5c4a2e] mb-4">
            Ein Kontor auf {colony.name} gründen und Lager für{' '}
            <span className="font-black text-[#2a1f10]">{colony.buyCost?.toLocaleString('de-DE') || '33.520'}</span>{' '
            }Taler eröffnen!
          </p>
          <button
            onClick={onBuy}
            disabled={!onBuy}
            className={`w-full py-1 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all ${
              !onBuy
                ? 'bg-amber-300 border-amber-400 hover:bg-amber-400 cursor-not-allowed opacity-70'
                : 'bg-[#b8860b] border-amber-600 text-white hover:bg-amber-600 hover:shadow-[0_0_25px_rgba(212,145,42,0.6)] cursor-pointer'
            }`}
          >
            {onBuy ? 'Lager eröffnen' : 'Nicht verfügbar'}
          </button>
        </div>

        <p className="mt-3 text-[10px] text-[#6b552e] font-mono tracking-wider text-center">
          Neon Dynasty › {colony.name} › Kolonie-Information
        </p>
      </div>
    </div>
  );
}
