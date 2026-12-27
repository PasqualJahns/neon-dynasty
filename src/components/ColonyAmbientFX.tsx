import React, { useState, useEffect, useRef } from 'react';

interface ColonyAmbientFXProps {
  isActive?: boolean;
}

interface Position {
  x: number;
  y: number;
  glow?: string;
}

interface NeonPosition extends Position {
  text: string;
  color: string;
  glowColor: string;
}

interface DronePosition {
  y: number;
  duration: number;
  delay: number;
}

interface SmokePosition extends Position {
  duration: number;
}

interface RainDrop {
  id: number;
  left: number;
  top: number;
  duration: number;
  delay: number;
}

interface Star {
  id: number;
  left: number;
  top: number;
  size: number;
  opacity: number;
  twinkle: number;
  delay: number;
}

const CYCLE_MS = 180000;

const lampPositions: Position[] = [
  { x: 16, y: 80, glow: 'rgba(255, 183, 77, 0.35)' },
  { x: 40, y: 86, glow: 'rgba(255, 170, 60, 0.35)' },
  { x: 64, y: 82, glow: 'rgba(255, 160, 50, 0.35)' },
  { x: 88, y: 84, glow: 'rgba(255, 150, 40, 0.35)' },
];

const neonPositions: NeonPosition[] = [
  { x: 24, y: 30, text: 'NEXUS', color: 'text-cyan-300', glowColor: 'rgba(34, 211, 238, 0.35)' },
  { x: 70, y: 20, text: 'CYBER', color: 'text-magenta-300', glowColor: 'rgba(236, 72, 153, 0.35)' },
  { x: 84, y: 42, text: 'SYNTH', color: 'text-emerald-300', glowColor: 'rgba(52, 211, 153, 0.35)' },
  { x: 38, y: 48, text: 'VOID', color: 'text-rose-300', glowColor: 'rgba(244, 63, 94, 0.35)' },
];

const dronePositions: DronePosition[] = [
  { y: 26, duration: 6, delay: 0 },
  { y: 42, duration: 8, delay: 2 },
  { y: 60, duration: 7, delay: 4 },
  { y: 34, duration: 9, delay: 1 },
];

const smokePositions: SmokePosition[] = [
  { x: 70, y: 18, duration: 6 },
  { x: 86, y: 28, duration: 7 },
  { x: 52, y: 16, duration: 5 },
];

const rainDrops: RainDrop[] = [...Array(40)].map((_, i) => ({
  id: i,
  left: Math.round(Math.random() * 1000) / 10,
  top: -10 + Math.random() * 20,
  duration: 0.8 + Math.random() * 1.2,
  delay: Math.random() * 3,
}));

const stars: Star[] = [...Array(35)].map((_, i) => ({
  id: i,
  left: Math.round(Math.random() * 1000) / 10,
  top: Math.round(Math.random() * 1000) / 10,
  size: 0.5 + Math.random() * 1.5,
  opacity: 0.3 + Math.random() * 0.7,
  twinkle: 1 + Math.random() * 3,
  delay: Math.random() * 2,
}));

export default function ColonyAmbientFX({ isActive = true }: ColonyAmbientFXProps) {
  const [timeOfDay, setTimeOfDay] = useState<'day' | 'dusk' | 'night' | 'deepnight'>('night');
  const startRef = useRef(Date.now());
  const [lightning, setLightning] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    startRef.current = Date.now();
    const timer = setInterval(() => {
      const phase = ((Date.now() - startRef.current) % CYCLE_MS) / CYCLE_MS;
      let next: 'day' | 'dusk' | 'night' | 'deepnight' = 'night';
      if (phase < 0.22) next = 'day';
      else if (phase < 0.44) next = 'dusk';
      else if (phase < 0.72) next = 'night';
      else next = 'deepnight';
      setTimeOfDay(next);
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  useEffect(() => {
    if (!isActive || timeOfDay === 'day') return;
    const int = setInterval(() => {
      if (Math.random() < 0.15) {
        setLightning(true);
        setTimeout(() => setLightning(false), 120 + Math.random() * 80);
      }
    }, 4000 + Math.random() * 6000);
    return () => clearInterval(int);
  }, [isActive, timeOfDay]);

  const isNight = timeOfDay === 'night' || timeOfDay === 'deepnight';
  const isNotDay = timeOfDay !== 'day';

  const overlayClass = {
    day: 'bg-slate-100/6',
    dusk: 'bg-orange-900/14',
    night: 'bg-blue-950/18',
    deepnight: 'bg-slate-950/32',
  }[timeOfDay];

  const lampGlowOpacity = { day: '0', dusk: '0.15', night: '0.35', deepnight: '0.5' }[timeOfDay];
  const neonGlowOpacity = { day: '0', dusk: '0.12', night: '0.28', deepnight: '0.42' }[timeOfDay];

  return (
    <div
      className={`absolute inset-0 z-10 pointer-events-none overflow-hidden rounded-xl transition-all duration-5000 ease-linear ${overlayClass}`}
      aria-label="Kolonie-Ambiente-Effekte"
    >
      {lightning && <div className="absolute inset-0 bg-white/20 pointer-events-none" />}

      {isNight && (
        <div className="absolute inset-0 pointer-events-none">
          {stars.map((s) => (
            <div
              key={s.id}
              className="absolute bg-white rounded-full"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                opacity: s.opacity,
                animation: `twinkle ${s.twinkle}s ease-in-out infinite ${s.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 h-[35%] bg-gradient-to-t from-cyan-900/10 via-transparent to-transparent pointer-events-none" />

      <div className="absolute inset-0 pointer-events-none">
        {lampPositions.map((p, i) => (
          <React.Fragment key={i}>
            <div
              className="absolute w-[200px] h-[140px] rounded-full blur-[40px]"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle at center, ${p.glow} 0%, transparent 70%)`,
                opacity: lampGlowOpacity,
                animation: `lamp-flicker ${3 + i * 0.9}s ease-in-out infinite`,
              }}
            />
            <div
              className="absolute w-3 h-3 bg-amber-400 rounded-full shadow-[0_0_10px_rgba(255,183,77,0.8)]"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -50%)',
                animation: `lamp-flicker ${3 + i * 0.9}s ease-in-out infinite`,
              }}
            />
          </React.Fragment>
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {neonPositions.map((p, i) => (
          <React.Fragment key={i}>
            <div
              className="absolute w-40 h-20 blur-[24px] rounded-full"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle at center, ${p.glowColor} 0%, transparent 70%)`,
                opacity: neonGlowOpacity,
                animation: `neon-flicker ${2.4 + i * 1.1}s ease-in-out infinite`,
              }}
            />
            <div
              className={`absolute w-20 h-6 bg-slate-900/80 border border-slate-700/60 rounded shadow-[0_0_10px_rgba(0,0,0,0.6)] flex items-center justify-center text-[9px] font-bold tracking-widest uppercase ${p.color}`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -50%)',
                animation: `neon-flicker ${2.4 + i * 1.1}s ease-in-out infinite`,
              }}
            >
              {p.text}
            </div>
          </React.Fragment>
        ))}
      </div>
      {isNotDay && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {rainDrops.map((drop) => (
            <div
              key={drop.id}
              className="absolute w-[1px] h-[20px] bg-cyan-400/50 blur-[0.5px] rounded-full"
              style={{
                left: `${drop.left}%`,
                top: `${drop.top}%`,
                animation: `rain-fall ${drop.duration}s linear ${drop.delay}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-0 pointer-events-none">
        {dronePositions.map((p, i) => (
          <div
            key={i}
            className="absolute w-8 h-4 flex items-center justify-center"
            style={{
              top: `${p.y}%`,
              left: `-12%`,
              animation: `hover-drift ${p.duration}s ease-in-out infinite ${p.delay}s`,
            }}
          >
            <div
              className="absolute w-8 h-2 bg-slate-800/90 border border-cyan-500/30 rounded-t-lg"
              style={{
                transform: 'skewY(-15deg)',
                boxShadow: '0 0 10px rgba(34,211,238,0.4)',
              }}
            />
            <div
              className="absolute w-4 h-1 bg-cyan-300/60 rounded-t-lg blur-sm"
              style={{ left: '12%', top: '20%', transform: 'skewY(-15deg)' }}
            />
            <div
              className="absolute w-2 h-1 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(255,183,77,0.8)]"
              style={{ left: '0%', top: '45%', animation: `engine-glow 1.2s ease-in-out infinite` }}
            />
            <div
              className="absolute w-1 h-1 bg-amber-300/40 rounded-full blur-xs"
              style={{ left: '-4px', top: '50%', animation: `engine-glow 1s ease-in-out infinite ${0.3 * i}s` }}
            />
            <div
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-1 bg-black/40 blur-sm rounded-full"
              style={{
                opacity: '0.6',
                animation: `pulse-shadow ${p.duration}s ease-in-out infinite ${p.delay}s`,
              }}
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {smokePositions.map((p, i) => (
          <div
            key={i}
            className="absolute w-10 h-10 bg-slate-500/30 rounded-full blur-sm"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animation: `smoke-rise ${p.duration}s ease-out infinite ${i * 1.7}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}