import { sound } from '../../utils/soundEngine';
import {
  TRADE_GOODS,
  getDepotCapacity,
  getDepotUsed,
} from '../../data/gameData';
import { Depot, DepotLevels } from '../../types/game';
import { useGame } from '../../context/GameContext';

export function DepotSubmenu() {
  const { gameState, dispatch } = useGame();
  const { credits, cargo, cargoCap, depots, depotLevels, locationId } = gameState;
  const depotData = (depots as Record<string, Depot>)[locationId || ''] || {};
  const level = (depotLevels as DepotLevels)[locationId || ''] || 0;
  const usedCargo = Object.values(cargo).reduce((a: number, b: number) => a + b, 0);

  const handleUpgrade = () => {
    const cost = level === 0 ? 8000 : 5000;
    if (credits < cost) {
      sound.playError();
      return;
    }
    sound.playSuccess();
    dispatch((prev) => ({
      credits: prev.credits - cost,
      depotLevels: {
        ...prev.depotLevels,
        [locationId || '']: level + 1,
      },
      logs: [
        '[Monat ' + prev.turn + '] Lagerhaus auf ' + locationId + ' auf Stufe ' + (level + 1) + ' erweitert!',
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  const handleStore = (goodId: string) => {
    const cap = getDepotCapacity(level);
    if (cap === 0) {
      sound.playError();
      return;
    }
    const used = getDepotUsed(depotData);
    if (used + 1 > cap) {
      sound.playError();
      return;
    }
    if ((cargo[goodId] || 0) < 1) {
      sound.playError();
      return;
    }
    sound.playTrade?.('store');
    dispatch((prev) => {
      const depot = { ...(prev.depots[prev.locationId] || {}) };
      depot[goodId] = (depot[goodId] || 0) + 1;
      return {
        ...prev,
        cargo: { ...prev.cargo, [goodId]: prev.cargo[goodId] - 1 },
        depots: { ...prev.depots, [prev.locationId]: depot },
        logs: [
          '[Monat ' + prev.turn + '] 1x ' + goodId + ' ins Lagerhaus eingelagert.',
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const handleTake = (goodId: string) => {
    if ((depotData[goodId] || 0) < 1) {
      sound.playError();
      return;
    }
    const used = Object.values(cargo).reduce((a: number, b: number) => a + b, 0);
    if (used + 1 > cargoCap) {
      sound.playError();
      return;
    }
    sound.playTrade?.('take');
    dispatch((prev) => {
      const depot = { ...(prev.depots[prev.locationId] || {}) };
      depot[goodId] = depot[goodId] - 1;
      if (depot[goodId] <= 0) delete depot[goodId];
      return {
        ...prev,
        cargo: { ...prev.cargo, [goodId]: (prev.cargo[goodId] || 0) + 1 },
        depots: { ...prev.depots, [prev.locationId]: depot },
        logs: [
          '[Monat ' + prev.turn + '] 1x ' + goodId + ' vom Lagerhaus an Bord genommen.',
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Lager · Depot
        </h3>
        <div className="mb-3">
          <div className="w-full bg-[#3a2e1e]/20 rounded-full h-2 mb-2 overflow-hidden border border-cyan-500/40">
            <div
              className="bg-cyan-600 h-full rounded-full"
              style={{ width: `${Math.min((usedCargo / cargoCap) * 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>Fracht an Bord</span>
            <span className="text-cyan-300 font-bold">{usedCargo} / {cargoCap}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>Depot-Stufe</span>
            <span className="text-amber-300 font-bold">{level}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>Depot-Kapazität</span>
            <span className="text-amber-300 font-bold">{getDepotCapacity(level)}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>Im Depot belegt</span>
            <span className="text-slate-200 font-bold">{getDepotUsed(depotData)}</span>
          </div>
        </div>
        <button
          onClick={handleUpgrade}
          disabled={credits < (level === 0 ? 8000 : 5000)}
          className="w-full py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          Depot erweitern ({level === 0 ? 8000 : 5000} CR)
        </button>
      </div>

      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-64 overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Waren im Depot
        </h3>
        {TRADE_GOODS.map((good) => {
          const stored = depotData[good.id] || 0;
          const owned = cargo[good.id] || 0;
          return (
            <div key={good.id} className="flex items-center justify-between py-1.5 border-b border-slate-700/10 last:border-0">
              <div className="flex items-center gap-2">
                <span className="text-xs">📦</span>
                <span className="text-xs text-slate-200 font-bold">{good.name}</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="text-slate-400">Depot: {stored}</span>
                <span className="text-cyan-300">Bord: {owned}</span>
              </div>
              <div className="flex gap-1">
                {owned > 0 && (
                  <button
                    onClick={() => handleStore(good.id)}
                    disabled={usedCargo >= cargoCap || owned === 0}
                    className="px-2 py-0.5 font-black text-[10px] uppercase rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Einlagern
                  </button>
                )}
                {stored > 0 && (
                  <button
                    onClick={() => handleTake(good.id)}
                    disabled={usedCargo >= cargoCap || stored === 0}
                    className="px-2 py-0.5 font-black text-[10px] uppercase rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Auslagern
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}