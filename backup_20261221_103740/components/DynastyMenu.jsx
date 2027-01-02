import React from 'react';
import { sound } from '../utils/soundEngine';

const DynastyMenu = ({ currentColony, age, clones, suspicion, rivals, credits, updateState, addLog, turn, setActiveBuilding }) => {
  const handleBuyClone = () => {
    const cost = 20000;
    if (credits < cost) {
      sound.playError();
      return addLog('Ein Klon kostet 20.000 CR!');
    }
    sound.playSuccess();
    updateState((prev) => ({
      ...prev,
      credits: prev.credits - cost,
      clones: prev.clones + 1,
      suspicion: Math.min(100, prev.suspicion + 25),
      logs: ['[Monat ' + prev.turn + '] Geheimer Klon im Bio-Tank eingelagert. Verdacht gestiegen!', ...prev.logs.slice(0, 14)]
    }));
  };

  const handleSabotageRival = (rivalId) => {
    const cost = 5000;
    if (credits < cost) {
      sound.playError();
      return addLog('Sabotage kostet 5.000 CR!');
    }
    sound.playAlarm();
    updateState((prev) => ({
      ...prev,
      credits: prev.credits - cost,
      rivals: prev.rivals.map((r) => (r.id === rivalId ? { ...r, credits: Math.max(0, r.credits - 9000) } : r)),
      logs: ['[Monat ' + prev.turn + '] Sabotage-Team hat Frachter der Konkurrenz beschädigt!', ...prev.logs.slice(0, 14)]
    }));
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6" style={{ backgroundImage: `url('/img/clone_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300 mb-0">Dynastie & Klon-Labor</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <div>
        <div className="bg-slate-800/40 backdrop-blur-sm p-4 rounded-lg border border-slate-500/30 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm">Aktives Oberhaupt: <span className="text-amber-400 font-semibold">CEO Vance-Prime</span> ({Math.floor(age)} Jahre)</p>
            <p className="text-xs text-slate-400">Reserve-Klone: {clones} · Bio-Polizei-Verdacht: {suspicion}%</p>
          </div>
          <button onClick={handleBuyClone} className="px-3 py-2 bg-purple-600/20 border border-purple-500/50 text-purple-300 rounded-lg text-xs font-medium">Neuen Klon züchten (20.000 CR)</button>
        </div>
      </div>

      <div>
        <h3 className="text-md font-semibold text-cyan-300 mb-2">Konkurrierende Syndikate</h3>
        <div className="space-y-2">
          {rivals.map((rival) => (
            <div key={rival.id} className="flex items-center justify-between bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30">
              <div>
                <div className="font-medium text-slate-200">{rival.name}</div>
                <div className="text-xs text-slate-400">Vermögen: {rival.credits.toLocaleString()} CR · Sektor: {rival.location.toUpperCase()}</div>
              </div>
              <button onClick={() => handleSabotageRival(rival.id)} className="px-3 py-1.5 bg-rose-600/20 border border-rose-500/50 text-rose-300 rounded text-xs">Sabotieren (5.000 CR)</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DynastyMenu;