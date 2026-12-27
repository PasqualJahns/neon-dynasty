import { useMemo } from 'react';
import { TRADE_GOODS, TRADE_TIERS, getAvailableGoods, isMainProduct, isDesiredGood } from '../data/gameData';
import { useGame } from '../context/GameContext';

export default function ExchangeMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, buy, sell, getPrice } = useGame();
  const availableGoods = useMemo(() => getAvailableGoods(colony.id), [colony.id]);
  const tierGroups = useMemo(() => {
    const groups: Record<string, typeof TRADE_GOODS[number][]> = {};
    ['I', 'II', 'III'].forEach((tier) => {
      const tierGoods = TRADE_GOODS.filter((g) => g.tier === tier && availableGoods.includes(g.id));
      if (tierGoods.length > 0) {
        groups[tier] = tierGoods;
      }
    });
    return groups;
  }, [availableGoods]);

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
            Handelsbörse
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Handelsbörse
        </p>
        <p className="text-xs text-slate-500">{colony.desc}</p>
        <p className="text-[10px] text-slate-400">Verfügbare Waren auf {colony.name}</p>

        {Object.entries(tierGroups).map(([tier, tierGoods]) => {
          const tierInfo = TRADE_TIERS[tier as keyof typeof TRADE_TIERS];
          return (
            <div key={tier} className="mb-3">
              <div className="flex items-center gap-2 mb-1 border-b border-slate-700/30 pb-1">
                <span className={`text-xs font-bold uppercase tracking-wider text-cyan-400`}>Zertifikat {tier} · {tierInfo.label}</span>
              </div>
              <div className="space-y-2">
                {tierGoods.map((good) => {
                  const price = getPrice(colony, good);
                  const marketPressure = gameState.market[colony.id]?.[good.id] || 0;
                  const owned = gameState.cargo[good.id] || 0;
                  const main = isMainProduct(colony.id, good.id);
                  const desired = isDesiredGood(colony.id, good.id);
                  return (
                    <div key={good.id} className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-2.5 gap-2 flex flex-wrap items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="font-bold text-xs text-[#3a2e1e]">{good.name}</div>
                        {main && <span className="text-[10px] text-cyan-400 font-black">↑ Hauptprodukt</span>}
                        {desired && <span className="text-[10px] text-slate-400 font-black">↓ Begehrt</span>}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {price.toLocaleString('de-DE')} CR · Bestand: {owned}
                      </div>
                      {marketPressure !== 0 && (
                        <div className={`text-[10px] font-mono ${marketPressure > 0 ? 'text-[#8a1c1c]' : 'text-slate-200'}`}>
                          {marketPressure > 0 ? '↑ Knapp' : '↓ Überschuss'} ({Math.abs(Math.round(marketPressure * 100))}%)
                        </div>
                      )}
                      <div className="flex gap-1 mt-2">
                        <button onClick={() => buy(good, 1)} className="px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer">
                          +1 Kaufen
                        </button>
                        <button onClick={() => buy(good, 5)} className="px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer">
                          +5
                        </button>
                        <button onClick={() => sell(good, 1)} className="px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer">
                          -1 Verkaufen
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Markt
        </p>
      </div>
    </div>
  );
}

