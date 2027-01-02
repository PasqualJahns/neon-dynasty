import React from 'react';
import { TRADE_GOODS, TRADE_TIERS, getDepotCapacity, getDepotUsed, GOODS, isMainProduct, isDesiredGood } from '../data/gameData';
import { sound } from '../utils/soundEngine';

const DepotMenu = ({ currentColony, activeColonyId, cargo, depots, depotLevels, handleStoreGood, handleTakeGood, upgradeDepot, credits, logs, setActiveBuilding }) => {
  const depotData = depots[activeColonyId] || {};
  const usedCargo = Object.values(cargo).reduce((a, b) => a + b, 0);
  const cargoCap = currentColony.cargoCap || 100;

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6" style={{ backgroundImage: `url('/img/depot_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300">Depot: {currentColony.name}</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <p className="text-[10px] text-slate-500 mb-1">Neon Dynasty · {currentColony.name} · Depot</p>
      <p className="text-xs text-slate-400 mb-2">Aktuelle Stufe: <span className="text-amber-400">{depotData.level || 0}</span> · Kapazität: {getDepotCapacity(depotLevels[activeColonyId] || 0)} Einheiten · Belegt: {getDepotUsed(depotData)} / {getDepotCapacity(depotLevels[activeColonyId] || 0)}</p>
      <p className="text-xs text-slate-500 mb-4">Fracht im Depot nach Zertifikatsstufen</p>
      {['I', 'II', 'III'].map((tier) => {
        const tierGoods = TRADE_GOODS.filter((g) => g.tier === tier);
        if (tierGoods.length === 0) return null;
        const tierInfo = TRADE_TIERS[tier];
        return (
          <div key={tier} className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold uppercase tracking-wider ${tierInfo.color}`}>Zertifikat {tier} · {tierInfo.label}</span>
            </div>
            <div className="space-y-2">
              {tierGoods.map((good) => {
                const stored = depotData[good.id] || 0;
                const owned = cargo[good.id] || 0;
                const main = isMainProduct(activeColonyId, good.id);
                const desired = isDesiredGood(activeColonyId, good.id);
                return (
                  <div key={good.id} className="flex flex-wrap items-center justify-between bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="font-medium text-slate-200">{good.name}</div>
                      {main && <span className="text-[10px] text-amber-400 bg-amber-950/40 border border-amber-500/30 px-1.5 py-0.5 rounded">▲ Hauptprodukt</span>}
                      {desired && <span className="text-[10px] text-rose-400 bg-rose-950/40 border border-rose-500/30 px-1.5 py-0.5 rounded">★ Begehrt</span>}
                    </div>
                    <div className="text-xs text-slate-400">
                      Im Depot: <span className="text-cyan-300 font-mono">{stored}</span> · An Bord: <span className="text-emerald-400 font-mono">{owned}</span>
                    </div>
                    <div className="flex gap-1">
                      {owned > 0 && (
                        <button onClick={() => handleStoreGood(good.id, 1)} className={`px-3 py-1 bg-cyan-600/20 border border-cyan-500/50 text-cyan-300 rounded text-xs hover:bg-cyan-600/30 ${cargoCap >= usedCargo + 1 ? '' : 'opacity-50 cursor-not-allowed'}`} disabled={usedCargo >= cargoCap || owned === 0}>+1 Einlagern</button>
                      )}
                      {stored > 0 && (
                        <button onClick={() => handleTakeGood(good.id, 1)} className={`px-3 py-1 bg-amber-600/20 border border-amber-500/50 text-amber-300 rounded text-xs hover:bg-amber-600/30 ${usedCargo >= cargoCap ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={usedCargo >= cargoCap || stored === 0}>+1 Auslagern</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="bg-slate-800/40 backdrop-blur-sm p-4 rounded-lg border border-slate-500/30 mt-4">
        <h3 className="text-sm font-semibold text-slate-300 mb-2">Depot-Ausbau</h3>
        <p className="text-xs text-slate-400 mb-2">
          Aktuelle Stufe: <span className="text-amber-400">{depotData.level || 0}</span> · Kapazität: {getDepotCapacity(depotLevels[activeColonyId] || 0)} Einheiten
        </p>
        <button onClick={upgradeDepot} className="px-4 py-2 bg-cyan-600/20 border border-cyan-500/50 text-cyan-300 rounded-lg text-xs">Depot erweitern</button>
      </div>
    </div>
  );
};

export default DepotMenu;