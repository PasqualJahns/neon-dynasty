import React, { useState, useEffect } from 'react';
import {
  GOODS,
  COLONIES,
  INITIAL_STATE,
  DEPOT_COST,
  DEPOT_UPGRADE_COST,
  DEPOT_BASE_CAPACITY,
  DEPOT_CAPACITY_PER_LEVEL,
  PRODUCTION_GOODS,
} from './data/gameData';
import { sound } from './utils/soundEngine';
import { useGameStateManagement } from './hooks/useGameStateManagement';
import { useTutorialLogic } from './hooks/useTutorialLogic';
import { useMouseTracking } from './hooks/useMouseTracking';
import DockMenu from './components/DockMenu';
import TownHallMenu from './components/TownHallMenu';
import ExchangeMenu from './components/ExchangeMenu';
import DepotMenu from './components/DepotMenu';
import BankMenu from './components/BankMenu';
import PoliticsMenu from './components/PoliticsMenu';
import DynastyMenu from './components/DynastyMenu';
import ProductionMenu from './components/ProductionMenu';
import ColonyInfoMenu from './components/ColonyInfoMenu';
import {
  Save,
  Music,
  VolumeX,
  Volume2,
  RotateCcw,
  DollarSign,
  Rocket,
  Landmark,
  Package,
  Banknote,
  Award,
  Users,
} from 'lucide-react';
import type { GameState, Colony, Good } from './types/game';

const STORAGE_KEY = 'neon_dynasty_save_v1';

function loadSavedGame(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_STATE,
      ...parsed,
      market: parsed.market || {},
      tutorial: parsed.tutorial || { step: 0, completed: false, skipped: false },
    };
  } catch {
    return INITIAL_STATE;
  }
}

interface BuildingButton {
  id: string;
  name: string;
  position: string;
  x: number;
  y: number;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(loadSavedGame);
  const [selectedColonyId, setSelectedColonyId] = useState<string | null>(null);
  const [activeBuilding, setActiveBuilding] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState('Aktiv');
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);

  const gsm: any = useGameStateManagement;
  const { getPrice } = gsm(gameState, setGameState);
  const tutorialHook: any = useTutorialLogic;
  const { yearEndEffect } = tutorialHook(gameState, setGameState);
  const { mousePos } = useMouseTracking();

  const colonyImageMap: Record<string, string> = {
    earth: 'earth_la_building.jpg',
    luna: 'luna_building.jpg',
    mars: 'mars_building.jpg',
    kronos: 'Kronos-7_building.jpg',
    nexus: 'Nexus_Prime_building.jpg',
    vulcanis: 'Vulcanis_building.jpg',
    elysium: 'Elysium-4_building.jpg',
    orion: 'Orion_Rift_building.jpg',
  };

  const BUILDINGS: BuildingButton[] = [
    {
      id: 'exchange',
      name: 'Handelsbörse',
      position: 'rechts unten',
      x: 82,
      y: 68,
      icon: DollarSign,
      desc: 'Waren kaufen und verkaufen, Marktdruck einsehen',
    },
    {
      id: 'dock',
      name: 'Raumdock',
      position: 'oben links',
      x: 25,
      y: 32,
      icon: Rocket,
      desc: 'Zu anderen Kolonien reisen, Treibstoff kaufen',
    },
    {
      id: 'townhall',
      name: 'Rathaus',
      position: 'oben Mitte',
      x: 62,
      y: 28,
      icon: Landmark,
      desc: 'Fabriken bauen, Frachtraum erweitern',
    },
    {
      id: 'depot',
      name: 'Lagerhaus',
      position: 'unten Mitte',
      x: 48,
      y: 72,
      icon: Package,
      desc: 'Waren ein- und auslagern, Depot ausbauen',
    },
    {
      id: 'bank',
      name: 'Kredit-Bank',
      position: 'rechts oben',
      x: 88,
      y: 35,
      icon: Banknote,
      desc: 'Kredite aufnehmen, Schulden tilgen',
    },
    {
      id: 'politics',
      name: 'Konzerndirektion',
      position: 'Mitte',
      x: 52,
      y: 36,
      icon: Award,
      desc: 'Konzern-Ämter kaufen, Aufstieg',
    },
    {
      id: 'dynasty',
      name: 'Klon-Labor',
      position: 'unten Mitte',
      x: 38,
      y: 68,
      icon: Users,
      desc: 'Klon züchten, Rivalen beobachten',
    },
  ];

  const isInColony = selectedColonyId !== null;

  const currentColony: Colony =
    COLONIES.find((c) => c.id === (selectedColonyId || gameState.locationId)) || COLONIES[0];

  const handleSelectColony = (id: string) => {
    console.log(
      `[APP] KOLONIE-KLICK: Öffne Kolonie "${id}" -> setSelectedColonyId(${id}) + setActiveBuilding("production")`,
    );
    setSelectedColonyId(id);
    setActiveBuilding('production');
  };

  const handleOpenBuilding = (buildingId: string) => {
    console.log(
      `[app] GEBÄUDE-KLICK: Öffne Gebäude-Menü "${buildingId}" -> setActiveBuilding("${buildingId}")`,
    );
    setActiveBuilding(buildingId);
  };

  const handleTravel = (targetId: string) => {
    const target = COLONIES.find((c) => c.id === targetId);
    if (!target || !currentColony.connections.includes(targetId)) return;

    const fuelCost = target.risk === 'high' ? 800 : target.risk === 'medium' ? 500 : 300;
    if (gameState.credits < fuelCost) {
      sound.playError();
      return;
    }

    sound.playWarp();

    setGameState((prev: GameState) => {
      let nextCredits = prev.credits - fuelCost;
      let nextDebt = prev.debt > 0 ? prev.debt + Math.round(prev.debt * 0.05) : 0;
      let nextCargo = { ...prev.cargo };
      let currentUsed = Object.values(nextCargo).reduce((a: number, b: number) => a + b, 0);
      const newLogs = [...prev.logs];

      Object.entries(prev.factories).forEach(([colId, prodId]) => {
        const good = GOODS.find((g) => g.id === prodId);
        if (good?.recipe) {
          const canProduce = Object.entries(good.recipe).every(
            ([reqId, qty]) => (nextCargo[reqId] || 0) >= qty,
          );
          if (canProduce && currentUsed < prev.cargoCap) {
            Object.entries(good.recipe).forEach(([reqId, qty]) => {
              nextCargo[reqId] -= qty;
              currentUsed -= qty;
            });
            nextCargo[prodId] = (nextCargo[prodId] || 0) + 1;
            currentUsed += 1;
            newLogs.unshift(
              `[Monat ${prev.turn + 1}] Fabrik auf ${colId.toUpperCase()} produzierte 1x ${good.name}.`,
            );
          }
        }
      });

      const nextRivals = prev.rivals.map((r) => {
        const rCol = COLONIES.find((c) => c.id === r.location) || COLONIES[0];
        const nextLoc = rCol.connections[Math.floor(Math.random() * rCol.connections.length)];
        return { ...r, location: nextLoc, credits: r.credits + Math.floor(Math.random() * 2500) };
      });

      const nextMarket = { ...prev.market };
      Object.entries(nextMarket).forEach(([colId, goods]) => {
        nextMarket[colId] = Object.fromEntries(
          Object.entries(goods).map(([goodId, pressure]) => {
            const decay = pressure * 0.15;
            return [goodId, Math.abs(decay) < 0.01 ? 0 : pressure - decay];
          }),
        );
      });

      const riskChance =
        target.risk === 'high' ? 0.45 : target.risk === 'medium' ? 0.25 : 0.1;
      if (Math.random() < riskChance) {
        setTimeout(() => sound.playAlarm(), 450);
      } else {
        newLogs.unshift(
          `[Monat ${prev.turn + 1}] Ankunft auf ${target.name} (-${fuelCost} CR Treibstoff).`,
        );
      }

      const nextTurn = prev.turn + 1;
      const isYearEnd = nextTurn % 12 === 0;

      let next: GameState = {
        ...prev,
        credits: nextCredits,
        debt: nextDebt,
        locationId: targetId,
        turn: nextTurn,
        age: prev.age + 0.25,
        cargo: nextCargo,
        rivals: nextRivals,
        market: nextMarket,
        logs: newLogs.slice(0, 15),
      };

      if (isYearEnd) {
        next = yearEndEffect(next);
      }

      return next;
    });
  };

  const handleBuy = (good: Good, amount: number = 1) => {
    const price = getPrice(currentColony, good) * amount;
    if (gameState.credits < price) {
      sound.playError();
      return;
    }
    const usedCargo = Object.values(gameState.cargo).reduce((a: number, b: number) => a + b, 0);
    if (usedCargo + amount > gameState.cargoCap) {
      sound.playError();
      return;
    }
    sound.playTrade('buy');
    setGameState((prev: GameState) => {
      const marketPressure = prev.market[prev.locationId]?.[good.id] || 0;
      const newPressure = Math.min(1.0, marketPressure + amount * good.marketSensitivity);
      return {
        ...prev,
        credits: prev.credits - price,
        cargo: { ...prev.cargo, [good.id]: (prev.cargo[good.id] || 0) + amount },
        market: {
          ...prev.market,
          [prev.locationId]: {
            ...prev.market[prev.locationId],
            [good.id]: newPressure,
          },
        },
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${good.name} auf ${currentColony.name} gekauft. Marktdruck gestiegen.`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const handleSell = (good: Good, amount: number = 1) => {
    if ((gameState.cargo[good.id] || 0) < amount) {
      sound.playError();
      return;
    }
    sound.playTrade('sell');
    const bonus = gameState.officeIdx >= 2 ? 1.15 : 1;
    const revenue = Math.round(getPrice(currentColony, good) * amount * bonus);
    setGameState((prev: GameState) => {
      const marketPressure = prev.market[prev.locationId]?.[good.id] || 0;
      const newPressure = Math.max(-0.5, marketPressure - amount * good.marketSensitivity);
      return {
        ...prev,
        credits: prev.credits + revenue,
        cargo: { ...prev.cargo, [good.id]: prev.cargo[good.id] - amount },
        market: {
          ...prev.market,
          [prev.locationId]: {
            ...prev.market[prev.locationId],
            [good.id]: newPressure,
          },
        },
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${good.name} auf ${currentColony.name} verkauft. Marktdruck gesunken.`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const handleSellToColony = (goodId: string, amount: number, targetColonyId: string) => {
    const targetColony = COLONIES.find((c) => c.id === targetColonyId);
    if (!targetColony) return;
    if ((gameState.cargo[goodId] || 0) < amount) {
      sound.playError();
      return;
    }
    const good = PRODUCTION_GOODS.find((g) => g.id === goodId);
    if (!good) return;
    sound.playTrade('sell');

    const isDesired = (targetColony.desiredGoods || []).includes(good.icon || good.name);
    const isMain = (targetColony.mainProduction || []).includes(good.icon || good.name);
    let modifier = 1.0;
    if (isDesired) modifier = 1.5;
    else if (isMain) modifier = 0.7;

    const bonus = gameState.officeIdx >= 2 ? 1.15 : 1;
    const revenue = Math.round(good.basePrice * amount * modifier * bonus);

    setGameState((prev: GameState) => {
      const newCargo = { ...prev.cargo };
      newCargo[goodId] = (newCargo[goodId] || 0) - amount;
      return {
        ...prev,
        credits: prev.credits + revenue,
        cargo: newCargo,
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${good.name} per Fernverkauf nach ${targetColony.name} verkauft (+${Math.round(
            (modifier - 1) * 100,
          )}% Preisanpassung).`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const getDepotCapacity = (colonyId: string) => {
    const level = gameState.depotLevels[colonyId] || 0;
    if (level === 0) return 0;
    return DEPOT_BASE_CAPACITY + (level - 1) * DEPOT_CAPACITY_PER_LEVEL;
  };

  const getDepotUsed = (colonyId: string) => {
    const depot = gameState.depots[colonyId] || {};
    return Object.values(depot).reduce((a: number, b: number) => a + b, 0);
  };

  const storeGood = (goodId: string, amount: number = 1) => {
    const cap = getDepotCapacity(gameState.locationId);
    if (cap === 0) {
      sound.playError();
      return;
    }
    const used = getDepotUsed(gameState.locationId);
    if (used + amount > cap) {
      sound.playError();
      return;
    }
    if ((gameState.cargo[goodId] || 0) < amount) {
      sound.playError();
      return;
    }
    sound.playTrade('store');
    setGameState((prev: GameState) => {
      const depot = { ...(prev.depots[prev.locationId] || {}) };
      depot[goodId] = (depot[goodId] || 0) + amount;
      return {
        ...prev,
        cargo: { ...prev.cargo, [goodId]: prev.cargo[goodId] - amount },
        depots: { ...prev.depots, [prev.locationId]: depot },
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${
            GOODS.find((g) => g.id === goodId)?.name || goodId
          } ins Lagerhaus auf ${currentColony.name} eingelagert.`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const takeGood = (goodId: string, amount: number = 1) => {
    const depot = gameState.depots[gameState.locationId] || {};
    if ((depot[goodId] || 0) < amount) {
      sound.playError();
      return;
    }
    const usedCargo = Object.values(gameState.cargo).reduce((a: number, b: number) => a + b, 0);
    if (usedCargo + amount > gameState.cargoCap) {
      sound.playError();
      return;
    }
    sound.playTrade('take');
    setGameState((prev: GameState) => {
      const depot = { ...(prev.depots[prev.locationId] || {}) };
      depot[goodId] = depot[goodId] - amount;
      if (depot[goodId] <= 0) delete depot[goodId];
      return {
        ...prev,
        cargo: { ...prev.cargo, [goodId]: (prev.cargo[goodId] || 0) + amount },
        depots: { ...prev.depots, [prev.locationId]: depot },
        logs: [
          `[Monat ${prev.turn}] ${amount}x ${
            GOODS.find((g) => g.id === goodId)?.name || goodId
          } vom Lagerhaus auf ${currentColony.name} an Bord genommen.`,
          ...prev.logs.slice(0, 14),
        ],
      };
    });
  };

  const upgradeDepot = () => {
    const level = gameState.depotLevels[gameState.locationId] || 0;
    const cost = level === 0 ? DEPOT_COST : DEPOT_UPGRADE_COST;
    if (gameState.credits < cost) {
      sound.playError();
      return;
    }
    sound.playSuccess();
    setGameState((prev: GameState) => ({
      ...prev,
      credits: prev.credits - cost,
      depotLevels: { ...prev.depotLevels, [prev.locationId]: level + 1 },
      logs: [
        `[Monat ${prev.turn}] Lagerhaus auf ${currentColony.name} auf Stufe ${level + 1} erweitert!`,
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  const buildFactory = (goodId: string) => {
    const cost = 12000;
    if (gameState.credits < cost) {
      sound.playError();
      return;
    }
    sound.playSuccess();
    setGameState((prev: GameState) => ({
      ...prev,
      credits: prev.credits - cost,
      factories: { ...prev.factories, [gameState.locationId]: goodId },
      logs: [
        `[Monat ${prev.turn}] Neue Produktionsanlage auf ${currentColony.name} errichtet!`,
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  const updateState = (
    updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>),
  ) => {
    setGameState((prev: GameState) => {
      const partial = typeof updater === 'function' ? updater(prev) : updater;
      return { ...prev, ...partial };
    });
  };

  const addLog = (msg: string) => {
    setGameState((prev: GameState) => ({
      ...prev,
      logs: [`[Monat ${prev.turn}] ${msg}`, ...prev.logs.slice(0, 14)],
    }));
  };

  const resetGame = () => {
    sound.playClick();
    if (
      window.confirm(
        'Möchtest du wirklich ein neues Spiel starten und deinen gespeicherten Fortschritt löschen?',
      )
    ) {
      localStorage.removeItem(STORAGE_KEY);
      setGameState(INITIAL_STATE);
      setSelectedColonyId(null);
      setActiveBuilding(null);
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (!nextMuted) sound.playClick();
  };

  const toggleMusic = () => {
    const playing = sound.toggleBGM();
    setIsMusicOn(playing);
    if (playing && isMuted) {
      setIsMuted(false);
      sound.setMuted(false);
    }
  };

  useEffect(() => {
    const saveData = { ...gameState };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    setLastSaved('Gespeichert');
    setTimeout(() => setLastSaved('Aktiv'), 2000);
  }, [gameState]);

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(2, 6, 23, 0.86), rgba(2, 6, 23, 0.94)), url('/starmap.jpg')`,
      }}
    >
      <header
        className="max-w-6xl mx-auto bg-slate-900/85 backdrop-blur-md border border-cyan-500/30 rounded-xl p-4 mb-4 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-cyan-950/30"
      >
        <div>
          <h1 className="text-xl font-bold tracking-wider text-cyan-400">
            NEON DYNASTY{' '}
            <span className="text-xs text-slate-400 font-normal">// OFF-WORLD SIMULATOR</span>
          </h1>
          <span
            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300"
          >
            <Save className="w-3 h-3" /> Auto-Save ({lastSaved})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-xs block">Credits</span>
            <span className="font-mono font-bold text-emerald-400">
              {gameState.credits.toLocaleString()} CR
            </span>
          </div>
          <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-xs block">Frachtraum</span>
            <span className="font-mono font-bold text-cyan-300">
              {Object.values(gameState.cargo || {}).reduce((a: number, b: number) => a + b, 0)} /
              {gameState.cargoCap}
            </span>
          </div>
          <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-xs block">Alter / Klone</span>
            <span className="font-mono font-bold text-amber-300">
              {Math.floor(gameState.age)} J. ({gameState.clones})
            </span>
          </div>
          <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-xs block">Monat</span>
            <span className="font-mono font-bold text-slate-200">{gameState.turn}</span>
          </div>
          <button
            onClick={toggleMusic}
            title={isMusicOn ? 'Synthwave-Musik stoppen' : 'Synthwave-Musik starten'}
            className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
              isMusicOn
                ? 'bg-purple-600/25 border-purple-400 text-purple-200 shadow-md shadow-purple-950/50'
                : 'bg-slate-950/90 hover:bg-purple-950/40 border-slate-800 hover:border-purple-500/50 text-slate-400 hover:text-purple-300'
            }`}
          >
            <Music className="w-4 h-4" />
            <span className="hidden sm:inline">{isMusicOn ? 'BGM An' : 'BGM Aus'}</span>
          </button>
          <button
            onClick={toggleMute}
            title={isMuted ? 'Audio aktivieren' : 'Audio stummschalten'}
            className="p-2.5 bg-slate-950/90 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-500/50 rounded-lg text-slate-300 hover:text-cyan-300 transition"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>
          <button
            onClick={resetGame}
            title="Spielstand löschen und neu starten"
            className="p-2.5 bg-slate-950/90 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/50 rounded-lg text-slate-400 hover:text-rose-300 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-slate-900/85 backdrop-blur-md border border-slate-800 rounded-xl p-4">
          {!selectedColonyId && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-lg font-semibold text-cyan-300">Holotisch // Sektor-Karte</h2>
                <span className="text-xs text-slate-400">
                  Klicke auf einen verbundenen Sektor-Marker zum Starten
                </span>
              </div>
              <div className="relative w-full aspect-video bg-slate-950 rounded-xl border border-cyan-500/30 overflow-hidden shadow-inner">
                <img
                  src="/starmap.jpg"
                  alt="Neon Dynasty Sektor-Karte"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {COLONIES.map((col) =>
                    col.connections.map((targetId) => {
                      const target = COLONIES.find((c) => c.id === targetId);
                      if (!target || col.id > target.id) return null;
                      const isAvailable =
                        col.id === gameState.locationId || target.id === gameState.locationId;
                      if (!isAvailable) return null;
                      return (
                        <line
                          key={`${col.id}-${target.id}`}
                          x1={`${col.x}%`}
                          y1={`${col.y}%`}
                          x2={`${target.x}%`}
                          y2={`${target.y}%`}
                          stroke="#22d3ee"
                          strokeWidth="2.5"
                          strokeDasharray="6 4"
                        />
                      );
                    }),
                  )}
                </svg>
                {COLONIES.map((col) => {
                  const isHere = col.id === gameState.locationId;
                  const canTravel = currentColony?.connections.includes(col.id) || false;
                  const rivalCount = (gameState.rivals || []).filter((r) => r.location === col.id)
                    .length;

                  return (
                    <button
                      key={col.id}
                      onClick={() => handleSelectColony(col.id)}
                      style={{ left: `${col.x}%`, top: `${col.y}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border backdrop-blur-md transition flex items-center gap-1.5 ${
                        isHere
                          ? 'bg-amber-500/95 text-slate-950 border-amber-200 scale-110 shadow-lg shadow-amber-500/50 ring-4 ring-amber-400/30'
                          : canTravel
                          ? 'bg-slate-950/85 text-cyan-300 border-cyan-400 hover:bg-cyan-500 hover:text-slate-950 cursor-pointer shadow-md shadow-cyan-500/30'
                          : 'bg-slate-950/75 text-slate-400 border-slate-700/80 cursor-not-allowed'
                      }`}
                    >
                      <span>{col.name}</span>
                      {rivalCount > 0 && (
                        <span
                          title={rivalCount + ' Konkurrent(en) vor Ort'}
                          className="w-2 h-2 rounded-full bg-rose-500 inline-block"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {selectedColonyId && !activeBuilding && (
            <div id="colony-scene" className="relative group overflow-hidden h-[520px]">
              <div
                className="absolute inset-0"
                style={{
                  transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -12}px)`,
                  transition: 'transform 0.15s ease-out',
                }}
              >
                <img
                  src={`/img/${colonyImageMap[selectedColonyId] || 'luna_building.jpg'}`}
                  alt={`${currentColony.name} – Kolonie`}
                  className="w-full h-[520px] object-cover select-none"
                />
                <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
              </div>

              <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-30 pointer-events-none">
                <button
                  onClick={() => setSelectedColonyId(null)}
                  className="pointer-events-auto px-3 py-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-600/50 text-xs text-cyan-400 font-medium rounded-lg hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                  title="Zurück zur Sternenkarte"
                >
                  â† Zurück zur Sternenkarte
                </button>
                <div className="text-[10px] text-slate-500 font-mono bg-slate-900/60 px-2 py-1 rounded border border-slate-700/30">
                  {currentColony?.name || ''} • Kolonie-Menü
                </div>
              </div>

              <div className="absolute inset-0 pointer-events-none">
                {selectedColonyId && !activeBuilding && currentColony && (
                  <div className="pointer-events-auto">
                    {BUILDINGS.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          sound.playClick();
                          handleOpenBuilding(b.id);
                        }}
                        className="absolute z-20 cursor-pointer select-none group"
                        style={{
                          left: `${b.x}%`,
                          top: `${b.y}%`,
                          transform: `translate(${mousePos.x * -4}px, ${mousePos.y * -4}px) translate(-50%, -50%)`,
                        }}
                        title={`${b.name} öffnen`}
                      >
                        <div
                          className="w-10 h-10 rounded-full bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 flex items-center justify-center group-hover:border-cyan-400 group-hover:ring-2 group-hover:ring-cyan-400/60 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-200"
                        >
                          {b.icon && <b.icon className="w-5 h-5 text-cyan-400 group-hover:text-cyan-200 transition-colors" />}
                        </div>
                        <span
                          className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded bg-slate-900/95 px-2 py-1 whitespace-nowrap border border-slate-700/50 shadow-lg"
                        >
                          {b.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {isInColony && activeBuilding && (
            <div className="space-y-6">
              {activeBuilding === 'dock' && (
                <DockMenu
                  currentColony={currentColony}
                  activeColonyId={selectedColonyId ?? undefined}
                  handleTravel={handleTravel}
                  COLONIES={COLONIES}
                  rivals={gameState.rivals || []}
                  credits={gameState.credits}
                  cargo={gameState.cargo || {}}
                  cargoCap={gameState.cargoCap}
                  setActiveBuilding={setActiveBuilding}
                />
              )}
              {activeBuilding === 'townhall' && (
                <TownHallMenu
                  currentColony={currentColony}
                  factories={gameState.factories || {}}
                  buildFactory={buildFactory}
                  credits={gameState.credits}
                  sound={sound}
                  setActiveBuilding={setActiveBuilding}
                  updateState={updateState}
                  addLog={addLog}
                  turn={gameState.turn}
                />
              )}
              {activeBuilding === 'exchange' && (
                <ExchangeMenu
                  currentColony={currentColony}
                  activeColonyId={selectedColonyId ?? undefined}
                  cargo={gameState.cargo || {}}
                  market={gameState.market || {}}
                  handleBuy={handleBuy}
                  handleSell={handleSell}
                  credits={gameState.credits}
                  setActiveBuilding={setActiveBuilding}
                  getPrice={getPrice}
                />
              )}
              {activeBuilding === 'depot' && (
                <DepotMenu
                  currentColony={currentColony}
                  activeColonyId={selectedColonyId ?? undefined}
                  cargo={gameState.cargo || {}}
                  depots={gameState.depots || {}}
                  depotLevels={gameState.depotLevels || {}}
                  handleStoreGood={storeGood}
                  handleTakeGood={takeGood}
                  upgradeDepot={upgradeDepot}
                  credits={gameState.credits}
                  logs={gameState.logs || []}
                  setActiveBuilding={setActiveBuilding}
                />
              )}
              {activeBuilding === 'bank' && (
                <BankMenu
                  currentColony={currentColony}
                  debt={gameState.debt || 0}
                  credits={gameState.credits}
                  updateState={updateState}
                  addLog={addLog}
                  turn={gameState.turn}
                  logs={gameState.logs || []}
                  setActiveBuilding={setActiveBuilding}
                />
              )}
              {activeBuilding === 'politics' && (
                <PoliticsMenu
                  currentColony={currentColony}
                  officeIdx={gameState.officeIdx || 0}
                  credits={gameState.credits}
                  updateState={updateState}
                  addLog={addLog}
                  turn={gameState.turn}
                  setActiveBuilding={setActiveBuilding}
                />
              )}
              {activeBuilding === 'dynasty' && (
                <DynastyMenu
                  currentColony={currentColony}
                  age={gameState.age || 0}
                  clones={gameState.clones || 0}
                  suspicion={gameState.suspicion || 0}
                  rivals={gameState.rivals || []}
                  credits={gameState.credits}
                  updateState={updateState}
                  addLog={addLog}
                  turn={gameState.turn}
                  setActiveBuilding={setActiveBuilding}
                />
              )}
            </div>
          )}

          {activeBuilding === 'production' && (
            <ProductionMenu
              gameState={gameState}
              updateState={updateState}
              handleSellToColony={handleSellToColony}
              COLONIES={COLONIES}
            />
          )}
        </div>

        <div className="lg:col-span-1 bg-slate-900/85 backdrop-blur-md border border-slate-800 rounded-xl p-6">
          <ColonyInfoMenu
            colony={currentColony}
            market={gameState.market[currentColony.id] || {}}
            depots={gameState.depots[currentColony.id] || {}}
            depotLevel={gameState.depotLevels[currentColony.id] || 0}
            rivals={gameState.rivals || []}
            onBuy={handleBuy}
            onClose={() => setSelectedColonyId(null)}
          />
        </div>
      </main>
    </div>
  );
}