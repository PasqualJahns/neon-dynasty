import { useGame } from '../context/GameContext';
import { sound } from '../utils/soundEngine';
import { STOCKS, StockId } from '../data/stocks';

export default function StockMarket({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, buyStock, sellStock, updateHeat, updateFactionReputation } = useGame();
  const stocks = gameState.stockPrices || {};
  const portfolio = gameState.stocks || {};

  const handleBuy = (id: StockId) => {
    const stock = STOCKS.find((s) => s.id === id);
    if (!stock) return;
    if ((gameState.credits || 0) < stock.basePrice) {
      sound.playError();
      return;
    }
    sound.playTrade('buy');
    buyStock(id, 1);
    if (id === 'underworld') {
      updateHeat(5);
      updateFactionReputation('police', -2);
      updateFactionReputation('underworld', 2);
    }
  };

  const handleSell = (id: StockId) => {
    const owned = portfolio[id];
    if (!owned || owned.amount <= 0) {
      sound.playError();
      return;
    }
    sound.playTrade('sell');
    sellStock(id, 1);
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-slate-700/30 space-y-0">
      <div className="absolute inset-0 bg-[#1a1a2e]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Neo-Börse · {colony?.name.split(' ')[0] ?? 'Neon'}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu Stadt
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » {colony?.name} » Aktienmarkt
        </p>

        {(gameState.heat || 0) > 50 && (
          <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-2 text-xs text-amber-300 font-mono">
            ⚠ Heat {gameState.heat}/100 – illegale Aktien riskieren Ermittlungen.
          </div>
        )}

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Portfolio
          </h3>
          {Object.entries(portfolio).length === 0 ? (
            <p className="text-[10px] text-slate-500 text-center">Keine Aktien im Besitz.</p>
          ) : (
            <div className="space-y-1">
              {Object.entries(portfolio).map(([id, holding]) => {
                const stock = STOCKS.find((s) => s.id === id as StockId);
                const currentPrice = stocks[id as StockId] ?? stock?.basePrice ?? 100;
                const currentValue = holding.amount * currentPrice;
                const invested = holding.amount * holding.avgPrice;
                const pnl = currentValue - invested;
                const pnlPct = invested > 0 ? ((pnl / invested) * 100).toFixed(1) : '0.0';
                return (
                  <div key={id} className="flex justify-between items-center bg-slate-800/30 rounded p-1.5 text-xs">
                    <div>
                      <div className="font-bold text-slate-200">{stock?.name ?? id}</div>
                      <div className="text-[10px] text-slate-500">
                        {holding.amount}x @ {holding.avgPrice.toFixed(2)} CR
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className={pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {pnl >= 0 ? '+' : ''}{pnl.toFixed(0)} CR ({pnlPct}%
                      </div>
                      <div className="text-slate-400">{currentValue.toFixed(0)} CR</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Aktuelle Kurse
          </h3>
          <div className="space-y-1.5">
            {STOCKS.map((stock) => {
              const price = stocks[stock.id] ?? stock.basePrice;
              const owned = portfolio[stock.id]?.amount ?? 0;
              return (
                <div key={stock.id} className="flex justify-between items-center bg-slate-800/30 rounded p-1.5 text-xs">
                  <div>
                    <div className="font-bold text-slate-200">{stock.name}</div>
                    <div className="text-[10px] text-slate-500">{stock.description}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-slate-300">{price.toFixed(2)} CR</div>
                    <div className="flex gap-1">
                      {owned > 0 && (
                        <button
                          onClick={() => handleSell(stock.id)}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 hover:text-emerald-300 transition"
                          disabled={gameState.heat > 80 && stock.id === 'underworld'}
                        >
                          Verkaufen
                        </button>
                      )}
                      {(gameState.credits || 0) >= price && (
                        <button
                          onClick={() => handleBuy(stock.id)}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-900/20 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/30 hover:text-cyan-300 transition"
                          disabled={
                            gameState.heat > 80 &&
                            (stock.id === 'underworld' || stock.faction === 'underworld')
                          }
                        >
                          Kaufen
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » Börse » Kurse live
        </p>
      </div>
    </div>
  );
}