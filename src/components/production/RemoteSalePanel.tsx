import React from 'react';

interface RemoteSalePanelProps {
  sellTargetColony: string | null;
  setSellTargetColony: (v: string | null) => void;
  sellAmount: number;
  setSellAmount: (v: number) => void;
  selected: any;
  cargo: Record<string, number>;
  selectedGoodId: string;
  COLONIES: any[];
  handleSellToColony?: (goodId: string, amount: number, targetColonyId: string) => void;
  sound: { playError: () => void; playClick: () => void };
}

export const RemoteSalePanel: React.FC<RemoteSalePanelProps> = ({
  sellTargetColony,
  setSellTargetColony,
  sellAmount,
  setSellAmount,
  selected,
  cargo,
  selectedGoodId,
  COLONIES,
  handleSellToColony,
  sound,
}) => {
  return (
    <div className="border border-slate-700/30 bg-slate-900/40 p-3 rounded-lg">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-cyan-400 font-bold text-xs uppercase">Fernverkauf</span>
        <span className="text-[10px] text-slate-500">Waren an andere Kolonie verkaufen</span>
      </div>
      <div className="mb-3">
        <label className="text-[10px] text-slate-400 block mb-1 font-mono">Zielkolonie</label>
        <select
          value={sellTargetColony || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSellTargetColony(e.target.value || null)}
          className="w-full bg-slate-900/30 border border-slate-700/30 rounded px-2 py-1.5 text-xs text-[#3a2e1e] font-bold focus:border-cyan-500 outline-none"
        >
          <option value=''>-- Kolonie wählen --</option>
          {COLONIES.map((col: any) => (
            <option key={col.id} value={col.id}>
              {col.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="text-[10px] text-slate-400 block mb-1 font-mono">Menge</label>
        <input
          type="number"
          min="1"
          value={sellAmount}
          onChange={(e) => setSellAmount(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-full bg-slate-900/30 border border-slate-700/30 rounded px-2 py-1.5 text-xs text-[#3a2e1e] font-bold focus:border-cyan-500 outline-none"
        />
        <div className="flex gap-1 mt-1.5">
          <button
            onClick={() => setSellAmount(Math.max(1, sellAmount - 1))}
            className="flex-1 py-1 font-black text-[10px] uppercase rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
          >
            −
          </button>
          <button
            onClick={() => setSellAmount(sellAmount + 1)}
            className="flex-1 py-1 font-black text-[10px] uppercase rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
          >
            +
          </button>
        </div>
      </div>
      {sellTargetColony && selected && (
        <div className="mb-3 p-2 bg-[#2a1f10]/20 rounded border border-slate-700/30">
          <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
            <span>Einheitspreis</span>
            <span id="sell-preview-price" className="text-cyan-400 font-bold">
              {Math.round(selected.basePrice * 1)} CR
            </span>
          </div>
          <div className="flex justify-between text-xs font-bold text-slate-400">
            <span>Gesamterlös</span>
            <span id="sell-preview-total">
              {Math.round(selected.basePrice * sellAmount)} CR
            </span>
          </div>
        </div>
      )}
      {sellTargetColony && selected && (
        <button
          onClick={() => {
            if ((cargo[selectedGoodId] || 0) < sellAmount) {
              sound.playError();
              return;
            }
            handleSellToColony?.(selectedGoodId, sellAmount, sellTargetColony);
          }}
          disabled={(cargo[selectedGoodId] || 0) < sellAmount}
          className="w-full py-2.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🚀 {sellAmount}x {selected.name} nach
          {COLONIES.find((c: any) => c.id === sellTargetColony)?.name} verkaufen
        </button>
      )}
    </div>
  );
};
