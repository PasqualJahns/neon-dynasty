import { useState } from 'react';
import { sound } from '../../utils/soundEngine';
import { Ship } from '../../types/game';
import { useGame } from '../../context/GameContext';

const SHIP_CLASSES: { id: Ship['class']; name: string; cost: number; cargoCap: number; fuelCap: number; desc: string }[] = [
  { id: 'shuttle', name: 'Sternen-Shuttle', cost: 25000, cargoCap: 10, fuelCap: 50, desc: 'Kleines Sternenschiff für Personen und Fracht' },
  { id: 'freighter', name: 'Orbit-Frachter', cost: 65000, cargoCap: 100, fuelCap: 200, desc: 'Standard-Handelsschiff für Interkolonie-Routen' },
  { id: 'tanker', name: 'Sternen-Tanker', cost: 95000, cargoCap: 200, fuelCap: 500, desc: 'Spezialschiff für interplanetaren Treibstoff-Transport' },
  { id: 'liner', name: 'Sternen-Liner', cost: 150000, cargoCap: 150, fuelCap: 300, desc: 'Passagier- und Luxusschiff für Sternenrouten' },
  { id: 'capital', name: 'Sternen-Kapital', cost: 400000, cargoCap: 500, fuelCap: 1000, desc: 'Massives Kommando- und Handelsschiff der Sternenflotte' },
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

  const handleBuyShip = (t: (typeof SHIP_CLASSES)[number]) => {
    if (credits < t.cost) {
      sound.playError();
      return;
    }
    const newShip: Ship = {
      id: 'ship-' + Date.now(),
      name: t.name,
      class: t.id,
      cargoCap: t.cargoCap,
      fuelCap: t.fuelCap,
      fuel: t.fuelCap,
      colonyId: locationId,
      active: true,
    };
    sound.playClick();
    dispatch((prev) => ({
      credits: prev.credits - t.cost,
      ships: [...prev.ships, newShip],
      logs: [
        '[Monat ' + prev.turn + '] ' + t.name + ' gekauft (' + t.cost.toLocaleString('de-DE') + ' CR) – Standort: ' + locationId.toUpperCase(),
      ],
    }));
    setBuying(null);
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Sternen-Flotte · Interkolonie-Schiffe
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono mb-3">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Sternen-Flotte</div>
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
              <div className="text-xl">🚀</div>
              <span className="text-[10px] font-bold uppercase text-slate-300">{t.name}</span>
              <span className="text-[10px] text-slate-500">{t.cost.toLocaleString('de-DE')} CR</span>
              <span className="text-[10px] text-cyan-300">Kapazität: {t.cargoCap}</span>
            </button>
          ))}
        </div>
        {buying && (
          <div className="mt-3 p-2 rounded bg-amber-900/20 border border-amber-500/30">
            <p className="text-[10px] text-amber-300 mb-1">
              {SHIP_CLASSES.find((t) => t.id === buying)?.name} kaufen? ({SHIP_CLASSES.find((t) => t.id === buying)?.cost.toLocaleString('de-DE')} CR)
            </p>
            <button
              onClick={() => handleBuyShip(SHIP_CLASSES.find((t) => t.id === buying)!)}
              disabled={credits < (SHIP_CLASSES.find((t) => t.id === buying)?.cost || 0)}
              className="w-full px-2 py-1 rounded bg-amber-600/20 border border-amber-500 text-amber-200 text-xs font-bold uppercase hover:bg-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Kaufen
            </button>
            <button
              onClick={() => setBuying(null)}
              className="w-full px-2 py-1 mt-1 rounded bg-slate-700/30 border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-600/30"
            >
              Abbrechen
            </button>
          </div>
        )}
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
