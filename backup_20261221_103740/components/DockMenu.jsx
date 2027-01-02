import React from 'react';
import { sound } from '../utils/soundEngine';

const DockMenu = ({ currentColony, activeColonyId, handleTravel, COLONIES, rivals, credits, cargo, cargoCap, setActiveBuilding }) => {
  const canTravel = currentColony.connections.length > 0;
  const usedCargo = Object.values(cargo || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6" style={{ backgroundImage: `url('/img/dock_menu.jpg')`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300">Raumdock · {currentColony.name}</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <p className="text-[10px] text-slate-500 mb-1">Neon Dynasty · {currentColony.name} · Raumdock</p>
      <div className="bg-slate-800/40 backdrop-blur-sm p-4 rounded-lg border border-slate-500/30">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Reise zu anderen Kolonien</h3>
        <div className="space-y-2">
          {COLONIES.map((col) => {
            const isHere = col.id === activeColonyId;
            const canTravel = currentColony.connections.includes(col.id);
            const rivalCount = rivals.filter((r) => r.location === col.id).length;
            const fuelCost = col.risk === 'high' ? 800 : col.risk === 'medium' ? 500 : 300;

            return (
              <button key={col.id} onClick={() => canTravel && !isHere && handleTravel(col.id)} disabled={!canTravel || isHere} className={`flex items-center justify-between bg-slate-950/90 p-3 rounded-lg border backdrop-blur-md transition ${isHere ? 'bg-amber-500/95 text-slate-950 border-amber-200 shadow-lg shadow-amber-500/50' : canTravel ? 'text-cyan-300 border-cyan-400 hover:bg-cyan-500 hover:text-slate-950 cursor-pointer shadow-md shadow-cyan-500/30' : 'text-slate-400 border-slate-700/80 cursor-not-allowed'}`}>
                <div>
                  <div className="font-medium">{col.name}</div>
                  <div className="text-xs text-slate-500">Risiko: {col.risk} · {fuelCost} CR Treibstoff</div>
                  {rivalCount > 0 && <span className="text-[10px] text-rose-400">• {rivalCount} Rival(e)</span>}
                </div>
                {canTravel && !isHere && <span className="text-xs font-mono text-cyan-400">→ Reisen</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="bg-slate-800/40 backdrop-blur-sm p-4 rounded-lg border border-slate-500/30">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Schiffsinfo</h3>
        <p className="text-xs text-slate-400">Frachtraum: {usedCargo} / {cargoCap} · Standort: {currentColony.name}</p>
      </div>
    </div>
  );
};

export default DockMenu;