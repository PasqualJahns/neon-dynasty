import {
  COLONIES,
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
} from '../../data/gameData';
import { useGame } from '../../context/GameContext';

export function OverviewSubmenu() {
  const { gameState } = useGame();
  const { production, cargo, locationId } = gameState;

  const currentColony = (COLONIES as any[]).find((c: any) => c.id === locationId);

  const settings = (PRODUCTION_GOODS as any[]).map((good: any) => {
    const cur = (production || {})[good.id];
    const repl = cur?.replicants !== undefined ? cur.replicants : (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id] || 0;
    const sec = cur?.sectors !== undefined ? cur.sectors : (PRODUCTION_DEFAULT_SECTORS as any)[good.id] || 0;
    const stock = cargo[good.id] || 0;
    const maxCapacity = sec * (good.idealRatio ?? 10);
    const effectiveWorkers = Math.min(repl, maxCapacity);
    const output = Math.floor(effectiveWorkers * good.baseRate);
    return { id: good.id, name: good.name, icon: good.icon, replicants: repl, sectors: sec, stock, output, price: good.basePrice };
  });

  const totalRepl = settings.reduce((a, b) => a + b.replicants, 0);
  const totalSec = settings.reduce((a, b) => a + b.sectors, 0);
  const totalCost = settings.reduce((a, b) => a + b.replicants * REPLICANT_WAGE + b.sectors * SECTOR_COST, 0);
  const totalStock = settings.reduce((a, b) => a + b.stock, 0);
  const totalOutput = settings.reduce((a, b) => a + b.output, 0);

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Produktionsübersicht · {currentColony?.name || 'Unbekannt'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] font-mono">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20 text-center">
            <div className="text-slate-500 text-[9px] mb-0.5">Replikanten</div>
            <div className="text-cyan-300 font-bold">{totalRepl}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20 text-center">
            <div className="text-slate-500 text-[9px] mb-0.5">Sektoren</div>
            <div className="text-amber-300 font-bold">{totalSec}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20 text-center">
            <div className="text-slate-500 text-[9px] mb-0.5">Lager gesamt</div>
            <div className="text-slate-300 font-bold">{totalStock}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20 text-center">
            <div className="text-slate-500 text-[9px] mb-0.5">Kosten/Quartal</div>
            <div className="text-rose-400 font-bold">–{totalCost} CR</div>
          </div>
        </div>
        <div className="mt-3 text-[10px] text-slate-400 font-mono text-center">
          Erwarteter Output nächstes Quartal: <span className="text-cyan-400 font-bold">+{totalOutput} Einheiten</span>
        </div>
      </div>

      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3 max-h-64 overflow-y-auto">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Waren im Überblick
        </h3>
        <table className="w-full text-left border-collapse text-[10px] font-mono">
          <thead>
            <tr className="border-b border-slate-700/30 bg-slate-950/60">
              <th className="px-2 py-1 text-left">Ware</th>
              <th className="px-2 py-1 text-right">Lager</th>
              <th className="px-2 py-1 text-right">Output/Q</th>
              <th className="px-2 py-1 text-right">R</th>
              <th className="px-2 py-1 text-right">S</th>
              <th className="px-2 py-1 text-right">Preis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/20">
            {settings.map((s) => (
              <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-2 py-1">{s.icon} {s.name}</td>
                <td className="px-2 py-1 text-right text-slate-300">{s.stock}</td>
                <td className="px-2 py-1 text-right">
                  {s.output > 0 ? <span className="text-cyan-400 font-bold">+{s.output}</span> : <span className="text-slate-500">–</span>}
                </td>
                <td className="px-2 py-1 text-right">{s.replicants}</td>
                <td className="px-2 py-1 text-right">{s.sectors}</td>
                <td className="px-2 py-1 text-right text-slate-400">{s.price} CR</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
