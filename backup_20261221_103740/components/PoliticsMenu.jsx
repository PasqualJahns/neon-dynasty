import React from 'react';
import { OFFICES } from '../data/gameData';
import { sound } from '../utils/soundEngine';

const PoliticsMenu = ({ currentColony, officeIdx, credits, updateState, addLog, turn, setActiveBuilding }) => {
  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30" style={{ backgroundImage: `url('/img/corporation_office_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300 mb-0">Konzern-Ämter & Aufstieg</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <div className="space-y-2">
        {OFFICES.map((office) => {
          const unlocked = officeIdx >= office.id;
          const next = officeIdx + 1 === office.id;
          return (
            <div key={office.id} className="flex items-center justify-between bg-slate-800/40 backdrop-blur-sm p-3 rounded-lg border border-slate-500/30">
              <div>
                <div className="font-medium text-slate-200">{office.title}</div>
                <p className="text-[10px] text-slate-400 mb-1">{office.description || ''}</p>
                <div className="text-xs text-slate-400">Bonus: {office.perk}</div>
              </div>
              {unlocked ? (
                <span className="text-xs text-emerald-400 font-semibold">Aktiv</span>
              ) : next ? (
                <button
                  onClick={() => {
                    if (credits < office.cost) {
                      sound.playError();
                      return addLog('Zu wenig Credits für Wahlkampf!');
                    }
                    sound.playSuccess();
                    updateState((prev) => ({
                      ...prev,
                      credits: prev.credits - office.cost,
                      officeIdx: office.id,
                      logs: ['[Monat ' + prev.turn + '] Beförderung zum ' + office.title + '!', ...prev.logs.slice(0, 14)]
                    }));
                  }}
                  className="px-3 py-1.5 bg-cyan-600/20 border border-cyan-500/50 text-cyan-300 rounded text-xs"
                >
                  Amt kaufen ({office.cost.toLocaleString('de-DE')} CR)
                </button>
              ) : (
                <span className="text-xs text-slate-600">Gesperrt</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PoliticsMenu;