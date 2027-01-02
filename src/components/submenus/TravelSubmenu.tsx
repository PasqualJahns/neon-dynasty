import { useState } from 'react';
import { Colony, Ship } from '../../types/game';
import { GOODS } from '../../data/gameData';

interface TravelSubmenuProps {
  gameState: {
    locationId: string;
    credits: number;
    cargoCap: number;
    cargo: Record<string, number>;
    ships: Ship[];
  };
  travel: (id: string) => void;
  transportGoods: (
    shipId: string,
    targetColonyId: string,
    goodId: string,
    amount: number,
  ) => void;
  transportGoodsBatch: (
    shipId: string,
    targetColonyId: string,
    items: { goodId: string; amount: number }[],
  ) => void;
  COLONIES: Colony[];
}

export default function TravelSubmenu({
  gameState,
  travel,
  transportGoodsBatch,
  COLONIES,
}: TravelSubmenuProps) {
  const currentColony = COLONIES.find((c) => c.id === gameState.locationId);
  const usedCargo = Object.values(gameState.cargo || {}).reduce(
    (a: number, b: number) => a + b,
    0,
  );

  const getFuelCost = (risk: string) =>
    risk === 'high' ? 800 : risk === 'medium' ? 500 : 300;

  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  // Multi-Ware-Auswahl: goodId → gewählte Menge
  const [selectedAmounts, setSelectedAmounts] = useState<Record<string, number>>({});

  const localShips = gameState.ships.filter(
    (s) => s.colonyId === gameState.locationId && s.active,
  );

  const cargoEntries = Object.entries(gameState.cargo || {}).filter(
    ([, qty]) => qty > 0,
  );

  const target = selectedTargetId ? COLONIES.find((c) => c.id === selectedTargetId) : undefined;
  const ship = selectedShipId ? gameState.ships.find((s) => s.id === selectedShipId) : undefined;
  const fuelCost = target ? getFuelCost(target.risk ?? 'low') : 0;
  const canAfford = gameState.credits >= fuelCost;

  const selectedEntries = Object.entries(selectedAmounts);
  const totalAmount = selectedEntries.reduce((sum, [, qty]) => sum + qty, 0);
  const maxTotal = ship?.cargoCap || 0;
  const allAmountsValid = selectedEntries.every(
    ([goodId, qty]) => qty > 0 && qty <= (gameState.cargo[goodId] || 0),
  );
  const canTransport =
    !!target &&
    !!ship &&
    selectedEntries.length > 0 &&
    totalAmount > 0 &&
    totalAmount <= maxTotal &&
    allAmountsValid &&
    canAfford;

  const toggleGood = (goodId: string, available: number) => {
    setSelectedAmounts((prev) => {
      if (goodId in prev) {
        const next = { ...prev };
        delete next[goodId];
        return next;
      }
      return { ...prev, [goodId]: Math.min(available, maxTotal) };
    });
  };

  const updateAmount = (goodId: string, raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '');
    setSelectedAmounts((prev) => ({
      ...prev,
      [goodId]: digits === '' ? 0 : parseInt(digits, 10),
    }));
  };

  const riskColor = target?.risk === 'high' ? 'text-red-400' : target?.risk === 'medium' ? 'text-yellow-400' : 'text-cyan-400';

  const handleTransport = () => {
    if (!selectedTargetId || !selectedShipId || !canTransport) return;
    transportGoodsBatch(
      selectedShipId,
      selectedTargetId,
      selectedEntries.map(([goodId, amount]) => ({ goodId, amount })),
    );
    setSelectedTargetId(null);
    setSelectedShipId(null);
    setSelectedAmounts({});
  };
  return (
    <div className="p-4 space-y-4">
      <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Reiseziel wählen
        </h3>
        <p className="text-xs text-slate-400 mb-3">
          Aktueller Standort:{' '}
          <span className="text-cyan-300 font-bold">{currentColony?.name}</span>
        </p>
        <div className="space-y-2">
          {currentColony?.connections.map((targetId) => {
            const t = COLONIES.find((c) => c.id === targetId);
            const cost = getFuelCost(t?.risk ?? 'low');
            const isSelected = selectedTargetId === targetId;
            const isHere = targetId === gameState.locationId;
            return (
              <button
                key={targetId}
                onClick={() => !isHere && setSelectedTargetId(targetId)}
                disabled={isHere || !canAfford}
                className={isHere
                  ? 'bg-slate-950/70 text-slate-500 border-slate-700/60 cursor-not-allowed'
                  : isSelected
                    ? 'bg-cyan-900/30 text-slate-200 border-cyan-400 cursor-pointer'
                    : canAfford
                      ? 'bg-slate-900/40 text-slate-200 border-cyan-500/40 hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer'
                      : 'bg-slate-950/70 text-slate-500 border-slate-700/60 cursor-not-allowed'}
              >
                <div>
                  <div className="font-bold text-slate-200">{t?.name ?? 'Unbekannt'}</div>
                  <div className="text-[10px] text-slate-500">
                    Risiko: <span className={`font-bold ${riskColor}`}>{t?.risk ?? '-'}</span> · {cost} CR Treibstoff
                  </div>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold">
                  {isSelected ? '✔ ausgewählt' : '↑ Reisen'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedTargetId && (
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Transportmittel wählen
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Ziel: <span className="text-cyan-300 font-bold">{target?.name}</span> ·{' '}
            <span className={`font-bold ${riskColor}`}>Risiko: {target?.risk ?? '-'}</span> ·{' '}
            <span className="text-slate-200 font-bold">{fuelCost} CR Treibstoff</span>
          </p>
          <p className="text-xs text-slate-400 mb-3">
            Verfügbare Schiffe am aktuellen Standort:{' '}
            <span className="font-mono text-slate-200">{localShips.length}</span>
          </p>
          <div className="space-y-2">
            {localShips.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Keine aktiven Schiffe hier stationiert.
              </p>
            ) : (
              localShips.map((s) => {
                const isSelected = selectedShipId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedShipId(s.id)}
                    className={isSelected
                      ? 'bg-cyan-900/30 text-slate-200 border-cyan-400 cursor-pointer'
                      : 'bg-slate-900/40 text-slate-200 border-slate-700/40 hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer'}
                  >
                    <div>
                      <div className="font-bold text-slate-200">{s.name}</div>
                      <div className="text-[10px] text-slate-500">
                        Klasse: {s.class} · Kapazität: {s.cargoCap} t
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">
                      {isSelected ? '✔ ausgewählt' : 'Wählen'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {selectedShipId && (
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Ware wählen
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Schiff: <span className="text-cyan-300 font-bold">{ship?.name}</span> · Ladung an Bord:{' '}
            <span className="font-mono text-slate-200">{usedCargo} / {gameState.cargoCap}</span>
          </p>
          <div className="space-y-2">
            {cargoEntries.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Keine Ware an Bord verfügbar.
              </p>
            ) : (
              cargoEntries.map(([goodId, qty]) => {
                const g = GOODS.find((good) => good.id === goodId);
                const isSelected = goodId in selectedAmounts;
                return (
                  <button
                    key={goodId}
                    onClick={() => toggleGood(goodId, qty)}
                    className={isSelected
                      ? 'bg-cyan-900/30 text-slate-200 border-cyan-400 cursor-pointer'
                      : 'bg-slate-900/40 text-slate-200 border-slate-700/40 hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer'}
                  >
                    <div>
                      <div className="font-bold text-slate-200">
                        {g?.name ?? goodId.toUpperCase()}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Verfügbar: {qty} t
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">
                      {isSelected ? '✔ ausgewählt' : 'Wählen'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
      {selectedShipId && selectedEntries.length > 0 && (
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Mengen
          </h3>
          <div className="space-y-2">
            {selectedEntries.map(([goodId, qty]) => {
              const g = GOODS.find((good) => good.id === goodId);
              const available = gameState.cargo[goodId] || 0;
              const perMax = Math.min(available, maxTotal);
              return (
                <div key={goodId} className="flex items-center gap-2">
                  <span className="text-xs text-slate-300 font-bold flex-1">
                    {g?.name ?? goodId.toUpperCase()}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max={perMax}
                    value={qty === 0 ? '' : qty}
                    onChange={(e) => updateAmount(goodId, e.target.value)}
                    className="w-24 px-2 py-1.5 rounded border border-cyan-500/40 bg-slate-950/60 text-cyan-200 text-sm focus:border-cyan-400 focus:outline-none"
                    placeholder="Menge"
                  />
                  <span className="text-[10px] text-slate-500 font-mono">max {perMax} t</span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Gesamtmenge: <span className="text-slate-200">{totalAmount} / {maxTotal} t</span> · Treibstoffkosten:{' '}
            <span className="text-slate-200">{fuelCost} CR</span>
          </p>
        </div>
      )}

      {selectedTargetId && selectedShipId && selectedEntries.length > 0 && totalAmount > 0 && (
        <div className="border border-cyan-500/40 bg-cyan-900/20 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-cyan-500/40 pb-0.5">
            Transport-Zusammenfassung
          </h3>
          {selectedEntries.map(([goodId, qty]) => {
            const g = GOODS.find((good) => good.id === goodId);
            return (
              <p key={goodId} className="text-xs text-slate-300 mb-1">
                <span className="font-bold">Ware:</span> {qty}t {g?.name ?? goodId}
              </p>
            );
          })}
          <p className="text-xs text-slate-300 mb-1">
            <span className="font-bold">Schiff:</span> {ship?.name} → {target?.name}
          </p>
          <p className="text-xs text-slate-300 mb-1">
            <span className="font-bold">Kosten:</span> {fuelCost} CR Treibstoff
          </p>
          <p className="text-xs text-slate-300 mb-1">
            <span className="font-bold">Gefahr:</span>{' '}
            <span className={`font-bold ${riskColor}`}>{target?.risk ?? '-'}</span>
          </p>
          <p className="text-xs text-slate-300 mb-1">
            <span className="font-bold">Guthaben:</span> {gameState.credits} CR{' '}
            {canAfford ? '(ausreichend)' : '(nicht genug!)'}
          </p>
        </div>
      )}

      {canTransport && (
        <button
          onClick={handleTransport}
          className="w-full px-4 py-2 rounded-lg bg-cyan-600/20 border border-cyan-500 text-cyan-200 font-black text-xs uppercase tracking-widest hover:bg-cyan-500/30 hover:border-cyan-400 transition-all"
        >
          🚀 Transport starten
        </button>
      )}

      {selectedTargetId && canAfford && !canTransport && (
        <button
          onClick={() => travel(selectedTargetId!)}
          className="w-full px-4 py-2 rounded-lg bg-slate-700/40 border border-slate-500 text-slate-200 font-black text-xs uppercase tracking-widest hover:bg-slate-600/30 transition-all"
        >
          ↗ Nur reisen (ohne Transport)
        </button>
      )}

      <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
        <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
          Schiffsinfo
        </h3>
        <p className="text-xs text-slate-400">
          Frachtraum:{' '}
          <span className="font-mono font-bold text-slate-200">
            {usedCargo} / {gameState.cargoCap}
          </span>
        </p>
      </div>
    </div>
  );
}

