import { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { HIGHSCORE_KEY } from '../data/constants';

export default function VictoryScreen({
  onRestart,
}: {
  onRestart: () => void;
}) {
  const { gameState } = useGame();
  const [highscore, setHighscore] = useState(0);

  useEffect(() => {
    if (!gameState.victory) return;
    try {
      // Gespeicherten Highscore direkt lesen (kein zweiter useEffect): sonst
      // überliest ein Mount-Commit den frisch geladenen Wert und überschreibt ihn.
      const saved = parseInt(localStorage.getItem(HIGHSCORE_KEY) ?? '0', 10) || 0;
      const finalCredits = gameState.credits || 0;
      setHighscore(Math.max(saved, finalCredits));
      if (finalCredits > saved) {
        localStorage.setItem(HIGHSCORE_KEY, String(finalCredits));
      }
    } catch {
      // localStorage nicht verfügbar (z. B. Sandbox) – Highscore nur im State zeigen
    }
  }, [gameState.victory, gameState.credits]);

  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-slate-100">
      <div className="max-w-md w-full border border-cyan-500/50 rounded-2xl p-8 bg-slate-900/80 shadow-[0_0_40px_rgba(34,211,238,0.15)]">
        <div className="text-cyan-400 text-4xl font-black mb-2 tracking-tighter uppercase italic">
          Sieg // System-Monopol
        </div>
        <p className="text-slate-300 text-sm mb-6 text-center leading-relaxed">
          Du hast das Amt des <span className="text-cyan-300 font-bold">Obersten Konzern-Gouverneurs</span> erworben.<br />
          Das Sonnen-System gehört dir. Dein Imperium ist unangefochten.
        </p>

        <div className="space-y-3 mb-6 text-xs font-mono text-slate-400">
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span>Finale Credits</span>
            <span className="text-cyan-300 font-bold">{gameState.credits.toLocaleString('de-DE')} CR</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span>Spielzug</span>
            <span>{gameState.turn}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span>Jahr</span>
            <span>{gameState.year}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span>Alter CEO</span>
            <span>{gameState.age} Jahre</span>
          </div>
          <div className="flex justify-between border-b border-slate-700/30 pb-1">
            <span>Büro-Stufe</span>
            <span className="text-cyan-300 font-bold">{gameState.officeIdx} / 4</span>
          </div>
        </div>

        <div className="mb-6 p-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Highscore</span>
            <span className="text-xs font-mono font-bold text-cyan-300">{highscore.toLocaleString('de-DE')} CR</span>
          </div>
          <p className="text-[10px] text-slate-500">
            Höchster je erreichter Credits-Stand bei einem Sieg.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            onClick={onRestart}
            className="flex-1 py-2.5 font-black text-xs uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
          >
            Neues Spiel
          </button>
          <button
            onClick={() => window.close()}
            className="flex-1 py-2.5 font-black text-xs uppercase tracking-widest rounded shadow transition-all bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200 cursor-pointer"
          >
            Beenden
          </button>
        </div>

        <p className="mt-6 text-[10px] text-slate-600 font-mono text-center tracking-wider">
          Neon Dynasty // Deep-Space Trade Simulator
        </p>
      </div>
    </div>
  );
}