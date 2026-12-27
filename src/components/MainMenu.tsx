import React from 'react';
import { Play, ShieldAlert, Power, ArrowRight } from 'lucide-react';

interface MainMenuProps {
  onStartNewGame: () => void;
  onLoadGame: () => void;
  onQuit: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartNewGame,
  onLoadGame,
  onQuit,
}) => {
  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4"
      style={{
        backgroundImage:
          'linear-gradient(to bottom, rgba(2, 6, 23, 0.92), rgba(2, 6, 23, 0.98)), url(/starmap.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-wider text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.6)] uppercase italic">
            NEON DYNASTY
          </h1>
          <p className="text-xs tracking-[0.3em] text-cyan-500/70 uppercase">
            // OFF-WORLD SIMULATOR
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={onStartNewGame}
            className="w-full py-4 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/50 rounded-xl text-cyan-300 text-lg font-bold flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
          >
            <Play className="w-5 h-5" />
            <span>Neues Spiel starten</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onLoadGame}
            className="w-full py-4 bg-slate-900/80 hover:bg-slate-800/80 border border-slate-600/50 rounded-xl text-slate-300 text-lg font-medium flex items-center justify-center gap-2 transition-all hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <ShieldAlert className="w-5 h-5" />
            <span>Spielstand laden</span>
          </button>

          <button
            onClick={onQuit}
            className="w-full py-3 bg-slate-950/60 hover:bg-rose-900/30 border border-slate-700/50 rounded-xl text-slate-500 hover:text-rose-400 text-sm font-medium transition-all"
          >
            <Power className="w-4 h-4" />
            <span>Beenden</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-600 mt-8">
          Neon Dynasty · Blade Runner Wirtschaftssimulation
        </p>
      </div>
    </div>
  );
};
