import React, { useMemo, useState, useEffect } from 'react';
import {
  OFFICES,
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
  MAX_REPLICANTS,
  MAX_SECTORS,
  QUARTER_MONTHS,
  processYearEnd,
} from '../data/gameData';
import { sound } from '../utils/soundEngine';

const fmtCredits = (value) => `${value.toLocaleString('de-DE')} Credits`;

export default function ProductionMenu({ gameState, updateState, handleSellToColony, COLONIES }) {
  const { credits, cargo, cargoCap, turn, year, officeIdx, production, productionPrices, logs } =
    gameState;

  const [selectedGoodId, setSelectedGoodId] = useState('korn');
  const [sellTargetColony, setSellTargetColony] = useState(null);
  const [sellAmount, setSellAmount] = useState(1);

  const settings = useMemo(() => {
    const out = {};
    PRODUCTION_GOODS.forEach((good) => {
      const cur = (production || {})[good.id];
      out[good.id] = {
        replicants:
          cur && cur.replicants !== undefined ? cur.replicants : PRODUCTION_DEFAULT_REPLICANTS[good.id],
        sectors: cur && cur.sectors !== undefined ? cur.sectors : PRODUCTION_DEFAULT_SECTORS[good.id],
        price:
          productionPrices && productionPrices[good.id] !== undefined
            ? productionPrices[good.id]
            : good.basePrice,
      };
    });
    return out;
  }, [production, productionPrices]);

  const selected = PRODUCTION_GOODS.find((good) => good.id === selectedGoodId);
  const cfg = settings[selectedGoodId];

  const [localReplicants, setLocalReplicants] = useState(cfg?.replicants || 0);
  const [localSektoren, setLocalSektoren] = useState(cfg?.sectors || 0);

  useEffect(() => {
    setLocalReplicants(cfg?.replicants || 0);
    setLocalSektoren(cfg?.sectors || 0);
  }, [selectedGoodId]);

  const calculateProduction = (good, replicants, sectors) => {
    const maxCapacity = sectors * 10;
    const effectiveWorkers = Math.min(replicants, maxCapacity);
    const utilization = maxCapacity > 0 ? Math.round((effectiveWorkers / maxCapacity) * 100) : 0;
    const producedUnits = Math.floor(effectiveWorkers * good.baseRate);
    const operatingCost = replicants * REPLICANT_WAGE + sectors * SECTOR_COST;
    return { utilization, producedUnits, operatingCost };
  };

  const { utilization, producedUnits, operatingCost } = calculateProduction(
    selected,
    cfg.replicants,
    cfg.sectors,
  );

  const month = ((turn - 1) % 12) + 1;
  const quarter = Math.ceil(month / 3);

  const logPrefix = new RegExp(`^\\[Monat ${turn}\\] `);
  const rawLog = logs?.[0];
  const logMsg = rawLog ? rawLog.replace(logPrefix, '') : 'Bereit. Wähle eine Ware, stelle Replikanten & Sektoren ein oder handle direkt am Markt.';

  const updateProductionSettings = (id, patch) => {
    updateState((prev) => {
      const nextProduction = { ...(prev.production || {}) };
      nextProduction[id] = { ...(nextProduction[id] || {}), ...patch };
      return { ...prev, production: nextProduction };
    });
  };

const tradeGood = (type, amount) => {
  const price = cfg.price;
  const owned = cargo[selectedGoodId] || 0;
  const used = Object.values(cargo).reduce((a, b) => a + b, 0);

  updateState((prev) => {
    if (type === 'buy') {
      const totalCost = price * amount;
      if (prev.credits < totalCost) {
        const err = `Nicht genug Credits für ${amount}x ${selected.name}!`;
        sound.playError();
        return {
          ...prev,
          logs: [`[Monat ${prev.turn}] ${err}`, ...prev.logs.slice(0, 14)],
        };
      }
      if (used + amount > prev.cargoCap) {
        const err = 'Frachtraum voll!';
        sound.playError();
        return {
          ...prev,
          logs: [`[Monat ${prev.turn}] ${err}`, ...prev.logs.slice(0, 14)],
        };
      }
      const nextCargo = { ...prev.cargo, [selectedGoodId]: owned + amount };
      sound.playTrade('buy');
      return {
        ...prev,
        credits: prev.credits - totalCost,
        cargo: nextCargo,
        logs: [`[Monat ${prev.turn}] ${amount}x ${selected.name} im Kontor eingekauft.`, ...prev.logs.slice(0, 14)],
      };
    }

    const sellAmount = Math.min(amount, owned);
    if (sellAmount <= 0) {
      const err = `Kein ${selected.name} zum Verkaufen im Lager.`;
      sound.playError();
      return {
        ...prev,
        logs: [`[Monat ${prev.turn}] ${err}`, ...prev.logs.slice(0, 14)],
      };
    }
    const revenue = sellAmount * price;
    const nextCargo = { ...prev.cargo, [selectedGoodId]: owned - sellAmount };
    sound.playTrade('sell');
    return {
      ...prev,
      credits: prev.credits + revenue,
      cargo: nextCargo,
      logs: [`[Monat ${prev.turn}] ${sellAmount}x ${selected.name} im Kontor verkauft.`, ...prev.logs.slice(0, 14)],
    };
  });
};

const handleNextTurn = () => {
  updateState((prev) => {
    const nextProduction = { ...(prev.production || {}) };
    const nextPrices = { ...(prev.productionPrices || {}) };
    let nextCredits = prev.credits;
    const nextCargo = { ...prev.cargo };
    let totalCosts = 0;
    const summary = [];
    let producedAny = false;

    PRODUCTION_GOODS.forEach((good) => {
      const cur =
        nextProduction[good.id] || {
          replicants: PRODUCTION_DEFAULT_REPLICANTS[good.id],
          sectors: PRODUCTION_DEFAULT_SECTORS[good.id],
        };
      const maxCapacity = cur.sectors * 10;
      const effectiveWorkers = Math.min(cur.replicants, maxCapacity);
      const units = Math.floor(effectiveWorkers * good.baseRate);
      const cost = cur.replicants * REPLICANT_WAGE + cur.sectors * SECTOR_COST;
      totalCosts += cost;

      if (units > 0) {
        producedAny = true;
        const used = Object.values(nextCargo).reduce((a, b) => a + b, 0);
        const space = Math.max(0, prev.cargoCap - used);
        const add = Math.min(units, space);
        nextCargo[good.id] = (nextCargo[good.id] || 0) + add;
        summary.push(`+${add} ${good.name}`);
      }

      const delta = Math.floor(Math.random() * 5) - 2;
      nextPrices[good.id] = Math.max(3, (nextPrices[good.id] || good.basePrice) + delta);
    });

    if (nextCredits < totalCosts) {
      const err = `Betriebskosten von ${totalCosts.toLocaleString('de-DE')} CR nicht deckbar – Produktion ausgesetzt.`;
      sound.playError();
      return {
        ...prev,
        logs: [`[Monat ${prev.turn}] ${err}`, ...prev.logs.slice(0, 14)],
      };
    }

    nextCredits -= totalCosts;

    let next = {
      ...prev,
      credits: nextCredits,
      cargo: nextCargo,
      production: nextProduction,
      productionPrices: nextPrices,
      turn: prev.turn + QUARTER_MONTHS,
    };

    const crossedYear = Math.floor((prev.turn - 1) / 12) !== Math.floor((next.turn - 1) / 12);
    let msg = `Quartal abgeschlossen: ${producedAny ? summary.join(', ') : 'Keine Produktion'} | Betriebskosten: –${totalCosts.toLocaleString('de-DE')} CR.`;
    if (crossedYear) {
      next = processYearEnd(next);
      msg += ' Neues Jahr angebrochen.';
    }

    next = {
      ...next,
      logs: [`[Monat ${prev.turn}] ${msg}`, ...next.logs.slice(0, 14)],
    };
    sound.playSuccess();
    return next;
  });
};

return (
  <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-6">
    <div className="absolute inset-0 bg-slate-900/35 backdrop-blur-sm pointer-events-none" />
    <div className="relative z-10 p-3 md:p-4">
      <header className="flex flex-wrap justify-between items-center gap-3 mb-3">
        <div className="text-[#f59e0b] font-bold text-lg">{fmtCredits(credits)}</div>
        <div className="text-sm font-semibold text-slate-100">
          Bürger · {OFFICES[officeIdx]?.title || 'ohne Rang'}
        </div>
        <div className="text-[#38bdf8] font-bold text-sm">
          New Angeles · Q{quarter} A.D. {year}
        </div>
      </header>

      <section className="mb-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-3 bg-[#111b24]/50 rounded-lg border border-[#2c4354]/60">
          {PRODUCTION_GOODS.map((good) => {
            const stock = cargo[good.id] || 0;
            const active = selectedGoodId === good.id;
            return (
              <div
                key={good.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedGoodId(good.id);
                  sound.playClick();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedGoodId(good.id);
                    sound.playClick();
                  }
                }}
                className={
                  active
                    ? 'bg-[#1d2d3a] border-2 border-[#f59e0b] rounded-lg p-3 text-center shadow-[0_0_12px_rgba(245,158,11,0.25)] cursor-pointer'
                    : 'bg-[#141f28] border-2 border-[#2c4354] rounded-lg p-3 text-center hover:border-[#38bdf8] cursor-pointer transition-colors'
                }
              >
                <div className="inline-block mb-2 bg-[#0b1116] text-[#f59e0b] border border-[#f59e0b] rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                  {settings[good.id].price} Cr
                </div>
                <div className="text-3xl mb-1">{good.icon}</div>
                <div className="text-sm font-semibold text-slate-100 mb-1">{good.name}</div>
                <div className="text-[10px] text-[#38bdf8] bg-[#0b1116] px-2 py-0.5 rounded">Lager: {stock}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#141f28] p-3 rounded-lg border border-[#2c4354]">
          <div className="text-[11px] text-slate-300 mb-1">
            Produziert {selected.name} mit {localReplicants} Replikanten in {String(localSektoren).padStart(2, '0')} Sektoren.
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Replikanten</span>
                <span>{localReplicants}</span>
              </div>
              <input
                type="range"
                min="0"
                max={MAX_REPLICANTS}
                value={localReplicants}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setLocalReplicants(v);
                  updateProductionSettings(selectedGoodId, { replicants: v });
                }}
                className="w-full accent-cyan-400 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Sektoren</span>
                <span>{localSektoren}</span>
              </div>
              <input
                type="range"
                min="0"
                max={MAX_SECTORS}
                value={localSektoren}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setLocalSektoren(v);
                  updateProductionSettings(selectedGoodId, { sectors: v });
                }}
                className="w-full accent-cyan-400 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
          <div className="text-[11px] text-[#38bdf8] mb-2">
            Erwarteter Ertrag nächstes Quartal: +{producedUnits} Einheiten
          </div>
          <div className="flex justify-between text-[11px] font-bold border-t border-[#2c4354] pt-2 mb-3">
            <span>Auslastung: {utilization}%</span>
            <span className="text-[#ef4444]">Kosten: {operatingCost.toLocaleString('de-DE')} Credits</span>
          </div>
          <button
            onClick={handleNextTurn}
            className="w-full py-3 bg-[#38bdf8] text-[#082f49] font-bold rounded-lg text-sm transition hover:opacity-90"
          >
            ▶ Nächstes Quartal produzieren
          </button>
        </div>

        {/* Fernverkauf an andere Kolonien */}
        <div className="bg-[#141f28] p-3 rounded-lg border border-[#2c4354]">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[#f59e0b] font-bold text-sm">Fernverkauf</span>
            <span className="text-[10px] text-slate-500">Waren an andere Kolonie verkaufen</span>
          </div>

          {/* Zielkolonie Auswahl */}
          <div className="mb-3">
            <label className="text-[10px] text-slate-400 block mb-1">Zielkolonie</label>
            <select
              value={sellTargetColony || ''}
              onChange={(e) => setSellTargetColony(e.target.value || null)}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 focus:border-cyan-500 outline-none"
            >
              <option value="">-- Kolonie wählen --</option>
              {COLONIES?.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          {/* Menge */}
          <div className="mb-3">
            <label className="text-[10px] text-slate-400 block mb-1">Menge</label>
            <input
              type="number"
              min="1"
              value={sellAmount}
              onChange={(e) => setSellAmount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 focus:border-cyan-500 outline-none"
            />
            <div className="flex gap-1 mt-1.5">
              <button
                onClick={() => setSellAmount((a) => Math.max(1, a - 1))}
                className="flex-1 py-1 bg-slate-800 border border-slate-600 rounded text-xs text-slate-300 hover:bg-slate-700"
              >
                −
              </button>
              <button
                onClick={() => setSellAmount((a) => a + 1)}
                className="flex-1 py-1 bg-slate-800 border border-slate-600 rounded text-xs text-slate-300 hover:bg-slate-700"
              >
                +
              </button>
            </div>
          </div>

          {/* Preisvorschau */}
          {sellTargetColony && selected && (
            <div className="mb-3 p-2 bg-slate-950/50 rounded border border-slate-700/50">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Einheitspreis</span>
                <span id="sell-preview-price" className="text-[#38bdf8]">{Math.round(selected.basePrice * 1)} Cr</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-slate-200">
                <span>Gesamterlös</span>
                <span id="sell-preview-total" className="text-emerald-400">{Math.round(selected.basePrice * sellAmount)} Cr</span>
              </div>
            </div>
          )}

          {/* Verkaufsbutton */}
          {sellTargetColony && selected && (
            <button
              onClick={() => {
                if ((cargo[selectedGoodId] || 0) < sellAmount) {
                  sound.playError();
                  return;
                }
                handleSellToColony(selectedGoodId, sellAmount, sellTargetColony);
              }}
              disabled={(cargo[selectedGoodId] || 0) < sellAmount}
              className="w-full py-2.5 bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 font-bold rounded-lg text-sm hover:bg-emerald-600/40 hover:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              🚀 {sellAmount}x {selected.name} nach {COLONIES.find((c) => c.id === sellTargetColony)?.name} verkaufen
            </button>
          )}
        </div>
      </section>

    </div>
  </div>
);
}