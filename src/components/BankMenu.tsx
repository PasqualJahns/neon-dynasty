import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';
import { CREDIT_LOAN_AMOUNT } from '../data/constants';

export default function BankMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const { gameState, colony, takeLoan, repayLoan } = useGame();
  const handleTakeLoan = () => {
    sound.playTrade('buy');
    takeLoan(CREDIT_LOAN_AMOUNT);
  };

  const handleRepayDebt = () => {
    const pay = Math.min(gameState.credits, gameState.loanAmount);
    if (pay <= 0) {
      sound.playError();
      return;
    }
    sound.playTrade('sell');
    repayLoan(pay);
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Konzern-Bank · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty · {colony.name} · Kredit-Bank
        </p>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Ausstehender Kredit
          </h3>
          <p className="text-sm text-slate-400">
            <span className="font-mono font-bold text-slate-200">{(gameState.loanAmount ?? 0).toLocaleString('de-DE')}</span> CR
            <span className="text-xs text-slate-500 ml-1">({gameState.loanInterestRate * 100}% Zinsen pro Turn)</span>
          </p>
          {gameState.loanDueTurn && gameState.loanAmount > 0 && (
            <p className="text-[10px] text-amber-400/70 font-mono mt-1">
              Fällig bis Turn {gameState.loanDueTurn}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleTakeLoan}
            className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
          >
            +{CREDIT_LOAN_AMOUNT.toLocaleString('de-DE')} CR Kredit aufnehmen
          </button>
          <button
            onClick={handleRepayDebt}
            className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
            disabled={gameState.loanAmount <= 0 || gameState.credits <= 0}
          >
            Schulden tilgen
          </button>
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Konzern-Bank
        </p>
      </div>
    </div>
  );
}

