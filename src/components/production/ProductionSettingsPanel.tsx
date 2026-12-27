import React from 'react';
import { ProductionGood } from '../../types/game';

interface ProductionSettingsPanelProps {
  selected: ProductionGood | undefined;
  localReplicants: number;
  localSektoren: number;
  setLocalReplicants: (v: number) => void;
  setLocalSektoren: (v: number) => void;
  updateProductionSettings: (id: string, patch: Partial<{ replicants: number; sectors: number }>) => void;
  selectedGoodId: string;
  utilization: number;
  producedUnits: number;
  producedUnitsRaw: number;
  operatingCost: number;
  wageCost: number;
  sectorCost: number;
  MAX_REPLICANTS: number;
  MAX_SECTORS: number;
}

export const ProductionSettingsPanel: React.FC<ProductionSettingsPanelProps> = ({
  selected,
  localReplicants,
  localSektoren,
  setLocalReplicants,
  setLocalSektoren,
  updateProductionSettings,
  selectedGoodId,
  utilization,
  producedUnits,
  producedUnitsRaw,
  operatingCost,
  wageCost,
  sectorCost,
  MAX_REPLICANTS,
  MAX_SECTORS,
}) => {
  const fmt = (v: number) => v.toLocaleString('de-DE');

  return (
    <div className="border border-slate-700/30 bg-slate-900/40 p-3 rounded-lg">
      <div className="text-[11px] text-slate-500 font-mono mb-1">
        Produziert {selected?.name} mit {localReplicants} Einheiten in {String(localSektoren).padStart(2, '0')} Modulen.
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>Einheiten</span>
            <span>{localReplicants}</span>
          </div>
          <input
            type="range"
            min="0"
            max={MAX_REPLICANTS}
            value={localReplicants}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const v = parseInt(e.target.value, 10);
              setLocalReplicants(v);
              updateProductionSettings(selectedGoodId, { replicants: v });
            }}
            className="w-full accent-cyan-600 h-1.5 bg-slate-700/30 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>Module</span>
            <span>{localSektoren}</span>
          </div>
          <input
            type="range"
            min="0"
            max={MAX_SECTORS}
            value={localSektoren}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const v = parseInt(e.target.value, 10);
              setLocalSektoren(v);
              updateProductionSettings(selectedGoodId, { sectors: v });
            }}
            className="w-full accent-cyan-600 h-1.5 bg-slate-700/30 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
      <div className="text-[11px] text-cyan-400 font-bold mb-2">
        Erwarteter Ertrag nächstes Quartal: +{producedUnits} Einheiten
        {producedUnitsRaw !== producedUnits && (
          <span className="text-amber-400 text-[10px] ml-1 font-bold">+{producedUnits - producedUnitsRaw} Bonus</span>
        )}
      </div>
      <div className="flex justify-between text-[11px] font-bold border-t border-slate-700/30 pt-2 mb-1">
        <span>Auslastung: {utilization}%</span>
        <span className="text-slate-400">Kosten: {fmt(operatingCost)} CR</span>
      </div>
      <div className="flex justify-between text-[9px] text-slate-500 font-mono mb-1">
        <span>Löhne:</span>
        <span className="text-rose-400 font-bold">–{fmt(wageCost)} CR</span>
      </div>
      <div className="flex justify-between text-[9px] text-slate-500 font-mono mb-3">
        <span>Sektor-Unterhalt:</span>
        <span className="text-rose-400 font-bold">–{fmt(sectorCost)} CR</span>
      </div>
    </div>
  );
};