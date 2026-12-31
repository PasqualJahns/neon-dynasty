import { useState } from 'react';
import { sound } from '../../utils/soundEngine';
import { AtmosphericVehicle } from '../../types/game';
import { useGame } from '../../context/GameContext';

const ATMOSPHERIC_TYPES: {
  id: AtmosphericVehicle['type'];
  name: string;
  cost: number;
  outputPerTurn: number;
  resource: AtmosphericVehicle['resource'];
  desc: string;
}[] = [
  {
    id: 'sky-harvester',
    name: 'Weltraum-Erntesonde',
    cost: 45000,
    outputPerTurn: 5,
    resource: 'he3',
    desc: 'Sammelt Helium-3 im Weltraum',
  },
  {
    id: 'cloud-platform',
    name: 'Orbit-Plattform',
    cost: 75000,
    outputPerTurn: 8,
    resource: 'ore',
    desc: 'Orbitale Plattform für Erz-Ernte',
  },
  {
    id: 'gas-collector',
    name: 'Gas-Raffinerie-Sonde',
    cost: 95000,
    outputPerTurn: 3,
    resource: 'synthBio',
    desc: 'Extrahiert Synth-Bio-Vorstufen aus Gasriesen im Weltraum',
  },
];

export function AtmosphericMenu() {
  const { gameState, dispatch } = useGame();
  const { credits, atmosphericVehicles, locationId } = gameState;
  const here = (atmosphericVehicles as AtmosphericVehicle[]).filter(
    (v) => v.colonyId === locationId
  );
  const [buying, setBuying] = useState<AtmosphericVehicle['type'] | null>(null);

  const handleToggle = (vehicle: AtmosphericVehicle) => {
    sound.playClick();
    dispatch((prev) => ({
      atmosphericVehicles: prev.atmosphericVehicles.map((v) =>
        v.id === vehicle.id ? { ...v, active: !v.active } : v
      ),
    }));
  };

  const handleScrap = (vehicle: AtmosphericVehicle) => {
    sound.playAlarm();
    dispatch((prev) => ({
      atmosphericVehicles: prev.atmosphericVehicles.filter((v) => v.id !== vehicle.id),
      logs: ['[Monat ' + prev.turn + '] ' + vehicle.name + ' abgebaut.'],
    }));
  };

  const totalOutput = here.reduce((a, v) => a + (v.active ? v.outputPerTurn : 0), 0);

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Weltraum-Drohnen · Orbit-Stationen
        </h3>
        <p className="text-[10px] text-slate-400 mb-3">
          Weltraum-Drohnen-Flotte im Orbit für exotische Rohstoffe.
        </p>
        <div className="mb-3 p-2 bg-[#2a1f10]/20 rounded border border-slate-700/30">
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>Gesamtertrag pro Zug</span>
            <span className="text-amber-400 font-bold">+{totalOutput} Einheiten</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ATMOSPHERIC_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setBuying(t.id)}
              disabled={credits < t.cost || buying === t.id}
              className={buying === t.id ? 'flex flex-col items-center gap-1 px-2 py-2 rounded-lg border transition-all border-2 border-amber-500 bg-amber-900/20 cursor-pointer' : 'flex flex-col items-center gap-1 px-2 py-2 rounded-lg border transition-all border-slate-700/30 bg-slate-900/10 hover:border-cyan-500/50 cursor-pointer'}
            >
              <div className="text-xl">🛰️</div>
              <span className="text-[10px] font-bold uppercase text-slate-300">{t.name}</span>
              <span className="text-[10px] text-slate-500">{t.cost.toLocaleString('de-DE')} CR</span>
              <span className="text-[10px] text-cyan-300">Ertrag: +{t.outputPerTurn}/Zug</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-64 overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Aktive Luftschiffe
        </h3>
        {here.length === 0 ? (
          <div className="text-[10px] text-slate-500 font-mono text-center py-4">Keine Luftschiffe stationiert.</div>
        ) : (
          here.map((v) => {
            const t = ATMOSPHERIC_TYPES.find((g) => g.id === v.type)!;
            return (
              <div key={v.id} className="flex items-center justify-between py-1.5 border-b border-slate-700/10 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs">{v.active ? '✓' : '○'}</span>
                  <span className={v.active ? 'text-xs font-bold text-cyan-300' : 'text-xs font-bold text-slate-500'}>
                    {v.name}
                  </span>
                  <span className="text-[10px] text-slate-500">{t.desc} · {v.resource.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="text-slate-400">Ertrag: +{v.outputPerTurn}</span>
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
