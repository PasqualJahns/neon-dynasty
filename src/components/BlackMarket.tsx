import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  BLACK_MARKET_GOODS,
  BLACK_MARKET_FRONT,
  getBlackMarketPrice,
} from '../data/blackMarketGoods';
import { useGame } from '../context/GameContext';

export default function BlackMarket({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, buyBlackMarket, sellBlackMarket } = useGame();
  const suspicion = gameState.suspicion || 0;
  const credits = gameState.credits || 0;
  const blackMarketClosedUntil = gameState.blackMarketClosedUntil || 0;
  const isClosed = blackMarketClosedUntil > gameState.turn;
  const remainingTurns = Math.max(0, blackMarketClosedUntil - gameState.turn);

  const goodsWithPrices = useMemo(
    () =>
      BLACK_MARKET_GOODS.map((good) => ({
        ...good,
        price: getBlackMarketPrice(good, suspicion),
        owned: gameState.cargo?.[good.id] || 0,
      })),
    [suspicion, gameState.cargo],
  );

  const detectionRisk = Math.min(0.95, 0.15 + suspicion * 0.008);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-rose-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a0f0f]/15 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-rose-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-rose-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-rose-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-rose-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-rose-400 drop-shadow-md uppercase italic">
            Schwarzer Markt
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-rose-500/40 hover:text-rose-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Schwarzmarkt · Unregistriert
        </p>

        <div className="bg-slate-900/40 border border-rose-500/30 rounded-lg p-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-rose-400 uppercase">Polizei-Aufmerksamkeit</span>
            <span className="text-xs font-mono font-bold">{suspicion} / 100</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-600">
            <div
              className={`h-full transition-all duration-500 ${
                suspicion > 70
                  ? 'bg-rose-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]'
                  : suspicion > 40
                    ? 'bg-amber-500'
                    : 'bg-slate-500'
              }`}
              style={{ width: `${Math.min(100, suspicion)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] mt-1">
            <span className="text-slate-500">Entdeckungsrisiko pro Handel</span>
            <span className="text-rose-400 font-mono font-bold">{Math.round(detectionRisk * 100)}%</span>
          </div>
        </div>

        {isClosed ? (
          <div className="bg-rose-900/20 border border-rose-500/30 rounded-lg p-4 text-center">
            <h3 className="text-sm font-black text-rose-400 uppercase mb-1">Geschlossen</h3>
            <p className="text-[10px] text-rose-200 mb-2">
              🚨 {BLACK_MARKET_FRONT.frontName} wurde von der Polizei geräumt.
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Wieder geöffnet in {remainingTurns} Turn(s).
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {goodsWithPrices.map((good) => {
              const canBuy = credits >= good.price;
              const isHighRisk = good.risk > 0.35;
              return (
                <div
                  key={good.id}
                  className={`border rounded-lg p-2.5 gap-2 flex flex-wrap items-center justify-between ${
                    isHighRisk ? 'border-rose-500/40 bg-rose-950/10' : 'border-slate-700/30 bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    <div className="font-bold text-xs text-[#3a2e1e]">{good.name}</div>
                    <span className={`text-[10px] uppercase tracking-wider font-bold ${
                      isHighRisk ? 'text-rose-500' : 'text-amber-400'
                    }`}>
                      {Math.round(good.risk * 100)}% Risiko
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{good.category}</span>
                    <span className="text-[10px] text-slate-500 font-mono ml-2">
                      Bestand: {good.owned}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {good.price.toLocaleString('de-DE')} CR
                  </div>
                  <div className="flex gap-1 mt-2">
                    <button
                      onClick={() => buyBlackMarket(good.id, 1)}
                      disabled={!canBuy || good.owned >= 50}
                      className={`px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        canBuy
                          ? isHighRisk
                            ? 'bg-rose-900/60 border-rose-500 text-rose-200 hover:bg-rose-700'
                            : 'bg-amber-900/40 border-amber-500 text-amber-200 hover:bg-amber-700'
                          : 'bg-slate-800 border-slate-600 text-slate-500'
                      }`}
                    >
                      +1 Kaufen
                    </button>
                    <button
                      onClick={() => sellBlackMarket(good.id, 1)}
                      disabled={good.owned === 0}
                      className={`px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        good.owned > 0
                          ? 'bg-cyan-900/40 border-cyan-500 text-cyan-200 hover:bg-cyan-700'
                          : 'bg-slate-800 border-slate-600 text-slate-500'
                      }`}
                    >
                      -1 Verkaufen
                    </button>
                  </div>
                  <div className={`text-[10px] font-mono ${isHighRisk ? 'text-rose-400' : 'text-amber-400'}`}>
                    {good.category}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Schwarzmarkt
        </p>
      </div>
    </div>
  );
}