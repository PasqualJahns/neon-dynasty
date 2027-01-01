import { useEffect, useRef, useState, useCallback } from 'react';
import './GerichtsTestScene.css';

interface GerichtsTestSceneProps {
  onClose: () => void;
}

declare global {
  interface Window {
    __gtsTamper?: () => void;
    __gtsBribe?: (amount: number) => void;
    __gtsLoanShark?: () => void;
    __gtsDiscreditWitness?: () => void;
    __gtsFinalPlea?: (type: string) => void;
    __gtsNextPhase?: () => void;
    __gtsStartNewCase?: (mode?: 'defense' | 'counterclaim') => void;
  }
}

const CASES = [
  { title: 'WUCHER & SYNTH-MONOPOL', rival: 'Syndikat Welser', plaintiffName: 'Bartholomäus Welser IX', charge: 'Künstliche Verknappung von Atemluft-Filtern und Wucherpreisen in den unteren Slums von Sektor Augsburg.', witnessAccuse: '–žIch habe gesehen, wie Fugger-Drohnen die Filter-Container im Säure-Regen versenkt haben, um den Preis um 400 % zu treiben!“', witnessDefend: '–žDie Container waren durch Tyrell-Abgase kontaminiert. Haus Fugger hat die Bevölkerung vor einer Vergiftung bewahrt.“', counterCharge: 'Illegales Klonen von Arbeitskräften und Steuerhinterziehung bei Off-World-Erztransporten durch das Syndikat Welser.', baseSeverity: 15, fine: 3000, penalty: '24 Stunden am öffentlichen Hologramm-Pranger im Säure-Regen und 3.000 ¥ Bußgeld' },
  { title: 'WEGELAGEREI IM ORBITAL-KORRIDOR', rival: 'Konzern Paumgartner', plaintiffName: 'Viktoria Paumgartner', charge: 'Kaperung unbemannter Frachtgleiter und illegales Abzapfen von Daten-Strömen auf der Handelsroute nach Neu-Venedig.', witnessAccuse: '–žUnsere Radar-Logs zeigen eindeutig die Signatur eines modifizierten Fugger-Abfangjägers.“', witnessDefend: '–žDie Transponder-Codes wurden im Schwarzmarkt von Chinatown gefälscht. Ein klassisches Täuschungsmanöver!“', counterCharge: 'Einsatz illegaler Replikanten-Attentäter gegen unliebsame Konkurrenten im Augsburger Stadtrat.', baseSeverity: 20, fine: 5000, penalty: '48 Stunden am Hologramm-Pranger, 5.000 ¥ Bußgeld sowie Entzug der Orbital-Frachtlizenz' },
  { title: 'AMTSMISSBRAUCH & DATEN-HEHLEREI', rival: 'Handelshaus Höchstetter', plaintiffName: 'Aurelius Höchstetter', charge: 'Bestechung von Zoll-Androiden und Einschleusen gefälschter Bio-Upgrade-Lizenzen in den Konzern-Kreislauf.', witnessAccuse: '–žAuf diesem verschlüsselten Chip befinden sich die Überweisungen direkt von Fuggers Geheimkonto.“', witnessDefend: '–žDieser Chip wurde manipuliert. Ein gehackter Kurier-Droide hat die Daten nachträglich eingeschleust.“', counterCharge: 'Sabotage der städtischen Energie-Reaktoren und Bestechung des Obersten Magistrats.', baseSeverity: 25, fine: 8000, penalty: '96 Stunden am Cyber-Pranger im Säure-Regen, 8.000 ¥ Bußgeld und Entzug der Konzern-Handelslizenz' },
];

const RANKS = ['Straßenhändler (Sektor 4)', 'Syndikats-Broker', 'Off-World-Reeder', 'Konzern-Patrizier', 'Oberster Magistrat von Augsburg-2049'];

export default function GerichtsTestScene({ onClose }: GerichtsTestSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const creditsRef = useRef<HTMLSpanElement>(null);
  const repRef = useRef<HTMLSpanElement>(null);
  const pupilRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const vkStatusRef = useRef<HTMLSpanElement>(null);
  const favorBarRef = useRef<HTMLDivElement>(null);
  const favorTextRef = useRef<HTMLSpanElement>(null);
  const epilogueCanvasRef = useRef<HTMLCanvasElement>(null);
  const rainCanvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const [state, setState] = useState({
    credits: 15000,
    debt: 0,
    reputation: 50,
    wins: 0,
    rankIndex: 0,
    mode: 'defense' as 'defense' | 'counterclaim',
    phase: 'prep' as 'prep' | 'indictment' | 'witnesses' | 'defendant' | 'plea' | 'judgment' | 'verdict',
    favor: 35,
    playerBribeTotal: 0,
    rivalBribeTotal: 0,
    evidenceTampered: false,
    playerPlea: '',
    currentCase: null as typeof CASES[number] | null,
    audioEnabled: true,
  });

  const [mouthOpen, setMouthOpen] = useState(false);
  const [currentSpeaker, setCurrentSpeaker] = useState<'judge' | 'plaintiff' | 'witness' | 'exculpatoryWitness' | 'defendant' | null>(null);

  const [ui, setUI] = useState<{
    dialogue: string;
    controls: Array<{
      label: string;
      onClick: () => void;
      disabled?: boolean;
      variant?: 'bribe' | 'close';
    }>;
  }>({
    dialogue: '<span class="gts-speaker-tag">[SYSTEM-INITIALISIERUNG]:</span> Der Gerichts-Terminal ist bereit. Wähle einen Modus und eröffne die Verhandlung.',
    controls: [],
  });

  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (audioCtxRef.current?.state === 'closed') {
      audioCtxRef.current = null;
    }
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      startAmbientDrone();
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  }, []);

  const startAmbientDrone = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === 'closed') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, ctx.currentTime);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
  }, []);

  const playSound = useCallback((type: string) => {
    if (!state.audioEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 'bribe') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'scan') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(640, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'win') {
      [220, 277.18, 329.63, 440].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freq, now + idx * 0.12);
        g.gain.setValueAtTime(0.08, now + idx * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.12);
        o.stop(now + idx * 0.12 + 0.6);
      });
    } else if (type === 'lose') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.7);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    }
  }, [state.audioEnabled, initAudio]);

  const drawNoirPortrait = useCallback((canvasId: string, role: string, mouthOpen: boolean) => {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = (canvas.width = 240);
    const h = (canvas.height = 240);
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.75);
    if (role === 'judge') {
      bgGrad.addColorStop(0, '#3a0a14');
      bgGrad.addColorStop(1, '#05070b');
    } else if (role === 'plaintiff') {
      bgGrad.addColorStop(0, '#0a2e2e');
      bgGrad.addColorStop(1, '#05080d');
    } else {
      bgGrad.addColorStop(0, '#2e1d05');
      bgGrad.addColorStop(1, '#05080d');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0c1118';
    ctx.beginPath();
    ctx.moveTo(25, h);
    ctx.quadraticCurveTo(w * 0.5, 145, w - 25, h);
    ctx.fill();
    ctx.strokeStyle = role === 'judge' ? '#ff1e42' : '#ff9d00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(55, h);
    ctx.lineTo(75, 150);
    ctx.lineTo(w - 75, 150);
    ctx.lineTo(w - 55, h);
    ctx.stroke();
    const faceGrad = ctx.createLinearGradient(75, 45, 165, 165);
    faceGrad.addColorStop(0, '#c89d7c');
    faceGrad.addColorStop(0.55, '#7a563e');
    faceGrad.addColorStop(1, '#1c1512');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, 100, 42, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5 + 14, 108, 22, 38, 0.1, 0, Math.PI * 2);
    ctx.fill();
    if (role === 'judge') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(96, 88, 14, 5);
      ctx.fillStyle = '#111';
      ctx.fillRect(101, 88, 5, 5);
      ctx.fillStyle = '#ff1e42';
      ctx.shadowColor = '#ff1e42';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(138, 90, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (role === 'plaintiff') {
      ctx.fillStyle = '#090d14';
      ctx.strokeStyle = '#0af5ff';
      ctx.lineWidth = 1.5;
      ctx.fillRect(88, 84, 28, 12);
      ctx.strokeRect(88, 84, 28, 12);
      ctx.fillRect(124, 84, 28, 12);
      ctx.strokeRect(124, 84, 28, 12);
      ctx.beginPath();
      ctx.moveTo(116, 88);
      ctx.lineTo(124, 88);
      ctx.stroke();
      ctx.fillStyle = '#0af5ff';
      ctx.shadowColor = '#0af5ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(138, 90, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0af5ff';
      ctx.globalAlpha = 0.35;
      ctx.fillRect(78, 116, 12, 3);
      ctx.fillRect(168, 116, 12, 3);
      ctx.globalAlpha = 1;
    } else if (role === 'witness') {
      ctx.fillStyle = '#090d14';
      ctx.strokeStyle = '#ffb700';
      ctx.lineWidth = 1.5;
      ctx.fillRect(88, 84, 28, 12);
      ctx.strokeRect(88, 84, 28, 12);
      ctx.fillRect(124, 84, 28, 12);
      ctx.strokeRect(124, 84, 28, 12);
      ctx.beginPath();
      ctx.moveTo(116, 88);
      ctx.lineTo(124, 88);
      ctx.stroke();
      ctx.fillStyle = '#5a3d00';
      ctx.fillRect(86, 80, 32, 20);
      ctx.strokeRect(86, 80, 32, 20);
      ctx.fillStyle = '#ffb700';
      ctx.shadowColor = '#ffb700';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(78, 112);
      ctx.lineTo(122, 140);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(162, 112);
      ctx.lineTo(118, 140);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (role === 'exculpatoryWitness') {
      ctx.fillStyle = '#090d14';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ctx.fillRect(88, 84, 28, 12);
      ctx.strokeRect(88, 84, 28, 12);
      ctx.fillRect(124, 84, 28, 12);
      ctx.strokeRect(124, 84, 28, 12);
      ctx.beginPath();
      ctx.moveTo(116, 88);
      ctx.lineTo(124, 88);
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(86, 76, 32, 20);
      ctx.strokeRect(86, 76, 32, 20);
      ctx.fillStyle = '#3b82f6';
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(102, 100, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(138, 100, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(106, 112);
      ctx.lineTo(118, 124);
      ctx.lineTo(130, 112);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#3b82f6';
      ctx.globalAlpha = 0.3;
      ctx.fillRect(78, 132, 12, 2);
      ctx.fillRect(168, 132, 12, 2);
      ctx.globalAlpha = 1;
    } else if (role === 'defendant') {
      ctx.fillStyle = '#090d14';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.fillRect(88, 84, 28, 12);
      ctx.strokeRect(88, 84, 28, 12);
      ctx.fillRect(124, 84, 28, 12);
      ctx.strokeRect(124, 84, 28, 12);
      ctx.beginPath();
      ctx.moveTo(116, 88);
      ctx.lineTo(124, 88);
      ctx.stroke();
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(84, 80, 32, 24);
      ctx.strokeRect(84, 80, 32, 24);
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(100, 102, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(140, 102, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(100, 122);
      ctx.lineTo(120, 134);
      ctx.lineTo(140, 122);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f43f5e';
      ctx.globalAlpha = 0.3;
      ctx.fillRect(78, 138, 12, 2);
      ctx.fillRect(168, 138, 12, 2);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = '#2b1912';
    ctx.lineWidth = 2;
    if (mouthOpen) {
      ctx.beginPath();
      ctx.ellipse(120, 132, 14, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0a0a0a';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(106, 130);
      ctx.lineTo(134, 128);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0, 243, 255, 0.04)';
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }
  }, []);

  const renderEpilogueScene = useCallback((canvas: HTMLCanvasElement | null, outcome: string) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = (canvas.width = 700);
    const h = (canvas.height = 220);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (outcome === 'win') {
      sky.addColorStop(0, '#041824');
      sky.addColorStop(1, '#0b3847');
    } else {
      sky.addColorStop(0, '#24040a');
      sky.addColorStop(1, '#090305');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#05080d';
    const buildings = [[95, 45, 80, 175], [190, 90, 55, 130], [555, 80, 70, 140], [635, 60, 50, 160]];
    buildings.forEach(([x, y, bw, bh]) => {
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = outcome === 'win' ? 'rgba(0, 243, 255, 0.35)' : 'rgba(255, 157, 0, 0.25)';
      for (let wy = y + 10; wy < h - 15; wy += 14) {
        if (Math.random() > 0.35) ctx.fillRect(x + 8, wy, bw - 16, 3);
      }
      ctx.fillStyle = '#05080d';
    });
    ctx.fillStyle = '#080c14';
    ctx.beginPath();
    ctx.moveTo(250, h);
    ctx.lineTo(350, 35);
    ctx.lineTo(450, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = outcome === 'win' ? 'rgba(0, 243, 255, 0.12)' : 'rgba(255, 30, 66, 0.16)';
    ctx.beginPath();
    ctx.moveTo(350, 35);
    ctx.lineTo(140, 0);
    ctx.lineTo(240, 0);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 20px "Share Tech Mono", monospace';
    ctx.fillStyle = outcome === 'win' ? '#00f3ff' : '#ff1e42';
    ctx.textAlign = 'center';
    const label = outcome === 'win' ? 'SEKTOR AUGSBURG-2049 // IMPERIUM GESICHERT' : 'SYSTEM-EXEKUTION // CYBER-PRANGER SEKTOR 9';
    ctx.fillText(label, w * 0.5, h - 18);
  }, []);

  const updateUI = useCallback(() => {
    if (creditsRef.current) creditsRef.current.textContent = state.credits.toLocaleString('de-DE');
    if (repRef.current) repRef.current.textContent = `${state.reputation}% (${RANKS[state.rankIndex]})`;
    if (favorBarRef.current && favorTextRef.current) {
      favorBarRef.current.style.width = `${state.favor}%`;
      if (state.favor < 40) {
        favorBarRef.current.style.backgroundColor = 'var(--neon-red)';
        favorTextRef.current.textContent = `FEINDSELIG (${state.favor}%)`;
      } else if (state.favor < 65) {
        favorBarRef.current.style.backgroundColor = 'var(--neon-amber)';
        favorTextRef.current.textContent = `UNENTSCHLOSSEN (${state.favor}%)`;
      } else {
        favorBarRef.current.style.backgroundColor = 'var(--neon-cyan)';
        favorTextRef.current.textContent = `WOHLWOLLEND (${state.favor}%)`;
      }
    }
  }, [state]);

  const setVoightKampff = useCallback((stress: string) => {
    playSound('scan');
    if (pupilRef.current) {
      if (stress === 'high') {
        pupilRef.current.style.width = '30px';
        pupilRef.current.style.height = '30px';
        if (pulseRef.current) pulseRef.current.textContent = '146 BPM';
        if (vkStatusRef.current) {
          vkStatusRef.current.textContent = 'STRESS / TÄUSCHUNG';
          vkStatusRef.current.style.color = 'var(--neon-red)';
        }
      } else {
        pupilRef.current.style.width = '14px';
        pupilRef.current.style.height = '14px';
        if (pulseRef.current) pulseRef.current.textContent = '78 BPM';
        if (vkStatusRef.current) {
          vkStatusRef.current.textContent = 'BIOMETRIE STABIL';
          vkStatusRef.current.style.color = 'var(--neon-cyan)';
        }
      }
    }
  }, [playSound]);

  const startNewCase = useCallback((mode: 'defense' | 'counterclaim' = 'defense') => {
    setState((prev) => {
      const c = CASES[Math.floor(Math.random() * CASES.length)];
      return {
        ...prev,
        mode,
        phase: 'prep' as const,
        evidenceTampered: false,
        playerPlea: '',
        playerBribeTotal: 0,
        rivalBribeTotal: 0,
        currentCase: c,
        favor: mode === 'defense' ? Math.max(30, 55 - c.baseSeverity) : 50,
      };
    });
  }, []);

  const renderPhase = useCallback(() => {
    if (!state.currentCase) return;
    const c = state.currentCase;
    if (state.phase === 'prep') {
      setCurrentSpeaker(null);
      setUI({
        dialogue: `<span class="gts-speaker-tag">[VORBEREITUNG // ARCHIV-TERMINAL]:</span><br> Fallakte: <strong>${c.title}</strong> (${state.mode === 'defense' ? 'Verteidigung' : 'Gegenklage'}).<br> Vor Beginn der Sitzung kannst du Netrunner anheuern, um die Beweis-Chips zu manipulieren, oder direkt den Saal betreten.`,
        controls: [
          { label: 'Netrunner-Hack (-2.500 ¥)', disabled: state.credits < 2500 || state.evidenceTampered, onClick: tamperEvidence },
          { label: 'Richter vorab schmieren (-3.000 ¥)', disabled: state.credits < 3000, variant: 'bribe', onClick: () => bribeJudge(3000) },
          { label: 'Verhandlung eröffnen »', onClick: nextPhase },
        ],
      });
    } else if (state.phase === 'indictment') {
      const text = state.mode === 'defense'
        ? `–žDas Tribunal eröffnet die Sitzung gegen das Haus Fugger wegen <strong>${c.title}</strong>: ${c.charge}“ <br><br><em>${c.plaintiffName} schiebt dem Magistrat unauffällig 2.000 ¥ zu!</em>`
        : `–žDas Haus Fugger erhebt Gegenklage gegen <strong>${c.rival}</strong>: ${c.counterCharge}“`;
      if (state.mode === 'defense') {
        setState((prev) => ({ ...prev, rivalBribeTotal: prev.rivalBribeTotal + 2000, favor: Math.max(5, prev.favor - 8) }));
      }
      updateUI();
      setCurrentSpeaker('plaintiff');
      setUI({
        dialogue: `<span class="gts-speaker-tag">[PHASE 1 // ANKLAGEVERLESUNG]:</span><br>${text}`,
        controls: [
          { label: 'Überbieten (-3.000 ¥)', disabled: state.credits < 3000, variant: 'bribe', onClick: () => bribeJudge(3000) },
          { label: 'Kredithai (+5.000 ¥ / 40% Zins)', onClick: loanShark },
          { label: 'Zeugen anhören »', onClick: nextPhase },
        ],
      });
    } else if (state.phase === 'witnesses') {
      const witnessMsg = state.evidenceTampered
        ? `<span style="color:var(--neon-cyan)">[MANIPULIERTER BEWEIS]:</span> Die Daten-Logs des Belastungszeugen stürzen mit einem Speicherfehler ab! ${c.witnessDefend}`
        : `${c.witnessAccuse}<br><br><span class="gts-speaker-tag">[ENTLASTUNGSZEUGE]:</span> ${c.witnessDefend}`;
      if (state.evidenceTampered) {
        setState((prev) => ({ ...prev, favor: Math.min(100, prev.favor + 15) }));
      }
      updateUI();
      setCurrentSpeaker(state.evidenceTampered ? 'witness' : 'exculpatoryWitness');
      setUI({
        dialogue: `<span class="gts-speaker-tag">[PHASE 2 // ZEUGENANHÖRUNG]:</span><br>${witnessMsg}`,
        controls: [
          { label: 'Schmiergeld nachlegen (-3.500 ¥)', disabled: state.credits < 3500, variant: 'bribe', onClick: () => bribeJudge(3500) },
          { label: 'Zeugen diskreditieren', onClick: discreditWitness },
          { label: 'Stellungnahme »', onClick: nextPhase },
        ],
      });
    } else if (state.phase === 'defendant') {
      setCurrentSpeaker('defendant');
      setUI({
        dialogue: `<span class="gts-speaker-tag">[PHASE 3 // ANHÖRUNG DES ANGEKLAGTEN]:</span><br> Der Voight-Kampff-Scanner richtet sich direkt auf deine Iris. Du sammelst deine Gedanken und legst dein Plädoyer vor dem Tribunal ab.`,
        controls: [
          { label: 'Ehrliches Plädoyer (stabil, +Favor)', onClick: () => finalPlea('honest') },
          { label: 'Empörtes Plädoyer (Risiko: ±)', onClick: () => finalPlea('emotional') },
          { label: 'Kühles Daten-Plädoyer (+Favor)', onClick: () => finalPlea('analytical') },
        ],
      });
    } else if (state.phase === 'plea') {
      setCurrentSpeaker('defendant');
      setUI({
        dialogue: `<span class="gts-speaker-tag">[PHASE 4 // DEIN PLÄDOYER]:</span><br> ${state.playerPlea}`,
        controls: [
          { label: 'Urteil entgegennehmen »', onClick: nextPhase },
        ],
      });
    } else if (state.phase === 'judgment') {
      setCurrentSpeaker('judge');
      const hasWon = state.favor >= 60;
      const ruling = hasWon
        ? (state.mode === 'defense'
          ? `„Das Tribunal spricht das Haus Fugger frei. ${c.rival} wird zu Schadensersatz verurteilt.“`
          : `„Schuldig im Sinne der Anklage. Das Vermögen von ${c.rival} wird gepfändet.“`)
        : `„Das Tribunal befindet das Haus Fugger für schuldig: ${c.penalty}“`;
      setUI({
        dialogue: `<span class="gts-speaker-tag">[PHASE 5 // URTEILSSPRUCH // RICHTER V. KRON]:</span><br> ${ruling}`,
        controls: [
          { label: 'Endergebnis ansehen »', onClick: nextPhase },
        ],
      });
    } else if (state.phase === 'verdict') {
      resolveVerdict();
    }
  }, [state, updateUI]);

  const renderPhaseRef = useRef(renderPhase);
  renderPhaseRef.current = renderPhase;

  const nextPhase = useCallback(() => {
    const order: string[] = ['prep', 'indictment', 'witnesses', 'defendant', 'plea', 'judgment', 'verdict'];
    const idx = order.indexOf(state.phase);
    if (idx < order.length - 1) {
      setState((prev) => ({ ...prev, phase: order[idx + 1] as any }));
    }
  }, [state.phase]);

  const tamperEvidence = useCallback(() => {
    if (state.credits < 2500 || state.evidenceTampered) return;
    setState((prev) => ({ ...prev, credits: prev.credits - 2500, evidenceTampered: true }));
    playSound('bribe');
    updateUI();
    renderPhase();
  }, [state.credits, state.evidenceTampered, playSound, updateUI, renderPhase]);

  const bribeJudge = useCallback((amount: number) => {
    if (state.credits < amount) return;
    setState((prev) => ({
      ...prev,
      credits: prev.credits - amount,
      playerBribeTotal: prev.playerBribeTotal + amount,
      favor: Math.min(100, prev.favor + 18),
    }));
    playSound('bribe');
    setVoightKampff('low');
    setUI((prev) => ({
      ...prev,
      dialogue: prev.dialogue + `<br><br><span style="color:var(--neon-amber)">[TRANSFER BESTÄTIGT]:</span> ${amount.toLocaleString('de-DE')} ¥ wurden auf ein anonymes Off-World-Konto des Magistrats gebucht. Sein Implantat leuchtet zustimmend.`,
    }));
    updateUI();
  }, [state.credits, playSound, setVoightKampff, updateUI]);

  const loanShark = useCallback(() => {
    setState((prev) => ({ ...prev, credits: prev.credits + 5000, debt: prev.debt + 7000 }));
    playSound('bribe');
    setUI((prev) => ({
      ...prev,
      dialogue: prev.dialogue + `<br><br><span style="color:var(--neon-red)">[KREDITHAI]:</span> +5.000 ¥ erhalten. Rückzahlung nach dem Prozess: 7.000 ¥.`,
    }));
    updateUI();
  }, [playSound, updateUI]);

  const discreditWitness = useCallback(() => {
    const success = Math.random() + (state.reputation / 200) > 0.55;
    if (success) {
      setState((prev) => ({ ...prev, favor: Math.min(100, prev.favor + 15) }));
      setVoightKampff('low');
      setUI((prev) => ({
        ...prev,
        dialogue: prev.dialogue + `<br><br><span style="color:var(--neon-cyan)">[ERFOLG]:</span> Du entlarvst den Zeugen als vorbestraften Replikanten-Schmuggler!`,
      }));
    } else {
      setState((prev) => ({ ...prev, favor: Math.max(0, prev.favor - 12) }));
      setVoightKampff('high');
      setUI((prev) => ({
        ...prev,
        dialogue: prev.dialogue + `<br><br><span style="color:var(--neon-red)">[FEHLSCHLAG]:</span> Der Magistrat rügt deinen Ausbruch als Missachtung des Tribunals!`,
      }));
    }
    updateUI();
  }, [state.reputation, setVoightKampff, updateUI]);

  /** Plädoyer-Texte je nach gewählter Strategie für die Urteils-Anzeige. */
  const finalPlea = useCallback((type: string) => {
    const pleaTexts: Record<string, string> = {
      honest: '„Meine Damen und Herren des Tribunals, wir haben nichts zu verbergen. Jede Transaktion des Hauses Fugger ist lückenlos dokumentiert. Ich überlasse die Wahrheit den Daten und dem Gesetz.“',
      analytical: '„Beleg 7-C zeigt einen Zeitstempel, der die Anklage widerlegt. Die Signatur der angeblichen Fugger-Drohne stammt aus dem Schwarzmarkt von Chinatown. Zahlen lügen nicht.“',
      emotional: '„Ich habe mein Leben für diesen Sektor geopfert! Wirft man mir das vor, dann verurteilt ihr jeden, der in den Slums Zukunft aufbaut, während die echten Profiteure im Orbital sitzen!“',
    };
    const pleaLabel = type === 'honest' ? 'Ehrliches Plädoyer' : type === 'analytical' ? 'Kühles Daten-Plädoyer' : 'Empörtes Plädoyer';
    setState((prev) => ({ ...prev, playerPlea: `<strong>Dein Plädoyer (${pleaLabel}):</strong><br>${pleaTexts[type] ?? pleaTexts.honest}` }));
    if (type === 'honest') {
      setState((prev) => ({ ...prev, favor: Math.min(100, prev.favor + 18) }));
      setVoightKampff('low');
    } else if (type === 'analytical') {
      setState((prev) => ({ ...prev, favor: Math.min(100, prev.favor + 12) }));
      setVoightKampff('low');
    } else {
      if (Math.random() > 0.45) {
        setState((prev) => ({ ...prev, favor: Math.min(100, prev.favor + 32) }));
        setVoightKampff('low');
      } else {
        setState((prev) => ({ ...prev, favor: Math.max(0, prev.favor - 15) }));
        setVoightKampff('high');
      }
    }
    setState((prev) => ({ ...prev, phase: 'plea' as any }));
    setCurrentSpeaker(null);
  }, [setVoightKampff]);

  const resolveVerdict = useCallback(() => {
    const won = state.favor >= 60;
    if (state.debt > 0) {
      setState((prev) => ({ ...prev, credits: prev.credits - state.debt, debt: 0 }));
    }
    if (won) {
      playSound('win');
      setState((prev) => {
        const next = { ...prev, wins: prev.wins + 1, reputation: Math.min(100, prev.reputation + 10) };
        if (next.wins % 2 === 0 && next.rankIndex < RANKS.length - 1) {
          next.rankIndex++;
        }
        const reward = next.mode === 'counterclaim' ? 12000 : 4500;
        next.credits += reward;
        return next;
      });
      setCurrentSpeaker('judge');
      setUI({
        dialogue: `<div class="gts-epilogue-scene"><canvas id="epilogue-canvas"></canvas></div> <span class="gts-speaker-tag" style="color:var(--neon-cyan)">[URTEIL: TRIUMPH DES HAUSES FUGGER]:</span><br> ${state.playerPlea}<br><br> ${state.mode === 'defense' ? `Freispruch! Das Syndikat ${state.currentCase?.rival} muss dir Schadensersatz zahlen.` : `Schuldig gesprochen! Du pfändest das Vermögen von ${state.currentCase?.rival}.`}`,
        controls: [
          { label: 'Nächster Prozess (Verteidigung)', onClick: () => startNewCase('defense') },
          { label: 'Gegenklage erheben', variant: 'bribe', onClick: () => startNewCase('counterclaim') },
        ],
      });
      renderEpilogueScene(epilogueCanvasRef.current, 'win');
    } else {
      playSound('lose');
      setState((prev) => ({
        ...prev,
        reputation: Math.max(0, prev.reputation - 15),
        credits: Math.max(1000, prev.credits - (state.currentCase?.fine ?? 5000)),
      }));
      setCurrentSpeaker('judge');
      setUI({
        dialogue: `<div class="gts-epilogue-scene"><canvas id="epilogue-canvas"></canvas></div> <span class="gts-speaker-tag" style="color:var(--neon-red)">[URTEIL: SCHULDIG - STRAFMASS]:</span><br> ${state.playerPlea}<br><br> Das Tribunal verurteilt dich zu ${state.currentCase?.penalty ?? '48 Stunden am Hologramm-Pranger und 5.000 ¥ Strafe'}.`,
        controls: [
          { label: 'Nächster Prozess (Verteidigung)', onClick: () => startNewCase('defense') },
          { label: 'Gegenklage erheben', variant: 'bribe', onClick: () => startNewCase('counterclaim') },
        ],
      });
      renderEpilogueScene(epilogueCanvasRef.current, 'lose');
    }
    updateUI();
  }, [state, playSound, updateUI, renderEpilogueScene, startNewCase]);

  useEffect(() => {
    initAudio();
    startAmbientDrone();
    const rainCanvas = rainCanvasRef.current;
    if (rainCanvas) {
      const ctx = rainCanvas.getContext('2d');
      if (ctx) {
        const w = (rainCanvas.width = rainCanvas.offsetWidth || 900);
        const h = (rainCanvas.height = rainCanvas.offsetHeight || 560);
        const drops: { x: number; y: number; len: number; spd: number }[] = [];
        for (let i = 0; i < 160; i++) {
          drops.push({ x: Math.random() * w, y: Math.random() * h, len: 8 + Math.random() * 14, spd: 4 + Math.random() * 10 });
        }
        const drawRain = () => {
          ctx.fillStyle = 'rgba(0, 243, 255, 0.06)';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(0, 243, 255, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          drops.forEach((d) => {
            d.y += d.spd;
            if (d.y > h) { d.y = 0; d.x = Math.random() * w; }
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + 1.5, d.y + d.len);
          });
          ctx.stroke();
          rafRef.current = window.requestAnimationFrame(drawRain);
        };
        drawRain();
      }
    }
    drawNoirPortrait('judge-portrait', 'judge', mouthOpen);
    drawNoirPortrait('plaintiff-portrait', 'plaintiff', mouthOpen);
    if (currentSpeaker === 'witness') {
      drawNoirPortrait('witness-portrait', 'witness', mouthOpen);
    }
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 't') tamperEvidence();
      if (e.key.toLowerCase() === 'b') bribeJudge(3000);
    });
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', () => {});
    };
  }, [initAudio, startAmbientDrone, tamperEvidence, bribeJudge, drawNoirPortrait]);

  useEffect(() => {
    const hasDialogue = ui.dialogue.length > 0;
    let frame = 0;
    const loop = () => {
      if (hasDialogue && currentSpeaker) {
        frame++;
        if (frame % 6 === 0) {
          setMouthOpen((prev) => !prev);
        }
        drawNoirPortrait('judge-portrait', 'judge', currentSpeaker === 'judge' && mouthOpen);
        drawNoirPortrait('plaintiff-portrait', 'plaintiff', currentSpeaker === 'plaintiff' && mouthOpen);
        if (currentSpeaker === 'witness') {
          drawNoirPortrait('witness-portrait', 'witness', mouthOpen);
        }
        if (currentSpeaker === 'exculpatoryWitness') {
          drawNoirPortrait('exculpatory-witness-portrait', 'exculpatoryWitness', mouthOpen);
        }
        if (currentSpeaker === 'defendant') {
          drawNoirPortrait('defendant-portrait', 'defendant', mouthOpen);
        }
      }
      rafRef.current = window.requestAnimationFrame(loop);
    };
    rafRef.current = window.requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [ui.dialogue, mouthOpen, drawNoirPortrait]);

  useEffect(() => {
    renderPhaseRef.current();
  }, [state.phase, state.currentCase]);

  useEffect(() => {
    startNewCase('defense');
  }, [startNewCase]);

  useEffect(() => {
    window.__gtsTamper = tamperEvidence;
    window.__gtsBribe = bribeJudge;
    window.__gtsLoanShark = loanShark;
    window.__gtsDiscreditWitness = discreditWitness;
    window.__gtsFinalPlea = finalPlea;
    window.__gtsNextPhase = nextPhase;
    window.__gtsStartNewCase = startNewCase;
    return () => {
      window.__gtsTamper = undefined;
      window.__gtsBribe = undefined;
      window.__gtsLoanShark = undefined;
      window.__gtsDiscreditWitness = undefined;
      window.__gtsFinalPlea = undefined;
      window.__gtsNextPhase = undefined;
      window.__gtsStartNewCase = undefined;
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
    };
  }, [tamperEvidence, bribeJudge, loanShark, discreditWitness, finalPlea, nextPhase, startNewCase]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2" ref={containerRef}>
      <canvas className="absolute inset-0 w-full h-full opacity-45 pointer-events-none z-0" ref={rainCanvasRef} />
      <div className="relative z-10 w-full max-w-6xl bg-[#070d19] border border-cyan-500/40 rounded-2xl p-2 shadow-2xl flex flex-col gap-2 max-h-[96vh] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2">
          <div>
            <h2 className="text-cyan-400 font-bold tracking-wider text-sm uppercase">
              GEGENKLAGE 1 // SCHULDNER (1000 PKT · PFÄNDUNG 0 CR)
            </h2>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="px-3 py-1 rounded bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold">0. Spionage</span>
              <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400">1. Anklage</span>
              <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400">2. Belastungszeuge</span>
              <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400">3. Entlastungszeuge</span>
              <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400">4. Angeklagter</span>
              <span className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400">5. Urteil</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <div className="text-xs font-bold text-cyan-400">CREDITS <span ref={creditsRef}>{state.credits}</span> ¥</div>
            <div className="text-xs font-bold text-slate-400">REPUTATION <span ref={repRef}>{state.reputation}%</span></div>
            <div className="text-xs font-bold text-slate-400">SCHULDEN <span className="text-red-400">{state.debt}</span> ¥</div>
            <button onClick={onClose} className="mt-2 text-xs font-bold text-slate-400 underline decoration-cyan-500/40 hover:text-cyan-300">SCHLIESSEN</button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
          <div className="lg:col-span-3 relative h-56 bg-slate-900/90 border border-cyan-500/40 rounded-xl overflow-hidden flex flex-col justify-end">
            <canvas id="judge-portrait" className="absolute inset-0 w-full h-full object-cover" />
            <div className="p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10">
              <span className="text-[10px] text-cyan-400 uppercase block">HOHES TRIBUNAL</span>
              <span className="text-sm font-bold text-white">Oberrichter V. Kron</span>
            </div>
          </div>

          <div className="lg:col-span-3 relative h-56 bg-slate-900/90 border border-emerald-500/40 rounded-xl overflow-hidden flex flex-col justify-end">
            <canvas id="plaintiff-portrait" className="absolute inset-0 w-full h-full object-cover" />
            <div className="p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10">
              <span className="text-[10px] text-emerald-400 uppercase block">ANKLÄGER · FUGGER</span>
              <span className="text-sm font-bold text-white">Syndikat Welser</span>
            </div>
          </div>

          {currentSpeaker === 'witness' || currentSpeaker === 'exculpatoryWitness' || currentSpeaker === 'defendant' ? (
            <>
              {currentSpeaker === 'witness' && (
                <div className="lg:col-span-3 relative h-56 bg-slate-900/90 border border-amber-500/40 rounded-xl overflow-hidden flex flex-col justify-end">
                  <canvas id="witness-portrait" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10">
                    <span className="text-[10px] text-amber-400 uppercase block">BELASTUNGSZEUGE</span>
                    <span className="text-sm font-bold text-white">Zeugen-Aussage</span>
                  </div>
                </div>
              )}
              {currentSpeaker === 'exculpatoryWitness' && (
                <div className="lg:col-span-3 relative h-56 bg-slate-900/90 border border-blue-500/40 rounded-xl overflow-hidden flex flex-col justify-end">
                  <canvas id="exculpatory-witness-portrait" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10">
                    <span className="text-[10px] text-blue-400 uppercase block">ENTLASTUNGSZEUGE</span>
                    <span className="text-sm font-bold text-white">Entlastungs-Aussage</span>
                  </div>
                </div>
              )}
              {currentSpeaker === 'defendant' && (
                <div className="lg:col-span-3 relative h-56 bg-slate-900/90 border border-red-500/40 rounded-xl overflow-hidden flex flex-col justify-end">
                  <canvas id="defendant-portrait" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10">
                    <span className="text-[10px] text-red-400 uppercase block">ANGEKLAGTER</span>
                    <span className="text-sm font-bold text-white">Stellungnahme</span>
                  </div>
                </div>
              )}
            </>
          ) : null}

          <div className={`lg:col-span-${currentSpeaker === 'witness' || currentSpeaker === 'exculpatoryWitness' || currentSpeaker === 'defendant' ? 3 : 6} bg-slate-900/60 border border-slate-800 rounded-xl p-2 flex flex-col justify-between`}>
            <div className="flex flex-col gap-2">
              <div>
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-1">BESTECHUNGS-INVENTAR</h3>
                <div className="grid grid-cols-3 gap-1 mb-2">
                  <div className="py-1 px-2 rounded border border-cyan-500/50 bg-slate-950 text-center text-xs font-mono font-bold text-white">CR×2</div>
                  <div className="py-1 px-2 rounded border border-emerald-500/50 bg-slate-950 text-center text-xs font-mono font-bold text-white">BIO×2</div>
                  <div className="py-1 px-2 rounded border border-amber-500/50 bg-slate-950 text-center text-xs font-mono font-bold text-white">OW×1</div>
                </div>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 text-xs">
                <div className="text-slate-300 font-bold">URTEILS-TENDENZ</div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div ref={favorBarRef} className="h-full bg-cyan-500 w-[35%] rounded-full"></div>
                </div>
                <span ref={favorTextRef} className="text-cyan-400 text-xs font-mono">35%</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 text-xs mt-1">
                <div className="text-slate-300 font-bold">VOIGHT-KAMPFF SCANNER</div>
                <div className="flex items-center gap-2 mt-1">
                  <span ref={pupilRef} className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span ref={vkStatusRef} className="text-slate-400 text-xs">BIOMETRIE STABIL</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Herzfrequenz:</span>
                  <span ref={pulseRef}>78 BPM</span>
                </div>
              </div>
            </div>
            <div className="mt-2 flex flex-col gap-1">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-slate-300 mb-1">
                  <span>RIVALEN-SCHULD: 40 %</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full w-[40%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-1 text-xs flex flex-col gap-0.5">
          <div className="gts-dialogue-box" dangerouslySetInnerHTML={{ __html: ui.dialogue }} />
          <div className="border-t border-slate-800 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex gap-2">
                <button className={`gts-mode-btn ${state.mode === 'defense' ? 'gts-active' : ''}`} onClick={() => startNewCase('defense')}>Verteidigung</button>
                <button className={`gts-mode-btn ${state.mode === 'counterclaim' ? 'gts-active' : ''}`} onClick={() => startNewCase('counterclaim')}>Gegenklage</button>
              </div>
              <span className="text-xs font-bold text-slate-400">
                Fall #{Math.floor(Math.random() * 9999) + 1000} |
                {state.currentCase ? state.currentCase.title : 'Kein Fall geladen'}
              </span>
              <span className="text-xs font-bold text-slate-400">
                {RANKS[state.rankIndex]} | Wins: {state.wins}
              </span>
            </div>
            <div className="gts-controls">
              {ui.controls.map((btn, i) => (
                <button
                  key={i}
                  className={`gts-button ${btn.variant === 'bribe' ? 'gts-btn-bribe' : ''} ${btn.disabled ? 'disabled' : ''}`}
                  onClick={btn.onClick}
                  disabled={btn.disabled}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-slate-950 border border-amber-500/60 rounded-xl p-2 text-xs">
            <div className="text-xs font-bold text-amber-400 uppercase mb-1">NETRUNNER-TERMINAL // KONZERN-SPIONAGE VOR VERHANDLUNG</div>
            <p className="text-slate-200">–žSammle Beweise gegen Syndikat Welser (Kronzeuge anwerben: 1500 CR), um ihr Depot zu pfänden!“</p>
          </div>
        </div>
      </div>
      {state.phase === 'verdict' && (
        <div
          className="gts-epilogue-overlay z-50 bg-[#070d19]/95 flex items-center justify-center pointer-events-auto"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onClick={() => {
            setState((prev) => ({
              ...prev,
              credits: Math.max(0, prev.credits - 1000),
              phase: 'prep' as const,
            }));
            playSound('bribe');
          }}
        >
          <div className="flex flex-col items-center gap-4 px-4">
            <canvas id="epilogue-canvas" ref={epilogueCanvasRef} className="w-[700px] max-w-full h-[220px] border border-cyan-500/40 rounded-xl" />
            <div className="max-w-2xl text-center space-y-2">
              <span
                className="text-xs font-bold tracking-widest uppercase"
                style={{ color: state.favor >= 60 ? 'var(--neon-cyan)' : 'var(--neon-red)' }}
              >
                [URTEILSVERKÜNDUNG // RICHTER V. KRON]
              </span>
              <p className="text-sm text-slate-200">
                {state.favor >= 60
                  ? (state.mode === 'defense'
                    ? `„Das Tribunal spricht das Haus Fugger frei. ${state.currentCase?.rival} wird zu Schadensersatz verurteilt.“`
                    : `„Schuldig im Sinne der Anklage. Das Vermögen von ${state.currentCase?.rival} wird gepfändet.“`)
                  : `„Das Tribunal befindet das Haus Fugger für schuldig: ${state.currentCase?.penalty ?? '48 Stunden am Hologramm-Pranger und 5.000 ¥ Strafe'}“`}
              </p>
              <p className="text-xs text-slate-400 italic mt-2"
                dangerouslySetInnerHTML={{
                  __html: state.playerPlea
                    ? `DEIN PLÄDOYER:<br>${state.playerPlea.replace(/^<strong>.*?<\/strong><br>/, '')}`
                    : 'Kein Plädoyer abgelegt.',
                }}
              />
              <p className="text-xs text-slate-400">… Klicken, um fortzufahren</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
