import { useGame } from '../context/GameContext';
import { OFFWORLD_COLONIES, getOffworldColony } from '../data/offworldColonies';

interface OffworldMenuProps {
  onClose: () => void;
}

export function OffworldMenu({ onClose }: OffworldMenuProps) {
  const {
    currentRealm,
    offworldColonies = {},
    credits,
    travelToOffworld,
    emigrateToOffworld,
    discoverOffworldColony,
    corporationEvent,
    heat,
  } = useGame();

  const isOffworld = currentRealm === 'offworld';

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 p-6 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-2xl font-bold text-cyan-300">
          {isOffworld ? 'Offworld-Colonies' : 'Sprungtor-Netzwerk'}
        </h2>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-cyan-500/30 rounded text-cyan-100 text-sm"
        >
          Schließen
        </button>
      </div>

      {isOffworld ? (
        <div className="flex-1 overflow-y-auto space-y-4">
          <div className="bg-slate-900 border border-cyan-500/20 rounded-xl p-4">
            <h3 className="text-cyan-300 font-semibold mb-2">Aktueller Standort (Offworld)</h3>
            <p className="text-slate-300 text-sm mb-2">
              Du befindest dich im Offworld-Bereich. Zurück ins Sonnensystem nur über Nexus Prime.
            </p>
            {corporationEvent && (
              <div className="bg-rose-900/30 border border-rose-500/30 rounded-lg p-3 mb-3">
                <p className="text-rose-100 text-xs font-bold uppercase tracking-wider mb-1">
                  Aktives Event
                </p>
                <p className="text-rose-200 text-sm">{corporationEvent.title}</p>
                <p className="text-rose-300 text-xs mt-1">
                  Verbleibend: {corporationEvent.turnsLeft} Turns | Faktion: {corporationEvent.faction}
                </p>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
              <span className="text-cyan-400 font-mono">Heat: {heat}</span>
              <span className="text-emerald-400 font-mono">Credits: {credits.toLocaleString('de-DE')} CR</span>
            </div>

            <h3 className="text-cyan-300 font-semibold mb-2">Entdeckte Offworld-Colonies</h3>
            <div className="space-y-3">
              {Object.entries(offworldColonies).length === 0 ? (
                <p className="text-slate-500 text-sm italic">Noch keine Offworld-Colonies entdeckt.</p>
              ) : (
                Object.entries(offworldColonies).map(([id, info]) => {
                  const colony = getOffworldColony(id);
                  if (!colony) return null;
                  return (
                    <div key={id} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-cyan-200 font-semibold">{colony.name}</h4>
                          <p className="text-slate-400 text-xs">{colony.desc}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-300 text-sm">Entdeckt: Turn {info.turnDiscovered}</p>
                          <p className="text-cyan-300 text-xs font-bold">Level {info.level}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              onClick={() => {
                if (window.confirm('Emigration ist endgültig. Fortfahren?')) {
                  const firstId = Object.keys(offworldColonies)[0];
                  if (firstId) emigrateToOffworld(firstId);
                }
              }}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-semibold transition"
            >
              Offworld-Emigration (100.000 CR)
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-slate-900 border border-cyan-500/20 rounded-xl p-4 mb-4">
            <h3 className="text-cyan-300 font-semibold mb-2">Sprungtor zu Offworld-Colonies</h3>
            <p className="text-slate-400 text-sm mb-3">
              Das Sprungtor befindet sich auf Nexus Prime. Reise zu Offworld-Standorten gegen Treibstoffkosten.
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
              <span className="text-cyan-400 font-mono">Heat: {heat}</span>
              <span className="text-emerald-400 font-mono">Credits: {credits.toLocaleString('de-DE')} CR</span>
            </div>
          </div>

          <h3 className="text-cyan-300 font-semibold mb-3">Verfügbare Offworld-Colonies</h3>
          <div className="grid gap-3 max-h-96 overflow-y-auto pr-2">
            {OFFWORLD_COLONIES.map((colony) => {
              const alreadyDiscovered = !!offworldColonies[colony.id];
              const canAfford = credits >= colony.jumpGateCost;
              return (
                <div
                  key={colony.id}
                  className={`bg-slate-800/50 border rounded-xl p-3 ${
                    alreadyDiscovered
                      ? 'border-cyan-500/30'
                      : 'border-slate-700 opacity-70'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="text-cyan-200 font-semibold">{colony.name}</h4>
                      <p className="text-slate-400 text-xs">{colony.desc}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-2 py-1 rounded ${
                        colony.risk === 'low' ? 'text-emerald-400 bg-emerald-900/30' :
                        colony.risk === 'medium' ? 'text-amber-400 bg-amber-900/30' :
                        'text-rose-400 bg-rose-900/30'
                      }`}>
                        {colony.risk}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-3">
                    <div>
                      <span className="block text-slate-500">Sprungkosten</span>
                      <span className="text-cyan-300">{colony.jumpGateCost.toLocaleString('de-DE')} CR</span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Steuer</span>
                      <span className="text-slate-300">{colony.taxRate}</span>
                    </div>
                  </div>
                  {alreadyDiscovered ? (
                    <button
                      onClick={() => travelToOffworld(colony.id)}
                      disabled={!canAfford}
                      className={`w-full py-2 rounded text-sm font-semibold transition ${
                        canAfford
                          ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                          : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Reisen ({colony.jumpGateCost.toLocaleString('de-DE')} CR)
                    </button>
                  ) : (
                    <button
                      onClick={() => discoverOffworldColony(colony.id)}
                      disabled={!canAfford}
                      className={`w-full py-2 rounded text-sm font-semibold transition ${
                        canAfford
                          ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                          : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Entdecken & Reisen ({colony.jumpGateCost.toLocaleString('de-DE')} CR)
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {corporationEvent && (
            <div className="mt-4 bg-rose-900/30 border border-rose-500/30 rounded-lg p-3">
              <p className="text-rose-100 text-xs font-bold uppercase tracking-wider mb-1">
                Aktives Korporations-Event
              </p>
              <p className="text-rose-200 text-sm">{corporationEvent.title}</p>
              <p className="text-rose-300 text-xs mt-1">
                {corporationEvent.turnsLeft} Turns verbleibend
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}