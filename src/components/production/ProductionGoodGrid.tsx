import React from 'react';
import { ProductionGood } from '../../types/game';
import { sound } from '../../utils/soundEngine';

interface ProductionGoodGridProps {
  goods: ProductionGood[];
  settings: Record<string, { price: number; replicants: number; sectors: number }>;
  cargo: Record<string, number>;
  selectedGoodId: string;
  currentColony: any;
  officeBonus: number;
  onSelect: (id: string) => void;
}

export const ProductionGoodGrid: React.FC<ProductionGoodGridProps> = ({
  goods,
  settings,
  cargo,
  selectedGoodId,
  currentColony,
  officeBonus,
  onSelect,
}) => {

  return (
    <section className="mb-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-3 border border-slate-700/30 bg-slate-900/30 rounded-lg">
        {goods.map((good) => {
          const stock = cargo[good.id] || 0;
          const active = selectedGoodId === good.id;
          const gCfg = settings[good.id];
          const gColonyBonus = currentColony?.mainProduction?.includes(good.icon) ? 1.25 : 1.0;
          const gOutputRaw = Math.floor(((gCfg?.replicants || 0) * (good.idealRatio ?? 10)) * good.baseRate);
          const gOutput = Math.floor(gOutputRaw * gColonyBonus * officeBonus);
          return (
            <div
              key={good.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelect(good.id);
                sound.playClick();
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter') {
                  onSelect(good.id);
                  sound.playClick();
                }
              }}
              className={
                active
                  ? 'border-2 border-cyan-500 bg-slate-900/30 rounded-lg p-3 text-center shadow-[0_0_12px_rgba(184,134,11,0.35)] cursor-pointer'
                  : 'border border-slate-700/30 bg-slate-900/10 rounded-lg p-3 text-center hover:bg-slate-900/40 cursor-pointer transition-all'
              }
            >
              <div className="inline-block mb-2 bg-[#2a1f10] text-cyan-400 font-bold border border-slate-700/30 rounded-full px-2.5 py-0.5 text-[10px]">
                {gCfg?.price.toLocaleString('de-DE')} CR
              </div>
              <div className="text-3xl mb-1">{good.icon}</div>
              <div className="text-[10px] text-slate-400 font-mono mb-0.5">Lager {stock}</div>
              <div className="text-sm font-bold text-[#3a2e1e] mb-1">{good.name}</div>
              <div className="text-[10px] text-cyan-400 font-bold mb-0.5">
                {gOutput > 0 ? `+${gOutput} /Q` : '– /Q'}
              </div>
              <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                R:{gCfg?.replicants ?? 0} · S:{gCfg?.sectors ?? 0}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};