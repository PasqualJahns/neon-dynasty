import React from 'react';
import { Save, Music, VolumeX, Volume2, RotateCcw, Loader2, Moon, Sun, AlertTriangle, ShieldAlert, CloudRain, Wind, FastForward, Zap } from 'lucide-react';
import { getWeatherName } from '../services/weatherActions';
interface HeaderProps {
  gameState: { credits: number; cargo: Record<string, number>; cargoCap: number; age: number; clones: number; turn: number; timeOfDay: 'day' | 'night'; heat: number; factionReputation: Record<string, number>; weather: string; weatherTurns: number };
  lastSaved: string;
  isMuted: boolean;
  toggleMute: () => void;
  isMusicOn: boolean;
  toggleMusic: () => void;
  resetGame: () => void;
  saveGame: () => void;
  loadGame: () => void;
  wait: () => void;
  waitMultipleTurns: (turns: number) => void;
  onOpenGerichtsTest?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  gameState,
  lastSaved,
  isMuted,
  toggleMute,
  isMusicOn,
  toggleMusic,
  resetGame,
  saveGame,
  loadGame,
  wait,
  waitMultipleTurns,
  onOpenGerichtsTest,
}) => {
  const heat = gameState.heat || 0;
  const policeRep = gameState.factionReputation?.police || 50;
  const underworldRep = gameState.factionReputation?.underworld || 50;
  return (
    <header className="max-w-6xl mx-auto bg-slate-950/60 backdrop-blur-md border border-cyan-500/30 rounded-xl p-4 mb-4 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-cyan-900/30">
      <div>
        <h1 className="text-xl font-black tracking-widest text-cyan-400 drop-shadow-md uppercase italic">
          NEON DYNASTY{' '}
          <span className="text-xs text-slate-500 font-normal">// OFF-WORLD SIMULATOR</span>
        </h1>
        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-950/60 border border-slate-700/50 text-cyan-300">
          <Save className="w-3 h-3" /> Auto-Save ({lastSaved})
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-cyan-500/30 card-transition glow-cyan">
          <span className="text-cyan-400 text-xs block">CREDITS</span>
          <span className="font-mono font-bold text-amber-400">
            {gameState.credits.toLocaleString()} CR
          </span>
        </div>
        <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-cyan-500/30 card-transition">
          <span className="text-slate-400 text-xs block">FRACHTRAUM</span>
          <span className="font-mono font-bold text-cyan-300">
            {Object.values(gameState.cargo || {}).reduce((a: number, b: number) => a + b, 0)} / {gameState.cargoCap}
          </span>
        </div>
        <div className="hidden sm:block bg-slate-950/90 px-3 py-1.5 rounded-lg border border-cyan-500/30 card-transition">
          <span className="text-slate-400 text-xs block">ALTER / KLONE</span>
          <span className="font-mono font-bold text-cyan-300">
            {Math.floor(gameState.age)} J. ({gameState.clones})
          </span>
        </div>
        <div className="hidden sm:block bg-slate-950/90 px-3 py-1.5 rounded-lg border border-cyan-500/30 card-transition">
          <span className="text-slate-400 text-xs block">MONAT</span>
          <span className="font-mono font-bold text-slate-200">{gameState.turn}</span>
        </div>
        <div className="hidden md:flex bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800 items-center gap-1">
          {gameState.timeOfDay === 'day' ? (
            <Sun className="w-3 h-3 text-amber-400" />
          ) : (
            <Moon className="w-3 h-3 text-cyan-300" />
          )}
          <span className="text-xs font-mono text-slate-300">
            {gameState.timeOfDay === 'day' ? 'Tag' : 'Nacht'}
          </span>
        </div>
        <div className={`hidden md:flex bg-slate-950/90 px-3 py-1.5 rounded-lg border items-center gap-1 ${
          gameState.weather === 'acidRain' ? 'border-rose-500 text-rose-300' :
          gameState.weather === 'smog' ? 'border-amber-500 text-amber-300' :
          gameState.weather === 'darkness' ? 'border-purple-500 text-purple-300' :
          'border-cyan-500 text-cyan-300'
        }`}>
          {gameState.weather === 'acidRain' ? (
            <CloudRain className="w-3 h-3 text-rose-400" />
          ) : gameState.weather === 'smog' ? (
            <Wind className="w-3 h-3 text-amber-400" />
          ) : gameState.weather === 'darkness' ? (
            <Moon className="w-3 h-3 text-purple-400" />
          ) : (
            <Sun className="w-3 h-3 text-cyan-400" />
          )}
          <span className="text-xs font-mono font-bold">
            {getWeatherName(gameState.weather as any)} ({gameState.weatherTurns})
          </span>
        </div>
        <div className={`bg-slate-950/90 px-3 py-1.5 rounded-lg border flex items-center gap-1 ${
          heat > 70
            ? 'border-rose-500 text-rose-300'
            : heat > 40
              ? 'border-amber-500 text-amber-300'
              : 'border-slate-800 text-slate-300'
        }`}>
          <AlertTriangle className={`w-3 h-3 ${heat > 70 ? 'text-rose-400 animate-pulse' : heat > 40 ? 'text-amber-400' : 'text-slate-400'}`} />
          <span className="text-xs font-mono font-bold">
            Heat {heat}/100
          </span>
        </div>
        <div className="hidden md:flex bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800 items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-slate-400" />
          <span className="text-xs font-mono text-slate-300">
            👮 {policeRep} / 🌑 {underworldRep}
          </span>
        </div>
        <button
          onClick={wait}
          title="Zeit vergehen lassen (Tag/Nacht wechseln)"
          className="px-3 py-2 rounded-lg border border-slate-700/50 bg-slate-950/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-cyan-300 transition"
        >
          Warte
        </button>
        <button
          onClick={() => waitMultipleTurns(1)}
          title="1 Monat vorspulen"
          className="px-3 py-2 rounded-lg border border-slate-700/50 bg-slate-950/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-cyan-300 transition"
        >
          <FastForward className="w-3 h-3" /> 1M
        </button>
        <button
          onClick={() => waitMultipleTurns(3)}
          title="3 Monate vorspulen"
          className="px-3 py-2 rounded-lg border border-slate-700/50 bg-slate-950/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-cyan-300 transition"
        >
          <FastForward className="w-3 h-3" /> 3M
        </button>
        <button
          onClick={() => waitMultipleTurns(12)}
          title="12 Monate vorspulen"
          className="px-3 py-2 rounded-lg border border-slate-700/50 bg-slate-950/60 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-cyan-300 transition"
        >
          <Zap className="w-3 h-3" /> 12M
        </button>
        <button
          onClick={toggleMusic}
          title={isMusicOn ? 'Synthwave-Musik stoppen' : 'Synthwave-Musik starten'}
          className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
            isMusicOn
              ? 'bg-amber-600/25 border-amber-400 text-amber-200 shadow-md shadow-amber-900/50'
              : 'bg-slate-950/90 hover:bg-amber-950/40 border-slate-800 hover:border-amber-500/50 text-slate-400 hover:text-cyan-300'
          }`}
        >
          <Music className="w-4 h-4" />
          <span className="hidden sm:inline">{isMusicOn ? 'BGM An' : 'BGM Aus'}</span>
        </button>
        <button
          onClick={toggleMute}
          title={isMuted ? 'Audio aktivieren' : 'Audio stummschalten'}
          className="p-2.5 bg-slate-950/90 hover:bg-slate-950/60 border border-slate-800 hover:border-amber-500/50 rounded-lg text-slate-300 hover:text-cyan-300 transition"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-400" />
          )}
        </button>
        <button
          onClick={saveGame}
          title="Spielstand manuell speichern"
          className="p-2.5 bg-slate-950/90 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-500/50 rounded-lg text-slate-400 hover:text-amber-300 transition"
        >
          <Save className="w-4 h-4" />
        </button>
        <button
          onClick={loadGame}
          title="Spielstand laden"
          className="p-2.5 bg-slate-950/90 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/50 rounded-lg text-slate-400 hover:text-cyan-300 transition"
        >
          <Loader2 className="w-4 h-4" />
        </button>
        <button
          onClick={resetGame}
          title="Spielstand löschen und neu starten"
          className="p-2.5 bg-slate-950/90 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/50 rounded-lg text-slate-400 hover:text-rose-300 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        {onOpenGerichtsTest && (
          <button
            onClick={onOpenGerichtsTest}
            title="Gerichts-Test-Szene öffnen (Overlay)"
            className="p-2.5 bg-slate-950/90 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/50 rounded-lg text-slate-400 hover:text-cyan-300 transition"
          >
            <Zap className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};