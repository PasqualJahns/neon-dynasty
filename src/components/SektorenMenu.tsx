import { useMemo } from 'react';
import {
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
} from '../data/gameData';
import { useGame } from '../context/GameContext';

const fmtCredits = (value: number): string => `${value.toLocaleString('de-DE')} CR`;

interface SektorenMenuProps {
  setActiveBuilding: (id: string | null) => void;
  setSelectedColonyId: (id: string | null) => void;
}

export default function SektorenMenu({
  setActiveBuilding,
  setSelectedColonyId,
}: SektorenMenuProps) {
  const { gameState } = useGame();
  const { credits, production, turn, year } = gameState;
  const quarter = Math.ceil(((turn - 1) % 12) + 1 / 3);

  // Aggregate production settings per good (fall back to defaults)
  const rows = useMemo(() => {
    return (PRODUCTION_GOODS as any[]).map((good) => {
      const cur = (production || {})[good.id];
      const repl = cur?.replicants !== undefined ? cur.replicants : (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id] || 0;
      const sec = cur?.sectors !== undefined ? cur.sectors : (PRODUCTION_DEFAULT_SECTORS as any)[good.id] || 0;
      const maxCapacity = sec * 10;
      const effectiveWorkers = Math.min(repl, maxCapacity);
      const units = Math.floor(effectiveWorkers * good.baseRate);
      const cost = repl * REPLICANT_WAGE + sec * SECTOR_COST;
      return { good, repl, sec, units, cost, utilization: maxCapacity > 0 ? Math.round((effectiveWorkers / maxCapacity) * 100) : 0 };
    });
  }, [production]);

  const totalSektoren = rows.reduce((a, b) => a + b.sec, 0);
  const totalReplikanten = rows.reduce((a, b) => a + b.repl, 0);
  const totalKosten = rows.reduce((a, b) => a + b.cost, 0);
  const totalErtrag = rows.reduce((a, b) => a + b.units, 0);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-amber-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-amber-600/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-amber-600/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-amber-600/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-amber-600/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <header className="flex flex-wrap justify-between items-center gap-3 mb-3 border-b border-amber-500/30 pb-2">
          <button
            onClick={() => {
              setActiveBuilding(null);
              setSelectedColonyId(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-amber-600/20 border-amber-500 text-amber-200 hover:bg-amber-500/30 cursor-pointer"
            title="Zurück zur Sternenkarte"
          >
            ← Zurück zur Sternenkarte
          </button>
          <div className="font-bold text-amber-400">{fmtCredits(credits)}</div>
          <div className="text-xs font-bold text-slate-500 uppercase">
            Bürger · Sektorenkontor
          </div>
          <div className="text-xs font-bold text-amber-400 uppercase">
            Q{quarter} A.D. {year}
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3 p-2 bg-slate-900/20 border border-amber-500/20 rounded-lg">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/30">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">Gesamte Sektoren</div>
            <div className="text-xl font-mono font-bold text-amber-300">{totalSektoren}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/30">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">Gesamte Replikanten</div>
            <div className="text-xl font-mono font-bold text-amber-300">{totalReplikanten}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/30">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">Betriebskosten / Quartal</div>
            <div className="text-lg font-mono font-bold text-amber-300">–{fmtCredits(totalKosten)}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/30">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">Ertrag / Quartal</div>
            <div className="text-xl font-mono font-bold text-amber-300">+{totalErtrag} Einheiten</div>
          </div>
        </div>

        <div className="overflow-hidden border border-amber-500/20 rounded-lg bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-amber-500/40 bg-slate-950/60">
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider">Ware</th>
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider text-right">Sektoren</th>
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider text-right">Replikanten</th>
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider text-right">Auslastung</th>
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider text-right">Ertrag / Q</th>
                <th className="px-3 py-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider text-right">Kosten / Q</th>
              </tr>
            </thead>
            <tbody className="text-[11px] font-mono divide-y divide-slate-700/20">
              {rows.map(({ good, repl, sec, units, cost, utilization }) => (
                <tr key={good.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{good.icon}</span>
                      <span className="text-slate-200 font-bold">{good.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right text-amber-300">{sec}</td>
                  <td className="px-3 py-2 text-right text-cyan-300">{repl}</td>
                  <td className="px-3 py-2 text-right">
                    <span className={utilization >= 100 ? 'text-rose-400' : utilization >= 80 ? 'text-amber-400' : 'text-cyan-400'}>
                      {utilization}%
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-slate-300">+{units}</td>
                  <td className="px-3 py-2 text-right text-slate-400">–{fmtCredits(cost)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-amber-500/40 bg-slate-950/80">
              <tr className="font-black text-amber-300 uppercase tracking-wider text-[10px]">
                <td className="px-3 py-3">Gesamt</td>
                <td className="px-3 py-3 text-right">{totalSektoren}</td>
                <td className="px-3 py-3 text-right">{totalReplikanten}</td>
                <td className="px-3 py-3 text-right">–</td>
                <td className="px-3 py-3 text-right">+{totalErtrag}</td>
                <td className="px-3 py-3 text-right">–{fmtCredits(totalKosten)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-3 p-2 bg-[#2a1f10]/20 border border-slate-700/30 rounded-lg">
          <div className="text-[10px] text-slate-400 font-mono mb-1">
            Sektor-Kosten: {SECTOR_COST} CR pro Sektor & Quartal · Replikant-Lohn: {REPLICANT_WAGE} CR pro Replikant & Quartal
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            Maximale Kapazität: 10 Replikanten pro Sektor. Untere Auslastung bedeutet ungenutzte Sektoren.
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveBuilding('production')}
            className="flex-1 py-2.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-amber-600/20 border-amber-500 text-amber-200 hover:bg-amber-500/30 hover:shadow-[0_0_25px_rgba(184,134,11,0.4)] cursor-pointer"
          >
            zu Produktionskontor
          </button>
        </div>
      </div>
    </div>
  );
}