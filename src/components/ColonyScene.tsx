import React from 'react';
import { Factory, Rocket, Landmark, Package, Banknote, Award, Users, Trash2, ChartBarIncreasing, Eye, Target, Gavel } from 'lucide-react';
import { sound } from '../utils/soundEngine';
import { BLACK_MARKET_FRONT } from '../data/blackMarketGoods';
import ColonyAmbientFX from './ColonyAmbientFX';

interface ColonySceneProps {
  selectedColonyId: string | null;
  setSelectedColonyId: (v: string | null) => void;
  activeBuilding: string | null;
  setActiveBuilding: (v: string | null) => void;
  currentColony: { name: string; connections: string[] } | undefined;
  mousePos: { x: number; y: number };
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
  { id: 'production', name: 'Produktion', position: 'links', x: 18, y: 50, icon: Factory, desc: 'Waren produzieren und an Kolonien verkaufen' },
  { id: 'exchange', name: 'Handelsbörse', position: 'rechts unten', x: 82, y: 68, icon: Landmark, desc: 'Waren kaufen und verkaufen, Marktdruck einsehen' },
  { id: 'dock', name: 'Raumdock', position: 'oben links', x: 25, y: 32, icon: Rocket, desc: 'Zu anderen Kolonien reisen, Treibstoff kaufen' },
  { id: 'townhall', name: 'Rathaus', position: 'oben Mitte', x: 62, y: 28, icon: Landmark, desc: 'Fabriken bauen, Frachtraum erweitern' },
  { id: 'depot', name: 'Lagerhaus', position: 'unten Mitte', x: 48, y: 72, icon: Package, desc: 'Waren ein- und auslagern, Depot ausbauen' },
  { id: 'bank', name: 'Kredit-Bank', position: 'rechts oben', x: 88, y: 35, icon: Banknote, desc: 'Kredite aufnehmen, Schulden tilgen' },
  { id: 'stockmarket', name: 'Neo-Börse', position: 'rechts Mitte', x: 88, y: 52, icon: ChartBarIncreasing, desc: 'Aktien kaufen und verkaufen, Kurse einsehen' },
  { id: 'politics', name: 'Konzerndirektion', position: 'Mitte', x: 52, y: 36, icon: Award, desc: 'Konzern-Ämter kaufen, Aufstieg' },
  { id: 'dynasty', name: 'Klon-Labor', position: 'unten Mitte', x: 38, y: 68, icon: Users, desc: 'Klon züchten, Rivalen beobachten' },
  { id: 'sektoren', name: 'Sektorenkontor', position: 'rechts Mitte', x: 82, y: 52, icon: Landmark, desc: 'Sektoren- und Replikanten-Übersicht aller Produktionsanlagen' },
  { id: 'blackmarket', name: BLACK_MARKET_FRONT.frontName, position: 'unten rechts', x: 90, y: 80, icon: Trash2, desc: 'Gebrauchtwaren und Altstoffhandel' },
  { id: 'employee', name: 'Syndikat', position: 'unten links', x: 18, y: 72, icon: Users, desc: 'Mitarbeiter einstellen, Lohn- und Niederlassungs-Übersicht' },
  { id: 'voightkampff', name: 'Voight-Kampff', position: 'unten links', x: 38, y: 72, icon: Eye, desc: 'Mitarbeiter auf Replicant-Status testen' },
  { id: 'replicanthunt', name: 'Replicant-Jagd', position: 'unten links', x: 58, y: 72, icon: Target, desc: 'Kopfgeld-Missionen gegen abtrünnige Replicants' },
  { id: 'advertising', name: 'Werbeagentur', position: 'unten rechts', x: 68, y: 80, icon: ChartBarIncreasing, desc: 'Werbekampagne schalten, Reputation und Preise verbessern' },
  { id: 'wedding', name: 'Heiratsamt', position: 'unten rechts', x: 82, y: 80, icon: Award, desc: 'Rivalen-Familie heiraten, Bündnis schließen' },
  { id: 'court', name: 'Gericht', position: 'unten rechts', x: 90, y: 86, icon: Gavel, desc: 'Anwalt engagieren, Geständnis ablegen, Urteil entgegennehmen' },
  { id: 'offworld', name: 'Sprungtor', position: 'unten rechts', x: 78, y: 72, icon: Rocket, desc: 'Reise zu Offworld-Colonies (nur Nexus Prime)' },
];

export const ColonyScene: React.FC<ColonySceneProps> = ({
  selectedColonyId,
  setSelectedColonyId,
  activeBuilding,
  setActiveBuilding,
  currentColony,
  mousePos,
}) => {
  const handleOpenBuilding = (buildingId: string) => {
    if (buildingId === 'dock') {
      setSelectedColonyId(null);
      setActiveBuilding(null);
    } else {
      setActiveBuilding(buildingId);
    }
  };

  return (
    <div id="colony-scene" className="relative group overflow-hidden h-[520px]">
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -12}px)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        <img
          src={`/img/${colonyImageMap[selectedColonyId || 'luna'] || 'luna_building.jpg'}`}
          alt={`${currentColony?.name || ''} – Kolonie`}
          className="w-full h-[520px] object-cover select-none"
        />
        <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
        <ColonyAmbientFX isActive={true} />
      </div>

      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-30 pointer-events-none">
        <button
          onClick={() => setSelectedColonyId(null)}
          className="pointer-events-auto px-3 py-1.5 bg-slate-900/60 backdrop-blur-md border border-cyan-500/40 text-xs text-cyan-400 font-medium rounded-lg hover:bg-cyan-500/30 hover:border-cyan-400 hover:text-cyan-400 transition-all shadow-[0_0_20px_rgba(34,211,238,0.25)]"
          title="Zurück zur Sternenkarte"
        >
          ← Zurück zur Sternenkarte
        </button>
        <div className="text-[10px] text-slate-500 font-mono bg-slate-900/60 px-2 py-1 rounded border border-slate-700/30">
          {currentColony?.name || ''} • Kolonie-Menü
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {selectedColonyId && !activeBuilding && currentColony && (
          <div className="pointer-events-auto">
            {BUILDINGS.map((b) => {
              const accent = b.id === 'bank' || b.id === 'stockmarket' ? 'text-amber-400 border-amber-500/40 group-hover:border-amber-400 group-hover:ring-amber-400/60 group-hover:shadow-[0_0_20px_rgba(184,134,11,0.4)]' : 'text-cyan-400 border-cyan-500/40 group-hover:border-amber-400 group-hover:ring-2 group-hover:ring-amber-400/60 group-hover:shadow-[0_0_20px_rgba(184,134,11,0.4)]';
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    sound.playClick();
                    handleOpenBuilding(b.id);
                  }}
                  className="absolute z-20 cursor-pointer select-none group card-transition"
                  style={{
                    left: `${b.x}%`,
                    top: `${b.y}%`,
                    transform: `translate(${mousePos.x * -4}px, ${mousePos.y * -4}px) translate(-50%, -50%)`,
                  }}
                  title={`${b.name} öffnen`}
                >
                  <div
                    className={`w-12 h-12 rounded-full bg-slate-900/70 backdrop-blur-md border flex items-center justify-center group-hover:border-amber-400 group-hover:ring-2 group-hover:ring-amber-400/60 group-hover:glow-amber transition-all duration-300 ${accent}`}
                  >
                    {b.icon && <b.icon className="w-6 h-6 text-cyan-400 group-hover:text-amber-300 transition-colors" />}
                  </div>
                  <span
                    className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[10px] text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded bg-slate-950/95 px-2.5 py-1 whitespace-nowrap border border-slate-700/50 shadow-lg glow-cyan"
                  >
                    {b.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};