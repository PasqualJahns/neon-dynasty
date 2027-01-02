import React from 'react';
import { sound } from '../utils/soundEngine';

const BankMenu = ({ currentColony, debt, credits, updateState, addLog, turn, logs, setActiveBuilding }) => {
  const handleTakeLoan = () => {
    sound.playTrade('buy');
    updateState((prev) => ({
      ...prev,
      credits: prev.credits + 15000,
      debt: prev.debt + 15000,
      logs: ['[Monat ' + prev.turn + '] Kredit über 15.000 CR aufgenommen.', ...prev.logs.slice(0, 14)]
    }));
  };

  const handleRepayDebt = () => {
    const pay = Math.min(credits, debt);
    if (pay <= 0) {
      sound.playError();
      return;
    }
    sound.playTrade('sell');
    updateState((prev) => ({
      ...prev,
      credits: prev.credits - pay,
      debt: prev.debt - pay,
      logs: ['[Monat ' + prev.turn + '] ' + pay.toLocaleString() + ' CR Schulden getilgt.', ...prev.logs.slice(0, 14)]
    }));
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30" style={{ backgroundImage: `url('/img/bank_menu.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/25 backdrop-blur-none pointer-events-none" />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-cyan-300 mb-0">Konzern-Bank & Anleihen</h2>
        <button onClick={() => setActiveBuilding(null)} className="text-xs text-slate-400 hover:text-cyan-400 underline">Zurück zu {currentColony.name}</button>
      </div>
      <p className="text-xs text-slate-400 mb-4">Aktuelle Schulden: <span className="text-rose-400 font-mono">{debt.toLocaleString()} CR</span> (5% Zinsen pro Flug)</p>
      <div className="flex gap-3">
        <button onClick={handleTakeLoan} className="px-4 py-2 bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 rounded-lg text-xs">+15.000 CR Kredit aufnehmen</button>
        <button onClick={handleRepayDebt} className="px-4 py-2 bg-amber-600/20 border border-amber-500/50 text-amber-300 rounded-lg text-xs">Schulden tilgen</button>
      </div>
      <p className="text-[10px] text-slate-500 mb-1">Neon Dynasty · {currentColony.name} · Kredit-Bank</p>
    </div>
  );
};

export default BankMenu;