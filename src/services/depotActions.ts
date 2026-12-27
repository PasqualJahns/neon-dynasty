import type { GameState, Colony } from '../types/game';
import {
  GOODS,
  DEPOT_COST,
  DEPOT_UPGRADE_COST,
  getDepotCapacity,
  getDepotUsed,
} from '../data/gameData';

export const storeGoodAction = (
  state: GameState,
  colony: Colony,
  goodId: string,
  amount: number = 1,
): Partial<GameState> | null => {
  const cap = getDepotCapacity(state.depotLevels[state.locationId] || 0);
  if (cap === 0) return null;

  const used = getDepotUsed(state.depots[state.locationId]);
  if (used + amount > cap) return null;
  if ((state.cargo[goodId] || 0) < amount) return null;

  const depot = { ...(state.depots[state.locationId] || {}) };
  depot[goodId] = (depot[goodId] || 0) + amount;

  const goodName = GOODS.find((g) => g.id === goodId)?.name || goodId;

  return {
    cargo: { ...state.cargo, [goodId]: (state.cargo[goodId] || 0) - amount },
    depots: { ...state.depots, [state.locationId]: depot },
    logs: [
      `[Monat ${state.turn}] ${amount}x ${goodName} ins Lagerhaus auf ${colony.name} eingelagert.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const takeGoodAction = (
  state: GameState,
  colony: Colony,
  goodId: string,
  amount: number = 1,
): Partial<GameState> | null => {
  const depot = state.depots[state.locationId] || {};
  if ((depot[goodId] || 0) < amount) return null;

  const usedCargo = Object.values(state.cargo).reduce((a: number, b: number) => a + b, 0);
  if (usedCargo + amount > state.cargoCap) return null;

  const newDepot = { ...depot };
  newDepot[goodId] = (newDepot[goodId] || 0) - amount;
  if (newDepot[goodId] <= 0) delete newDepot[goodId];

  const goodName = GOODS.find((g) => g.id === goodId)?.name || goodId;

  return {
    cargo: { ...state.cargo, [goodId]: (state.cargo[goodId] || 0) + amount },
    depots: { ...state.depots, [state.locationId]: newDepot },
    logs: [
      `[Monat ${state.turn}] ${amount}x ${goodName} vom Lagerhaus auf ${colony.name} an Bord genommen.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const upgradeDepotAction = (
  state: GameState,
  colony: Colony,
): Partial<GameState> | null => {
  const level = state.depotLevels[state.locationId] || 0;
  const cost = level === 0 ? DEPOT_COST : DEPOT_UPGRADE_COST;
  if (state.credits < cost) return null;

  return {
    credits: state.credits - cost,
    depotLevels: { ...state.depotLevels, [state.locationId]: level + 1 },
    logs: [
      `[Monat ${state.turn}] Lagerhaus auf ${colony.name} auf Stufe ${level + 1} erweitert!`,
      ...state.logs.slice(0, 14),
    ],
  };
};