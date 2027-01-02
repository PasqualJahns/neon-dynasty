import { useGame } from '../context/GameContext';
import { TRADE_GOODS, TRADE_TIERS, getDepotCapacity, getDepotUsed, isMainProduct, isDesiredGood } from '../data/gameData';
import { DEPOT_COST, DEPOT_UPGRADE_COST } from '../data/constants';

export default function DepotMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, storeGood, takeGood, upgradeDepot } = useGame();
  const depotData = gameState.depots[colony.id] || {};
  const usedCargo = Object.values(gameState.cargo).reduce((a: number, b: number) => a + b, 0);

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
            Depot · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Depot
        </p>
        <p className="text-xs text-slate-500">
          Aktuelle Stufe: <span className="font-bold text-slate-200">{depotData.level || 0}</span> · Kapazität:{' '}
          <span className="font-mono font-bold text-slate-200">{getDepotCapacity(gameState.depotLevels[colony.id] || 0)}</span> Einheiten · Belegt:{' '}
          <span className="font-mono font-bold text-slate-200">{getDepotUsed(depotData)}</span> /{' '}
          <span className="font-mono font-bold text-slate-200">{getDepotCapacity(gameState.depotLevels[colony.id] || 0)}</span>
        </p>
        <p className="text-[10px] text-slate-400">Fracht im Depot nach Zertifikatsstufen</p>

        <div className="w-full bg-[#3a2e1e]/20 rounded-full h-2 mb-3 overflow-hidden border border-cyan-500/40">
          <div
            className="bg-cyan-600 h-full rounded-full"
            style={{ width: `${Math.min((usedCargo / gameState.cargoCap) * 100, 100)}%` }}
          />
        </div>
      {['I', 'II', 'III'].map((tier) => {
        const tierGoods = TRADE_GOODS.filter((g) => g.tier === tier);
        if (tierGoods.length === 0) return null;
        const tierInfo = TRADE_TIERS[tier as keyof typeof TRADE_TIERS];
        return (
          <div key={tier} className="mb-3">
            <div className="flex items-center gap-2 mb-1 border-b border-slate-700/30 pb-1">
              <span className={`text-xs font-bold uppercase tracking-wider text-cyan-400`}>Zertifikat {tier} · {tierInfo.label}</span>
            </div>
            <div className="space-y-2">
              {tierGoods.map((good) => {
                const stored = depotData[good.id] || 0;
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
                      Depot: {stored} · An Bord: {owned}
                    </div>
                    <div className="flex gap-1 mt-2">
                      {owned > 0 && (
                        <button
                          onClick={() => storeGood(good.id, 1)}
                          disabled={usedCargo >= gameState.cargoCap || owned === 0}
                          className="px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          +1 Einlagern
                        </button>
                      )}
                      {stored > 0 && (
                        <button
                          onClick={() => takeGood(good.id, 1)}
                          disabled={usedCargo >= gameState.cargoCap || stored === 0}
                          className="px-2 py-1 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          +1 Auslagern
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3 mt-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Depot-Ausbau
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mb-1">
            Aktuelle Stufe: <span className="font-bold text-slate-200">{depotData.level || 0}</span> · Kapazität:{' '}
            <span className="font-mono font-bold text-slate-200">{getDepotCapacity(gameState.depotLevels[colony.id] || 0)}</span> Einheiten
          </p>
          <p className="text-[10px] text-slate-500 font-mono mb-2">
            Kosten:{' '}
            <span className="font-bold text-slate-200">
              {(depotData.level === 0 ? DEPOT_COST : DEPOT_UPGRADE_COST).toLocaleString('de-DE')}
            </span>{' '}
            CR
          </p>
          <button
            onClick={upgradeDepot}
            disabled={gameState.credits < (depotData.level === 0 ? DEPOT_COST : DEPOT_UPGRADE_COST)}
            className={`w-full py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 ${gameState.credits < (depotData.level === 0 ? DEPOT_COST : DEPOT_UPGRADE_COST) ? 'disabled:opacity-50 disabled:cursor-not-allowed' : 'cursor-pointer'}`}
          >
            Depot erweitern
          </button>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Depot
        </p>
      </div>
    </div>
  );
}

