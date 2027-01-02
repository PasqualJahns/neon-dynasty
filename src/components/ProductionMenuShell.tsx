import { useState } from 'react';
import { sound } from '../utils/soundEngine';
import { ProductionSubmenu } from '../types/game';
import { COLONIES } from '../data/gameData';
import { useGame } from '../context/GameContext';
import { HabitationMenu } from './submenus/HabitationMenu';
import { DepotSubmenu } from './submenus/DepotSubmenu';
import { OfficeSubmenu } from './submenus/OfficeSubmenu';
import { OverviewSubmenu } from './submenus/OverviewSubmenu';
import { GroundMenu } from './submenus/GroundMenu';
import { FleetMenu } from './submenus/FleetMenu';
import { AtmosphericMenu } from './submenus/AtmosphericMenu';
import TravelSubmenu from './submenus/TravelSubmenu';

const fmtCredits = (value: number): string => `${value.toLocaleString('de-DE')} CR`;

const SUBMENUS: { id: ProductionSubmenu; label: string; symbol: string; desc: string }[] = [
  { id: 'overview', label: 'Produktion', symbol: '🏭', desc: 'Produktionsübersicht aller Anlagen' },
  { id: 'habitation', label: 'Wohnsitz', symbol: '🏠', desc: 'Crew-Quartiere, Klone, Wohnkapazität' },
  { id: 'depot', label: 'Lager', symbol: '📦', desc: 'Frachtraum, Depot, Ein- und Auslagern' },
  { id: 'office', label: 'Direktor', symbol: '🏢', desc: 'Konzern-Rang, Amt, Produktionsmanagement' },
  { id: 'ground', label: 'Colony-Hopper', symbol: '🚛', desc: 'Transporter, Oberflächen-Logistik, Hopper-Flotte' },
  { id: 'fleet', label: 'Sternen-Frachter', symbol: '🚀', desc: 'Orbitalschiffe, Treibstoff, Interkolonie-Reisen' },
  { id: 'atmospheric', label: 'Weltraum-Drohnen', symbol: '🛸', desc: 'Luftschiffe, Atmosphären-Ernte, Wolkenplattformen' },
  { id: 'travel', label: 'Reisen', symbol: '🚀', desc: 'Interkolonie-Reise zu verbundenen Kolonien' },
];

export default function ProductionMenuShell({
  setActiveBuilding,
  setSelectedColonyId,
}: {
  setActiveBuilding: (id: string | null) => void;
  setSelectedColonyId: (id: string | null) => void;
}) {
  const { gameState, travel, transportGoods, transportGoodsBatch, openBranchOffice } = useGame();
  const { credits, turn, year, officeIdx, locationId } = gameState;
  const currentColony = COLONIES.find((c: any) => c.id === locationId);
  const month = ((turn - 1) % 12) + 1;
  const quarter = Math.ceil(month / 3);
  const hasBranchOffice = !!gameState.branchOffices?.[locationId];

  const [activeSubmenu, setActiveSubmenu] = useState<ProductionSubmenu>('overview');

  const officeTitles = ['Frachtpilot', 'Inspektor', 'Kommissar', 'Direktor', 'Gouverneur'];

  // Ohne Kontor darf auf der Kolonie weder produziert noch gelagert werden:
  // Kontormenü ausblenden und stattdessen Eröffnungs-Dialog mit Kaufoption anzeigen.
  if (!hasBranchOffice) {
    const buyCost = currentColony?.buyCost ?? 0;
    const canAfford = credits >= buyCost;
    return (
      <div className="relative rounded-xl overflow-hidden shadow-lg border border-amber-500/40">
        <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
        <div className="relative z-10 p-4 md:p-6 text-[#3a2e1e] space-y-4">
          <button
            onClick={() => {
              setActiveBuilding?.(null);
              setSelectedColonyId?.(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            title="Zurück zur Sternenkarte"
          >
            ← Zurück zur Sternenkarte
          </button>
          <div className="border border-amber-500/40 bg-slate-900/60 rounded-lg p-4 space-y-3">
            <h2 className="text-sm font-black text-amber-300 uppercase tracking-wider">
              Kontor auf {currentColony?.name ?? locationId} eröffnen
            </h2>
            <p className="text-xs text-slate-300">
              Auf {currentColony?.name ?? locationId} besitzt du noch kein Kontor. Ohne Kontor kannst
              du hier weder produzieren noch Waren lagern.
            </p>
            <p className="text-xs text-slate-300">
              Gründungskosten:{' '}
              <span className="font-bold text-amber-200">{fmtCredits(buyCost)}</span> · Guthaben:{' '}
              <span className="font-bold text-cyan-200">{fmtCredits(credits)}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => openBranchOffice(locationId)}
                disabled={!canAfford}
                className={
                  canAfford
                    ? 'flex-1 px-4 py-2 rounded-lg bg-amber-600/20 border border-amber-500 text-amber-200 font-black text-xs uppercase tracking-widest hover:bg-amber-500/30 hover:border-amber-400 cursor-pointer transition-all'
                    : 'flex-1 px-4 py-2 rounded-lg bg-slate-950/70 text-slate-500 border border-slate-700/60 font-black text-xs uppercase tracking-widest cursor-not-allowed'
                }
              >
                {canAfford ? '🏢 Kontor eröffnen' : 'Nicht genug Credits'}
              </button>
              <button
                onClick={() => {
                  setActiveBuilding?.(null);
                  setSelectedColonyId?.(null);
                }}
                className="px-4 py-2 rounded-lg bg-slate-700/40 border border-slate-500 text-slate-200 font-black text-xs uppercase tracking-widest hover:bg-slate-600/30 cursor-pointer transition-all"
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(34,211,238,0.04)_2px,rgba(34,211,238,0.04)_4px)] pointer-events-none z-40" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />

      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <header className="flex flex-wrap justify-between items-center gap-3 mb-3">
          <button
            onClick={() => {
              setActiveBuilding?.(null);
              setSelectedColonyId?.(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            title="Zurück zur Sternenkarte"
          >
            ← Zurück zur Sternenkarte
          </button>
          <div className="font-bold text-cyan-400">{fmtCredits(credits)}</div>
          <div className="text-xs font-bold text-slate-500 uppercase">
            Bürger · {officeTitles[officeIdx ?? 0] || 'ohne Rang'}
          </div>
          <div className="text-xs font-bold text-cyan-400 uppercase">
            {currentColony?.name || 'Unbekannt'} · Q{quarter} A.D. {year}
          </div>
        </header>

        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
              Kontor-Untermenü
            </span>
            <span className="text-xs font-bold text-slate-400 uppercase">{activeSubmenu}</span>
          </div>
          <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
            {SUBMENUS.map((m) => {
              const isActive = activeSubmenu === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setActiveSubmenu(m.id);
                    sound.playClick();
                  }}
                  className={`flex flex-col items-center gap-1 px-3 py-2 border transition-all ${isActive
                    ? 'border-2 border-cyan-500 bg-slate-900/40 shadow-[0_0_12px_rgba(34,211,238,0.35)]'
                    : 'border-slate-700/30 bg-slate-900/10 hover:border-cyan-500/50 hover:bg-slate-900/30'
                  } cursor-pointer`}
                  style={{ clipPath: 'polygon(8% 0, 100% 0, 92% 100%, 0% 100%)' }}
                  title={m.desc}
                >
                  <div className="text-2xl">{m.symbol}</div>
                  <span className={`text-[10px] font-bold tracking-wider uppercase ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3 min-h-[400px] flex-1 overflow-hidden">
          {activeSubmenu === 'overview' && (
            <OverviewSubmenu />
          )}
          {activeSubmenu === 'habitation' && (
            <HabitationMenu />
          )}
          {activeSubmenu === 'depot' && (
            <DepotSubmenu />
          )}
          {activeSubmenu === 'office' && (
            <OfficeSubmenu />
          )}
          {activeSubmenu === 'ground' && (
            <GroundMenu />
          )}
          {activeSubmenu === 'fleet' && (
            <FleetMenu />
          )}
          {activeSubmenu === 'atmospheric' && (
            <AtmosphericMenu />
          )}
          {activeSubmenu === 'travel' && (
            <TravelSubmenu
              gameState={gameState}
              travel={travel}
              transportGoods={transportGoods}
              transportGoodsBatch={transportGoodsBatch}
              COLONIES={COLONIES}
            />
          )}
        </div>

        <p className="mt-2 text-[10px] text-slate-500 font-mono tracking-wider text-center">
          Tyrell-Standard // Neon Dynasty » {currentColony?.name || ''} » Produktionskontor · {activeSubmenu}
        </p>
      </div>
    </div>
  );
}