import React, { useState } from 'react';
import {
  COLONIES,
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
  MAX_REPLICANTS,
  MAX_SECTORS,
} from '../../data/gameData';
import { useGame } from '../../context/GameContext';
import { sound } from '../../utils/soundEngine';

const officeBonusMap: Record<number, number> = { 0: 1.00, 1: 1.05, 2: 1.10, 3: 1.15, 4: 1.20 };

export function OfficeSubmenu() {
  const { gameState, dispatch } = useGame();
  const { officeIdx, production, productionPrices, cargo } = gameState;
  const [sellLocalAmounts, setSellLocalAmounts] = useState<Record<string, number>>({});

  // Aktuelle Kolonie & Boni für Ausstoß-Berechnung
  const currentColonyId = gameState.locationId;
  const currentColony = (COLONIES as any[]).find((c: any) => c.id === currentColonyId);
  const officeBonus = officeBonusMap[officeIdx ?? 0] ?? 1.00;

  const settings = (PRODUCTION_GOODS as any[]).map((good: any) => {
    const cur = (production || {})[good.id];
    const repl = cur?.replicants !== undefined ? cur.replicants : (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id] || 0;
    const sec = cur?.sectors !== undefined ? cur.sectors : (PRODUCTION_DEFAULT_SECTORS as any)[good.id] || 0;
    const stock = cargo[good.id] || 0;

    // Ausstoß pro Quartal (mit Kolonie- & Amt-Bonus)
    const maxCapacity = sec * (good.idealRatio ?? 10);
    const effectiveWorkers = Math.min(repl, maxCapacity);
    const colonyBonus = currentColony?.mainProduction?.includes(good.icon) ? 1.25 : 1.0;
    const outputRaw = Math.floor(effectiveWorkers * good.baseRate);
    const output = Math.floor(outputRaw * colonyBonus * officeBonus);

    return {
      id: good.id,
      name: good.name,
      icon: good.icon,
      replicants: repl,
      sectors: sec,
      price: productionPrices && productionPrices[good.id] !== undefined ? productionPrices[good.id] : good.basePrice,
      stock,
      output,
    };
  });

  const totalRepl = settings.reduce((a, b) => a + b.replicants, 0);
  const totalSec = settings.reduce((a, b) => a + b.sectors, 0);
  const totalWages = settings.reduce((a, b) => a + b.replicants * REPLICANT_WAGE, 0);
  const totalSectorCost = settings.reduce((a, b) => a + b.sectors * SECTOR_COST, 0);
  const totalCost = totalWages + totalSectorCost;

  const handleUpdate = (id: string, patch: { replicants?: number; sectors?: number }) => {
    dispatch((prev) => {
      const nextProduction = { ...(prev.production || {}) };
      nextProduction[id] = { ...(nextProduction[id] || {}), ...patch };
      return { ...prev, production: nextProduction };
    });
  };

  const handleSellLocal = (goodId: string, amount: number) => {
    const stock = cargo[goodId] || 0;
    if (amount <= 0 || stock < amount) {
      sound.playError();
      return;
    }
    const goodCfg = (PRODUCTION_GOODS as any[]).find((g: any) => g.id === goodId);
    const price = productionPrices && productionPrices[goodId] !== undefined
      ? productionPrices[goodId]
      : goodCfg?.basePrice || 0;
    const bonus = officeIdx >= 2 ? 1.15 : 1.00;
    const revenue = Math.round(price * amount * bonus);

    dispatch((prev: any) => {
      const nextCargo = { ...prev.cargo };
      nextCargo[goodId] = (nextCargo[goodId] || 0) - amount;
      return {
        ...prev,
        credits: prev.credits + revenue,
        cargo: nextCargo,
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${goodCfg?.name} vor Ort verkauft. +${revenue} CR.`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
    setSellLocalAmounts({ ...sellLocalAmounts, [goodId]: 1 });
    sound.playClick();
  };

  return (
    <div className="space-y-3">


      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-[456px] overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Produktionsmanagement (Replikanten & Sektoren)
        </h3>
        <div className="flex gap-4 text-[10px] text-slate-400 font-mono mb-2 justify-center">
          <span>Replikanten-Kontingent: <span className="text-cyan-300 font-bold">{totalRepl}</span></span>
          <span>Sektoren gesamt: <span className="text-amber-300 font-bold">{totalSec}</span></span>
        </div>
        <div className="flex gap-4 text-[10px] text-slate-400 font-mono mb-2 justify-center">
          <span>Kosten/Quartal: <span className="text-rose-400 font-bold">–{totalCost} CR</span></span>
        </div>
        <div className="flex gap-4 text-[10px] text-slate-500 font-mono justify-center">
          <span className="text-slate-600">Löhne:</span> <span className="text-rose-400 font-bold">–{totalWages} CR</span>
          <span className="text-slate-600 ml-2">Sektor-Unterhalt:</span> <span className="text-rose-400 font-bold">–{totalSectorCost} CR</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[10px] font-mono">
            <thead>
              <tr className="border-b border-slate-700/30 bg-slate-950/60">
                <th className="px-2 py-1 text-left">Ware</th>
                <th className="px-2 py-1 text-right">Lager</th>
                <th className="px-2 py-1 text-right">Ausstoß/Quartal</th>
                <th className="px-2 py-1 text-right">Replikanten</th>
                <th className="px-2 py-1 text-right">Sektoren</th>
                <th className="px-2 py-1 text-right">Preis</th>
                <th className="px-2 py-1 text-right">Verkauf (Menge)</th>
                <th className="px-2 py-1 text-right">Steuerung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/20">
              {settings.map((s) => {
                const maxCapacity = s.sectors * 10;
                const utilization = maxCapacity > 0 ? Math.round((Math.min(s.replicants, maxCapacity) / maxCapacity) * 100) : 0;
                return (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-2 py-1">{s.icon} {s.name}</td>
                    <td className="px-2 py-1 text-right text-slate-300">{s.stock}</td>
                    <td className="px-2 py-1 text-right">
                      {s.output > 0 ? (
                        <span className="text-cyan-400 font-bold">+{s.output}</span>
                      ) : (
                        <span className="text-slate-500">–</span>
                      )}
                    </td>
                    <td className="px-2 py-1 text-right">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleUpdate(s.id, { replicants: Math.max(0, s.replicants - 1) })}
                          className="w-4 h-4 bg-slate-800 border border-slate-600 rounded text-[9px] text-cyan-300 hover:bg-slate-700 cursor-pointer"
                          title="−1"
                        >
                          −
                        </button>
                        <span className="w-4 text-center text-slate-200">{s.replicants}</span>
                        <button
                          onClick={() => handleUpdate(s.id, { replicants: Math.min(MAX_REPLICANTS, s.replicants + 1) })}
                          className="w-4 h-4 bg-slate-800 border border-slate-600 rounded text-[9px] text-cyan-300 hover:bg-slate-700 cursor-pointer"
                          title="+1"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-right">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleUpdate(s.id, { sectors: Math.max(0, s.sectors - 1) })}
                          className="w-4 h-4 bg-slate-800 border border-slate-600 rounded text-[9px] text-amber-300 hover:bg-slate-700 cursor-pointer"
                          title="−1"
                        >
                          −
                        </button>
                        <span className="w-4 text-center text-slate-200">{s.sectors}</span>
                        <button
                          onClick={() => handleUpdate(s.id, { sectors: Math.min(MAX_SECTORS, s.sectors + 1) })}
                          className="w-4 h-4 bg-slate-800 border border-slate-600 rounded text-[9px] text-amber-300 hover:bg-slate-700 cursor-pointer"
                          title="+1"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-right text-slate-400">{s.price} CR</td>
                    <td className="px-2 py-1 text-right">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          max={s.stock}
                          value={sellLocalAmounts[s.id] || 1}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const v = Math.max(1, Math.min(s.stock, parseInt(e.target.value) || 1));
                            setSellLocalAmounts({ ...sellLocalAmounts, [s.id]: v });
                          }}
                          className="w-12 bg-slate-800 border border-slate-600 rounded text-[9px] text-slate-200 px-1 py-0.5 text-right"
                        />
                        <button
                          onClick={() => handleSellLocal(s.id, sellLocalAmounts[s.id] || 1)}
                          disabled={(s.stock || 0) < 1}
                          className="w-6 h-6 bg-slate-800 border border-slate-600 rounded text-[9px] text-cyan-300 hover:bg-slate-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Vor Ort verkaufen"
                        >
                          V
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-right">
                      <span className={utilization >= 100 ? 'text-rose-400' : utilization >= 80 ? 'text-amber-400' : 'text-cyan-400'}>
                        {utilization}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}