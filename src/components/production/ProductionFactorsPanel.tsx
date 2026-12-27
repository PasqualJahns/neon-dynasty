import React from 'react';
import { ProductionGood } from '../../types/game';

interface ProductionFactorsPanelProps {
  selected: ProductionGood | undefined;
  cfg: { sectors: number; replicants: number } | undefined;
  currentColony: any;
  colonyBonus: number;
  officeBonus: number;
  cargoFree: number;
  cargoCap: number;
  productionLimitReached: boolean;
  activeProductionCount: number;
  totalSektoren: number;
  totalReplikanten: number;
  totalOptimalSektoren: number;
  totalOptimalReplikanten: number;
  facility: { singular: string; plural: string; worker: string; workerPlural: string };
  utilization: number;
}

export const ProductionFactorsPanel: React.FC<ProductionFactorsPanelProps> = ({
  selected,
  cfg,
  currentColony,
  colonyBonus,
  officeBonus,
  cargoFree,
  cargoCap,
  productionLimitReached,
  activeProductionCount,
  totalSektoren,
  totalReplikanten,
  totalOptimalSektoren,
  totalOptimalReplikanten,
  facility,
  utilization,
}) => {
  return (
    <>
      {/* Gesamt-Sollwerte direkt im Produktionsmenü */}
      <div className="mb-3 p-2 border border-slate-700/30 bg-slate-900/20 rounded-lg">
        <div className="flex gap-6 text-[10px] text-slate-400 font-mono justify-center">
          <span>Sektoren gesamt: <span className="text-amber-300 font-bold">{totalSektoren}</span></span>
          <span>Replikanten gesamt: <span className="text-cyan-300 font-bold">{totalReplikanten}</span></span>
        </div>
        <div className="flex gap-6 text-[10px] text-slate-500 font-mono justify-center mt-1">
          <span>Optimal Sektoren: <span className="text-amber-400 font-bold">{totalOptimalSektoren}</span></span>
          <span>Optimal Replikanten: <span className="text-cyan-400 font-bold">{totalOptimalReplikanten}</span></span>
        </div>
      </div>

      {/* Produktionsfaktoren */}
      <div className="mt-2 p-2 border border-slate-700/30 bg-slate-900/30 rounded-lg">
        <div className="text-[10px] text-slate-400 font-mono mb-1 uppercase">Produktionsfaktoren</div>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="border border-slate-700/30 p-1 rounded">
            <div className="text-slate-500">Hauptprodukt {currentColony?.name}</div>
            <div className={colonyBonus > 1 ? 'text-green-400 font-bold' : 'text-slate-500'}>
              {colonyBonus > 1 ? '✓ +25% Bonus' : '– kein Bonus'}
            </div>
          </div>
          <div className="border border-slate-700/30 p-1 rounded">
            <div className="text-slate-500">Amt / Direktor</div>
            <div className={officeBonus > 1 ? 'text-amber-400 font-bold' : 'text-slate-500'}>
              {officeBonus > 1 ? `+${Math.round((officeBonus - 1) * 100)}%` : '– kein Bonus'}
            </div>
          </div>
          <div className="border border-slate-700/30 p-1 rounded">
            <div className="text-slate-500">Lagerplatz frei</div>
            <div className={cargoFree <= 5 ? 'text-rose-400 font-bold' : 'text-cyan-400 font-bold'}>
              {cargoFree}/{cargoCap}
            </div>
          </div>
          <div className="border border-slate-700/30 p-1 rounded">
            <div className="text-slate-500">Aktive Waren</div>
            <div className={productionLimitReached ? 'text-rose-400 font-bold' : 'text-slate-500'}>
              {activeProductionCount}/2
            </div>
          </div>
        </div>
        {productionLimitReached && (
          <div className="text-[10px] text-rose-400 font-mono mt-1 text-center">
            ⚠ Produktionslimit erreicht – max. 2 Waren gleichzeitig
          </div>
        )}
        {cargoFree <= 5 && (
          <div className="text-[10px] text-rose-400 font-mono mt-1 text-center">
            ⚠ Lager fast voll – Überschuss verfällt
          </div>
        )}
      </div>

      {/* Fugger 2 Idealwerte */}
      <div className="mt-2 p-2 border border-slate-700/30 bg-slate-900/30 rounded-lg">
        <div className="text-[10px] text-slate-400 font-mono mb-1 uppercase">
          Fugger 2 Ideal · {selected?.name}
        </div>
        <div className="flex gap-4 justify-center text-xs font-mono">
          <div className="text-center">
            <div className="text-slate-500">Verhältnis</div>
            <div className="text-cyan-400 font-bold">
              1 Modul : {selected?.idealRatio ?? 10} Einheiten
            </div>
            <div className="text-[10px] text-slate-600">festes Optimum dieser Ware</div>
          </div>
          <div className="w-px bg-slate-700/30 mx-1"></div>
          <div className="text-center">
            <div className="text-slate-500">Beispiel bei 10 Modulen</div>
            <div className="text-amber-400 font-bold">
              {10 * (selected?.idealRatio ?? 10)} {facility.workerPlural}
            </div>
            <div className="text-[10px] text-slate-600">für 100 % Auslastung</div>
          </div>
        </div>
        <div className="text-[10px] text-slate-500 font-mono mt-1 text-center">
          {cfg?.sectors === 0 && cfg?.replicants === 0
            ? '– Keine Produktion konfiguriert'
            : utilization === 100
              ? '✓ Voll ausgelastet (Optimum)'
              : utilization < 100
                ? `○ Unterausgelastet – mehr ${facility.worker.toLowerCase()} in ${facility.plural} einsetzen`
                : `● Überbelegt – Einheiten verpuffen (max. ${selected?.idealRatio ?? 10} pro Modul)`}
        </div>
      </div>
    </>
  );
};