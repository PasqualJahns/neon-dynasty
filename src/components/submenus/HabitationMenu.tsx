import { sound } from '../../utils/soundEngine';
import { useGame } from '../../context/GameContext';
import { CLONE_COST } from '../../data/constants';

const HAB_MODULE_COST = 15000;

export function HabitationMenu() {
  const { gameState, dispatch } = useGame();
  const { credits, crew, clones, habitations, locationId } = gameState;
  const hab = habitations.find((h) => h.colonyId === locationId) || {
    colonyId: locationId || '',
    modules: 0,
    crewCapacity: 0,
    crewAssigned: 0,
    cloneTanks: 0,
  };

  const handleBuildModule = () => {
    if (credits < HAB_MODULE_COST) {
      sound.playError();
      return;
    }
    sound.playSuccess();
    dispatch((prev) => ({
      credits: prev.credits - HAB_MODULE_COST,
      habitations: prev.habitations.map((h) =>
        h.colonyId === locationId
          ? { ...h, modules: h.modules + 1, crewCapacity: h.crewCapacity + 4 }
          : h
      ),
      logs: [
        '[Monat ' + prev.turn + '] Wohnmodul auf ' + locationId + ' gebaut (+4 Crew-Plätze)',
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  const handleAssignCrew = () => {
    if (hab.crewAssigned >= hab.crewCapacity) {
      sound.playError();
      return;
    }
    if (crew <= 0) {
      sound.playError();
      return;
    }
    sound.playClick();
    dispatch((prev) => ({
      crew: prev.crew - 1,
      habitations: prev.habitations.map((h) =>
        h.colonyId === locationId
          ? { ...h, crewAssigned: Math.min(h.crewAssigned + 1, h.crewCapacity) }
          : h
      ),
      logs: ['[Monat ' + prev.turn + '] Crew-Mitglied in Quartier auf ' + locationId + ' zugewiesen.'],
    }));
  };

  const handleBuyClone = () => {
    if (credits < CLONE_COST) {
      sound.playError();
      return;
    }
    if (hab.cloneTanks >= hab.modules * 2) {
      sound.playError();
      return;
    }
    sound.playSuccess();
    dispatch((prev) => ({
      credits: prev.credits - CLONE_COST,
      clones: prev.clones + 1,
      habitations: prev.habitations.map((h) =>
        h.colonyId === locationId ? { ...h, cloneTanks: h.cloneTanks + 1 } : h
      ),
      logs: ['[Monat ' + prev.turn + '] Klon-Tank auf ' + locationId + ' errichtet.'],
    }));
  };

  return (
    <div className="space-y-3">
      <div className="border border-slate-700/30 bg-slate-900/30 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Wohnsitz · Habitation-Module
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Module</div>
            <div className="text-cyan-400 font-bold">{hab.modules}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Crew-Kapazität</div>
            <div className="text-amber-400 font-bold">{hab.crewCapacity}</div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded border border-slate-700/20">
            <div className="text-slate-500 text-[10px] mb-0.5">Crew zugewiesen</div>
            <div className="text-slate-200 font-bold">{hab.crewAssigned}</div>
          </div>
        </div>
        <div className="mt-2 p-2 bg-[#2a1f10]/20 rounded border border-slate-700/30">
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>Verfügbare Crew an Bord</span>
            <span className="text-cyan-300 font-bold">{crew}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Reserve-Klone</span>
            <span className="text-amber-300 font-bold">{clones}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={handleBuildModule}
          disabled={credits < HAB_MODULE_COST}
          className="py-2 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          + Wohnmodul (15.000 CR)
        </button>
        <button
          onClick={handleAssignCrew}
          disabled={hab.crewAssigned >= hab.crewCapacity || crew <= 0}
          className="py-2 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-amber-600/20 border-amber-500 text-amber-200 hover:bg-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          +1 Crew zuweisen
        </button>
        <button
          onClick={handleBuyClone}
          disabled={credits < CLONE_COST || hab.cloneTanks >= hab.modules * 2}
          className="py-2 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-rose-600/20 border-rose-500 text-rose-200 hover:bg-rose-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          + Klon-Tank (20.000 CR)
        </button>
      </div>

      {hab.modules === 0 && (
        <div className="text-[10px] text-rose-400 font-mono text-center mt-2">
          ⚠ Keine Wohnmodule auf dieser Kolonie. Baue ein Modul, um Crew zu beherbergen.
        </div>
      )}
    </div>
  );
}