import React from 'react';
import { sound } from '../utils/soundEngine';

const TownHallMenu = ({ currentColony, factories, buildFactory, credits, sound, setActiveBuilding, updateState, addLog, turn }) => {
  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6" style={{ backgroundImage: `url('/img/town_hall_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300">Rathaus · {currentColony.name}</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <p className="text-[10px] text-slate-500 mb-1">Neon Dynasty · {currentColony.name} · Rathaus</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30">
          <p className="text-xs text-slate-400 mb-2">Aktuelle Fabrik hier: <span className="text-amber-400">{factories[currentColony.id] || 'Keine'}</span></p>
          <div className="flex gap-2">
            <button onClick={() => buildFactory('synthBio')} className="px-2.5 py-1.5 bg-cyan-600/20 border border-cyan-500/50 rounded text-xs text-cyan-300">Synth-Bio Werk (12k CR)</button>
            <button onClick={() => buildFactory('synthWorkers')} className="px-2.5 py-1.5 bg-cyan-600/20 border border-cyan-500/50 rounded text-xs text-cyan-300">Synth-Worker Werk (12k CR)</button>
          </div>
        </div>
        <div className="bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30">
          <p className="text-xs text-slate-400 mb-2">Frachtraum erweitern (+25 Kapazität)</p>
          <button onClick={() => {
            if (credits < 8000) {
              sound.playError();
              return addLog('Upgrade kostet 8.000 CR!');
            }
            sound.playSuccess();
            updateState((prev) => ({
              ...prev,
              credits: prev.credits - 8000,
              cargoCap: prev.cargoCap + 25,
              logs: ['[Monat ' + prev.turn + '] Frachtraum um 25 Einheiten vergrößert!', ...prev.logs.slice(0, 14)]
            }));
          }} className="px-3 py-1.5 bg-indigo-600/20 border border-indigo-500/50 rounded text-xs text-indigo-300">Frachter ausbauen (8.000 CR)</button>
        </div>
      </div>
    </div>
  );
};

export default TownHallMenu;