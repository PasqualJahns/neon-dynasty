import { useState } from 'react';
import { sound } from '../../utils/soundEngine';
import { GroundVehicle } from '../../types/game';
import { useGame } from '../../context/GameContext';

const GROUND_TYPES: { id: GroundVehicle['type']; name: string; cost: number; cargoCap: number; desc: string }[] = [
  { id: 'rover', name: 'Sternen-Späher', cost: 8000, cargoCap: 5, desc: 'Schnelles Erkundungsraumschiff zwischen den Planeten' },
  { id: 'hauler', name: 'Orbit-Frachter', cost: 18000, cargoCap: 25, desc: 'Schwerer Frachttransporter für Interkolonie-Routen' },
  { id: 'harvester', name: 'Planet-Erntesonde', cost: 32000, cargoCap: 10, desc: 'Automatisierte Ressourcen-Ernte im Orbit' },
];

export function GroundMenu() {
  const { gameState, dispatch } = useGame();
  const { credits, groundVehicles, locationId } = gameState;
  const here = (groundVehicles as GroundVehicle[]).filter((v) => v.colonyId === locationId);
  const [buying, setBuying] = useState<GroundVehicle['type'] | null>(null);

  const handleToggle = (vehicle: GroundVehicle) => {
    sound.playClick();
    dispatch((prev) => ({
      groundVehicles: prev.groundVehicles.map((v) =>
        v.id === vehicle.id ? { ...v, active: !v.active } : v
      ),
    }));
  };

  const handleScrap = (vehicle: GroundVehicle) => {
    sound.playAlarm();
    dispatch((prev) => ({
      groundVehicles: prev.groundVehicles.filter((v) => v.id !== vehicle.id),
      logs: ['[Monat ' + prev.turn + '] ' + vehicle.name + ' verschrottet.'],
    }));
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Sternen-Flotte · Interkolonie-Transport
        </h3>
        <p className="text-[10px] text-slate-400 mb-3">
          Sternen-Flotte für Interkolonie-Transport und Fracht-Transport.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {GROUND_TYPES.map((t) => (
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
      </div>

      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-64 overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Aktive Fahrzeuge
        </h3>
        {here.length === 0 ? (
          <div className="text-[10px] text-slate-500 font-mono text-center py-4">Keine Bodenfahrzeuge stationiert.</div>
        ) : (
          here.map((v) => {
            const t = GROUND_TYPES.find((g) => g.id === v.type)!;
            return (
              <div key={v.id} className="flex items-center justify-between py-1.5 border-b border-slate-700/10 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs">{v.active ? '✓' : '○'}</span>
                  <span className={v.active ? 'text-xs font-bold text-cyan-300' : 'text-xs font-bold text-slate-500'}>
                    {v.name}
                  </span>
                  <span className="text-[10px] text-slate-500">{t.desc}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="text-slate-400">Fracht: {v.cargoCap}</span>
                  <button
                    onClick={() => handleToggle(v)}
                    className="w-5 h-5 rounded border border-slate-600 text-[9px] flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                  >
                    {v.active ? 'Aktiv' : 'Pause'}
                  </button>
                  <button
                    onClick={() => handleScrap(v)}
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
