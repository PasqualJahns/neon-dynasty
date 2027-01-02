import React, { useMemo } from 'react';
import { TRADE_GOODS, TRADE_TIERS, getAvailableGoods, isMainProduct, isDesiredGood } from '../data/gameData';
import { sound } from '../utils/soundEngine';

const ExchangeMenu = ({ currentColony, activeColonyId, cargo, market, handleBuy, handleSell, credits, setActiveBuilding, getPrice }) => {
  const availableGoods = useMemo(() => getAvailableGoods(currentColony.id), [currentColony.id]);
  const tierGroups = useMemo(() => {
    const groups = {};
    ['I', 'II', 'III'].forEach((tier) => {
      const tierGoods = TRADE_GOODS.filter((g) => g.tier === tier && availableGoods.includes(g.id));
      if (tierGoods.length > 0) {
        groups[tier] = tierGoods;
      }
    });
    return groups;
  }, [availableGoods]);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6" style={{ backgroundImage: `url('/img/stock_market_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300">Handelsbörse: {currentColony.name}</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <p className="text-[10px] text-slate-500 mb-1">Neon Dynasty · {currentColony.name} · Handelsbörse</p>
      <p className="text-xs text-slate-400 mb-2">{currentColony.desc}</p>
      <p className="text-xs text-slate-500 mb-2">Verfügbare Waren auf {currentColony.name}</p>
      {Object.entries(tierGroups).map(([tier, tierGoods]) => {
        const tierInfo = TRADE_TIERS[tier];
        return (
          <div key={tier} className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold uppercase tracking-wider ${tierInfo.color}`}>Zertifikat {tier} · {tierInfo.label}</span>
            </div>
            <div className="space-y-2">
              {tierGoods.map((good) => {
                const price = getPrice(currentColony, good);
                const marketPressure = market[currentColony.id]?.[good.id] || 0;
                const owned = cargo[good.id] || 0;
                const main = isMainProduct(currentColony.id, good.id);
                const desired = isDesiredGood(currentColony.id, good.id);
                return (
                  <div key={good.id} className="flex flex-wrap items-center justify-between bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="font-medium text-slate-200">{good.name}</div>
                      {main && <span className="text-[10px] text-amber-400 bg-amber-950/40 border border-amber-500/30 px-1.5 py-0.5 rounded">▲ Hauptprodukt</span>}
                      {desired && <span className="text-[10px] text-rose-400 bg-rose-950/40 border border-rose-500/30 px-1.5 py-0.5 rounded">★ Begehrt</span>}
                    </div>
                    <div className="text-xs text-slate-400">
                      Preis: <span className="text-emerald-400 font-mono">{price} CR</span> · Bestand: <span className="text-cyan-300 font-mono">{owned}</span>
                    </div>
                    {marketPressure !== 0 && (
                      <div className={`text-[10px] ${marketPressure > 0 ? 'text-rose-400' : 'text-emerald-400'} font-mono mt-0.5`}>
                        {marketPressure > 0 ? '↑ Knapp' : '↓ Überschuss'} ({Math.abs(Math.round(marketPressure * 100))}%)
                      </div>
                    )}
                    <div className="flex gap-1">
                      <button onClick={() => handleBuy(good, 1)} className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 rounded text-xs hover:bg-emerald-600/30">+1 Kaufen</button>
                      <button onClick={() => handleBuy(good, 5)} className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 rounded text-xs hover:bg-emerald-600/30">+5</button>
                      <button onClick={() => handleSell(good, 1)} className="px-3 py-1 bg-amber-600/20 border border-amber-500/50 text-amber-300 rounded text-xs hover:bg-amber-600/30">-1 Verkaufen</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExchangeMenu;