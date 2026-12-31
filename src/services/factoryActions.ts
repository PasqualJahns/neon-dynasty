import type { GameState, Colony } from '../types/game';
import { FACTORY_COST, CARGO_EXPANSION_COST } from '../data/constants';

export const buildFactoryAction = (
  state: GameState,
  colony: Colony,
  goodId: string,
): Partial<GameState> | null => {
  const cost = FACTORY_COST;
  if (state.credits < cost) return null;

  return {
    credits: state.credits - cost,
    factories: { ...state.factories, [state.locationId]: goodId },
    logs: [
      `[Monat ${state.turn}] Neue Produktionsanlage auf ${colony.name} errichtet!`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const expandCargoCapAction = (state: GameState): Partial<GameState> | null => {
  const cost = CARGO_EXPANSION_COST;
  if (state.credits < cost) return null;

  return {
    credits: state.credits - cost,
    cargoCap: state.cargoCap + 25,
    logs: [
      `[Monat ${state.turn}] Frachtraum um 25 Einheiten vergrößert!`,
      ...state.logs.slice(0, 14),
    ],
  };
};