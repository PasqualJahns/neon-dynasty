import { useState } from 'react';
import { sound } from '../../utils/soundEngine';
import { Ship } from '../../types/game';
import { useGame } from '../../context/GameContext';

const SHIP_CLASSES: { id: Ship['class']; name: string; cost: number; cargoCap: number; fuelCap: number; desc: string }[] = [
  { id: 'shuttle', name: 'Shuttle', cost: 25000, cargoCap: 10, fuelCap: 50, desc: 'Kleines Personen- und Frachtschiff' },
  { id: 'freighter', name: 'Frachter', cost: 65000, cargoCap: 100, fuelCap: 200, desc: 'Standard-Handelsschiff' },
  { id: 'tanker', name: 'Tanker', cost: 95000, cargoCap: 200, fuelCap: 500, desc: 'Spezialschiff für Treibstoff-Transport' },
  { id: 'liner', name: 'Linienschiff', cost: 150000, cargoCap: 150, fuelCap: 300, desc: 'Passagier- und Luxusfrachter' },
  { id: 'capital', name: 'Kapitalschiff', cost: 400000, cargoCap: 500, fuelCap: 1000, desc: 'Massives Kommando- und Handelsschiff' },
];

const FUEL_COST = 2;

export function FleetMenu() {
  const { gameState, dispatch } = useGame();
  const { credits, ships, locationId } = gameState;
  const here = (ships as Ship[]).filter((s) => s.colonyId === locationId || s.colonyId === null);
  const [buying, setBuying] = useState<Ship['class'] | null>(null);

  const totalCargoCap = here.reduce((a, s) => a + s.cargoCap, 0);
  const totalFuel = here.reduce((a, s) => a + s.fuel, 0);

  const handleRefuel = (ship: Ship) => {
    const missing = ship.fuelCap - ship.fuel;
    const cost = missing * FUEL_COST;
    if (missing === 0) {
      sound.playError();
      return;
    }
    if (credits < cost) {
      sound.playError();
      return;
    }
    sound.playClick();
    dispatch((prev) => ({
      credits: prev.credits - cost,
      ships: prev.ships.map((s) => (s.id === ship.id ? { ...s, fuel: s.fuelCap } : s)),
      logs: [('[Monat ' + prev.turn + '] ' + ship.name + ' getankt (+' + missing + ' Treibstoff, –' + cost + ' CR)').slice(0, 60)],
    }));
  };

  const handleScrap = (ship: Ship) => {
    sound.playAlarm();
    dispatch((prev) => ({
      ships: prev.ships.filter((s) => s.id !== ship.id),
      logs: ['[Monat ' + prev.turn + '] ' + ship.name + ' aus der Flotte entfernt.'],
    }));
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Frachter · Orbitalschiffe
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono mb-3">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Frachter-Flotte</div>
            <div className="text-cyan-400 font-bold">{ships.length}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Frachtkapazität</div>
            <div className="text-amber-400 font-bold">{totalCargoCap}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Treibstoff gesamt</div>
            <div className="text-slate-200 font-bold">{totalFuel}</div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {SHIP_CLASSES.map((t) => (
            <button
              key={t.id}
              onClick={() => setBuying(t.id)}
              disabled={credits < t.cost || buying === t.id}
              className={buying === t.id ? 'flex flex-col items-center gap-1 px-2 py-2 rounded-lg border transition-all border-2 border-amber-500 bg-amber-900/20 cursor-pointer' : 'flex flex-col items-center gap-1 px-2 py-2 rounded-lg border transition-all border-slate-700/30 bg-slate-900/10 hover:border-cyan-500/50 cursor-pointer'}
            >
              <div className="text-xl">🚢</div>
              <span className="text-[10px] font-bold uppercase text-slate-300">{t.name}</span>
              <span className="text-[10px] text-slate-500">{t.cost.toLocaleString('de-DE')} CR</span>
              <span className="text-[10px] text-cyan-300">Kapazität: {t.cargoCap}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-64 overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Aktive Orbitalschiffe
        </h3>
        {here.length === 0 ? (
          <div className="text-[10px] text-slate-500 font-mono text-center py-4">Keine Orbitalschiffe in der Flotte.</div>
        ) : (
          here.map((s) => {
            const t = SHIP_CLASSES.find((c) => c.id === s.class)!;
            return (
              <div key={s.id} className="flex items-center justify-between py-1.5 border-b border-slate-700/10 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs">{s.active ? '✓' : '○'}</span>
                  <span className={s.active ? 'text-xs font-bold text-cyan-300' : 'text-xs font-bold text-slate-500'}>
                    {s.name}
                  </span>
                  <span className="text-[10px] text-slate-500">{t.desc} · {s.colonyId || 'Weltraum'}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="text-slate-400">Treibstoff: {s.fuel}/{s.fuelCap}</span>
                  <button
                    onClick={() => handleRefuel(s)}
                    disabled={s.fuel >= s.fuelCap || credits < (s.fuelCap - s.fuel) * FUEL_COST}
                    className="w-6 h-6 rounded border border-slate-600 text-[9px] flex items-center justify-center hover:bg-slate-700 cursor-pointer disabled:opacity-50"
                  >
                    ⛽
                  </button>
                  <button
                    onClick={() => handleScrap(s)}
                    className="text-[10px] text-rose-500 hover:text-rose-400 cursor-pointer"
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
