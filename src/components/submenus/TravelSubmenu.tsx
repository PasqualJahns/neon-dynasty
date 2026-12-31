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
  COLONIES: Colony[];
}

export default function TravelSubmenu({
  gameState,
  travel,
  transportGoods,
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
  const [selectedGoodId, setSelectedGoodId] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('');

  const localShips = gameState.ships.filter(
    (s) => s.colonyId === gameState.locationId && s.active,
  );

  const cargoEntries = Object.entries(gameState.cargo || {}).filter(
    ([, qty]) => qty > 0,
  );

  const maxAmount =
    selectedGoodId && selectedShipId
      ? Math.min(
          gameState.cargo[selectedGoodId] || 0,
          gameState.ships.find((s) => s.id === selectedShipId)?.cargoCap || 0,
        )
      : 0;

  const target = selectedTargetId ? COLONIES.find((c) => c.id === selectedTargetId) : undefined;
  const ship = selectedShipId ? gameState.ships.find((s) => s.id === selectedShipId) : undefined;
  const good = selectedGoodId ? GOODS.find((g) => g.id === selectedGoodId) : undefined;
  const fuelCost = target ? getFuelCost(target.risk ?? 'low') : 0;
  const canAfford = gameState.credits >= fuelCost;
  const canTransport =
    !!target &&
    !!ship &&
    !!good &&
    amount !== '' &&
    parseInt(amount, 10) > 0 &&
    parseInt(amount, 10) <= maxAmount &&
    canAfford;

  const riskColor = target?.risk === 'high' ? 'text-red-400' : target?.risk === 'medium' ? 'text-yellow-400' : 'text-cyan-400';

  const handleTransport = () => {
    if (!selectedTargetId || !selectedShipId || !selectedGoodId) return;
    const qty = parseInt(amount, 10);
    if (qty <= 0) return;
    transportGoods(selectedShipId, selectedTargetId, selectedGoodId, qty);
    setSelectedTargetId(null);
    setSelectedShipId(null);
    setSelectedGoodId(null);
    setAmount('');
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
                const isSelected = selectedGoodId === goodId;
                return (
                  <button
                    key={goodId}
                    onClick={() => {
                      setSelectedGoodId(goodId);
                      setAmount(Math.min(qty, ship?.cargoCap || 0).toString());
                    }}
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
      {selectedGoodId && (
        <div className="border border-slate-700/30 bg-slate-900/40 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-slate-700/30 pb-0.5">
            Menge
          </h3>
          <div className="flex items-end gap-2">
            <input
              type="number"
              min="1"
              max={maxAmount}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-24 px-2 py-1.5 rounded border border-cyan-500/40 bg-slate-950/60 text-cyan-200 text-sm focus:border-cyan-400 focus:outline-none"
              placeholder="Menge"
            />
            <span className="text-xs text-slate-500 font-mono">max {maxAmount} t</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            Treibstoffkosten: <span className="text-slate-200">{fuelCost} CR</span>
          </p>
        </div>
      )}

      {selectedTargetId && selectedShipId && selectedGoodId && amount !== '' && parseInt(amount, 10) > 0 && (
        <div className="border border-cyan-500/40 bg-cyan-900/20 rounded-lg p-3">
          <h3 className="text-xs font-black text-cyan-400 mb-2 uppercase tracking-wider border-b border-cyan-500/40 pb-0.5">
            Transport-Zusammenfassung
          </h3>
          <p className="text-xs text-slate-300 mb-1">
            <span className="font-bold">Ware:</span> {amount}t {good?.name ?? selectedGoodId}
          </p>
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

