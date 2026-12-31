import { sound } from '../utils/soundEngine';
import { useGame } from '../context/GameContext';


export default function CourtMenu({
  setActiveBuilding,
}: {
  setActiveBuilding: (id: string | null) => void;
}) {
  const {
    gameState,
    colony,
    credits,
    hireLawyer,
    pleadGuilty,
    deliverVerdict,
    startCourtCase,
    beginCourtNegotiation,
    negotiateCourtCase,
    concludeCourtNegotiation,
    courtCaseActive,
    courtCaseUntilTurn,
    courtCaseSeverity,
    courtCaseLawyer,
    courtCaseVerdict,
    courtCasePhase,
    courtCaseRound,
    courtCaseInfluence,
    courtCaseNegotiationLog,
  } = useGame();

  const canAffordCheap = credits >= 3000;
  const canAffordExpensive = credits >= 10000;
  const canAffordPrestige = credits >= 25000;
  const hasLawyer = courtCaseLawyer !== 'none';
  const hasVerdict = courtCaseVerdict !== 'none';
  const turnsLeft = Math.max(0, (courtCaseUntilTurn || 0) - (gameState.turn || 1));

  const severityLabels: Record<string, string> = {
    low: 'Geringfügig',
    medium: 'Mittel',
    high: 'Schwer',
  };

  const handleHire = (type: 'cheap' | 'expensive' | 'prestige') => {
    sound.playTrade('buy');
    hireLawyer(type);
  };

  const handlePlead = () => {
    sound.playTrade('buy');
    pleadGuilty();
  };

  const handleVerdict = () => {
    sound.playTrade('buy');
    deliverVerdict();
  };

  const handleBeginNegotiation = () => {
    sound.playTrade('buy');
    beginCourtNegotiation();
  };

  const handleNegotiate = (choice: 'friendly' | 'aggressive' | 'bribe' | 'silent' | 'emotional') => {
    sound.playTrade('buy');
    negotiateCourtCase(choice);
  };

  const handleConclude = () => {
    sound.playTrade('buy');
    concludeCourtNegotiation();
  };

  const lawyerLabels: Record<string, string> = {
    none: 'Kein Anwalt',
    cheap: 'Billiger Anwalt (3.000 CR)',
    expensive: 'Teurer Anwalt (10.000 CR)',
    prestige: 'Spitzen-Anwalt (25.000 CR)',
  };

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#1a1020]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-base md:text-lg font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
            Gerichtsverhandlung · {colony.name.split(' ')[0]}
          </h2>
          <button
            onClick={() => setActiveBuilding(null)}
            className="text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300 transition-colors"
          >
            ← Zurück zu {colony.name}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono tracking-wider">
          Neon Dynasty » {colony.name} » Gericht
        </p>

        {!courtCaseActive && (
          <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
            <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Kein Verfahren
            </h3>
            <p className="text-sm text-slate-400 mb-1">
              Es liegt derzeit keine gerichtliche Vorladung vor.
            </p>
            <button
              onClick={() => startCourtCase('medium')}
              className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
            >
              TEST: Prozess starten (mittel)
            </button>
            <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
              Neon Dynasty » {colony.name} » Gericht
            </p>
          </div>
        )}
        {courtCaseActive && !hasVerdict && courtCasePhase === 'idle' && (
          <div className="border border-amber-700/40 bg-amber-900/20 rounded-lg p-3">
            <h3 className="text-xs font-black text-amber-400 mb-2 uppercase tracking-wider border-b border-amber-700/40 pb-0.5">
              Anklage: {severityLabels[courtCaseSeverity]}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-2 mb-3">
              <div>
                Schwere: <span className="text-slate-200">{severityLabels[courtCaseSeverity]}</span>
              </div>
              <div>
                Termin: <span className="text-slate-200">in {turnsLeft} Turn(s)</span>
              </div>
              <div>
                Anwalt: <span className="text-slate-200">{lawyerLabels[courtCaseLawyer]}</span>
              </div>
              <div>
                Heat: <span className="text-slate-200">{gameState.heat}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-wider mb-1">
                Vertretung wählen
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => handleHire('cheap')}
                  disabled={!canAffordCheap || hasLawyer}
                  className={`px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all ${
                    canAffordCheap && !hasLawyer
                      ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Billig (3.000 CR)
                </button>
                <button
                  onClick={() => handleHire('expensive')}
                  disabled={!canAffordExpensive || hasLawyer}
                  className={`px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all ${
                    canAffordExpensive && !hasLawyer
                      ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Teuer (10.000 CR)
                </button>
                <button
                  onClick={() => handleHire('prestige')}
                  disabled={!canAffordPrestige || hasLawyer}
                  className={`px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all ${
                    canAffordPrestige && !hasLawyer
                      ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Prestige (25.000 CR)
                </button>
              </div>

              <button
                onClick={handlePlead}
                className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-amber-600/20 border-amber-500 text-amber-200 hover:bg-amber-500/30 hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
              >
                Geständnis ablegen (mildere Strafe)
              </button>

              <button
                onClick={handleBeginNegotiation}
                className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
              >
                Verhandlung beginnen (interaktiv)
              </button>

              <button
                onClick={handleVerdict}
                className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-red-600/20 border-red-500 text-red-200 hover:bg-red-500/30 hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] cursor-pointer"
              >
                Sofortiges Urteil (ohne Verhandlung)
              </button>
            </div>
          </div>
        )}

        {courtCaseActive && !hasVerdict && courtCasePhase === 'negotiation' && (
          <div className="border border-cyan-700/40 bg-cyan-900/20 rounded-lg p-3">
            <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-cyan-700/40 pb-0.5">
              Verhandlung · Runde {courtCaseRound + 1} / 3
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-2 mb-3">
              <div>
                Einfluss:{" "}
                <span
                  className={`text-slate-200 font-black ${
                    courtCaseInfluence >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {courtCaseInfluence >= 0 ? '+' : ''}{courtCaseInfluence}
                </span>
              </div>
              <div>
                Schwere: <span className="text-slate-200">{severityLabels[courtCaseSeverity]}</span>
              </div>
              <div>
                Anwalt: <span className="text-slate-200">{lawyerLabels[courtCaseLawyer]}</span>
              </div>
              <div>
                Heat: <span className="text-slate-200">{gameState.heat}</span>
              </div>
            </div>

            <div className="mb-3">
              <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-wider mb-1">
                Dein Verhalten in dieser Runde
              </h4>
              <p className="text-[10px] text-slate-400 font-mono mb-2">
                Wähle, wie du vor dem Richter auftrittst. Jede Entscheidung
                beeinflusst das finale Urteil.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => handleNegotiate('friendly')}
                  disabled={courtCaseRound >= 3}
                  className="px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-green-600/20 border-green-500 text-green-200 hover:bg-green-500/30 cursor-pointer"
                >
                  Höflich & respektvoll
                </button>
                <button
                  onClick={() => handleNegotiate('aggressive')}
                  disabled={courtCaseRound >= 3}
                  className="px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-red-600/20 border-red-500 text-red-200 hover:bg-red-500/30 cursor-pointer"
                >
                  Laut & aggressiv
                </button>
                <button
                  onClick={() => handleNegotiate('bribe')}
                  disabled={courtCaseRound >= 3 || credits < 5000}
                  className="px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-amber-600/20 border-amber-500 text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                >
                  Bestechen (5.000 CR)
                </button>
                <button
                  onClick={() => handleNegotiate('silent')}
                  disabled={courtCaseRound >= 3}
                  className="px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-slate-600/20 border-slate-500 text-slate-200 hover:bg-slate-500/30 cursor-pointer"
                >
                  Schweigen
                </button>
                <button
                  onClick={() => handleNegotiate('emotional')}
                  disabled={courtCaseRound >= 3}
                  className="px-2 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-purple-600/20 border-purple-500 text-purple-200 hover:bg-purple-500/30 cursor-pointer"
                >
                  Emotionale Darstellung
                </button>
              </div>
            </div>

            {courtCaseNegotiationLog.length > 0 && (
              <div className="mt-3">
                <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-wider mb-1">
                  Verhandlungsprotokoll
                </h4>
                <div className="h-24 overflow-y-auto border border-slate-700/30 bg-slate-900/40 rounded p-2 text-[9px] font-mono text-slate-400 space-y-1">
                  {courtCaseNegotiationLog.map((entry, i) => (
                    <div key={i}>{entry}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3 space-y-2">
              <button
                onClick={handleConclude}
                disabled={courtCaseRound < 3}
                className={`w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all ${
                  courtCaseRound < 3
                    ? 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                    : 'bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer'
                }`}
              >
                Urteil fällen (nach 3 Runden)
              </button>
              <button
                onClick={handleVerdict}
                className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-red-600/20 border-red-500 text-red-200 hover:bg-red-500/30 hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] cursor-pointer"
              >
                Sofortiges Urteil (abbrechen)
              </button>
            </div>
          </div>
        )}

        {hasVerdict && (
          <div className="border border-green-700/40 bg-green-900/20 rounded-lg p-3">
            <h3 className="text-xs font-black text-green-400 mb-2 uppercase tracking-wider border-b border-green-700/40 pb-0.5">
              Urteil gefällt
            </h3>
            <div className="text-[10px] text-slate-400 font-mono mb-3">
              {courtCaseVerdict === 'acquitted' && <span className="text-green-400">Freispruch.</span>}
              {courtCaseVerdict === 'fined' && <span className="text-amber-400">Geldstrafe verhängt.</span>}
              {courtCaseVerdict === 'jailed' && <span className="text-red-400">Haftstrafe verhängt.</span>}
            </div>
            <button
              onClick={() => setActiveBuilding(null)}
              className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            >
              Gericht verlassen
            </button>
          </div>
        )}

        {courtCaseActive && !hasVerdict && courtCasePhase !== 'idle' && courtCasePhase !== 'negotiation' && (
          <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
            <h3 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
              Debug: Unbekannter Gerichtsstand
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">Phase: {courtCasePhase}</p>
            <button
              onClick={() => setActiveBuilding(null)}
              className="w-full py-2 font-black text-xs uppercase tracking-widest rounded shadow-lg transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            >
              Gericht verlassen
            </button>
          </div>
        )}

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Neon Dynasty » {colony.name} » Gericht
        </p>
      </div>
    </div>
  );
}