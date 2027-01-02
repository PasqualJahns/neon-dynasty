import type { GameState, Colony, Good } from '../types/game';
import {
  COLONIES,
  PRODUCTION_GOODS,
  isMainProduct,
  isDesiredGood,
  SEASONAL_CATEGORY_MODIFIERS,
  getCurrentSeason,
} from '../data/gameData';
import { ADVERTISE_PRICE_BONUS } from './advertisingActions';

export const getPrice = (
  state: GameState,
  colony: Colony,
  good: Good,
): number => {
  const { turn, officeIdx, rivals, market } = state;
  const mod = colony.modifiers[good.id] || 1;
  const rivalPressure = rivals.filter((r) => r.location === colony.id).length * 0.05;
  const wave = Math.sin((turn + colony.name.length) * 0.7) * 0.12;
  const officeBonus = officeIdx >= 2 ? 0.92 : 1;
  const marketPressure = market[colony.id]?.[good.id] || 0;
  let specialtyFactor = 1;
  if (good.tier && isMainProduct(colony.id, good.id)) specialtyFactor *= 0.75;
  if (isDesiredGood(colony.id, good.id)) specialtyFactor *= 1.4;
  const season = getCurrentSeason(turn);
  const seasonalMod = SEASONAL_CATEGORY_MODIFIERS[season]?.[good.category] ?? 1;
  const minPrice = Math.max(1, Math.round(good.basePrice * 0.25));
  return Math.max(
    minPrice,
    Math.round(
      good.basePrice *
        mod *
        (1 + wave + rivalPressure + marketPressure) *
        officeBonus *
        specialtyFactor *
        seasonalMod,
    ),
  );
};

export const buyAction = (
  state: GameState,
  colony: Colony,
  good: Good,
  amount: number = 1,
): Partial<GameState> | null => {
  const price = getPrice(state, colony, good) * amount;
  if (state.credits < price) return null;

  const usedCargo = Object.values(state.cargo).reduce((a: number, b: number) => a + b, 0);
  if (usedCargo + amount > state.cargoCap) return null;

  const marketPressure = state.market[state.locationId]?.[good.id] || 0;
  const newPressure = Math.min(1.0, marketPressure + amount * good.marketSensitivity);

  return {
    credits: state.credits - price,
    cargo: { ...state.cargo, [good.id]: (state.cargo[good.id] || 0) + amount },
    market: {
      ...state.market,
      [state.locationId]: {
        ...state.market[state.locationId],
        [good.id]: newPressure,
      },
    },
    logs: [
      `[Monat ${state.turn}] ${amount}x ${good.name} auf ${colony.name} gekauft. Marktdruck gestiegen.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const sellAction = (
  state: GameState,
  colony: Colony,
  good: Good,
  amount: number = 1,
): Partial<GameState> | null => {
  if ((state.cargo[good.id] || 0) < amount) return null;

  const isAdvertised =
    state.advertisingActive &&
    state.advertisingUntilTurn > (state.turn || 0) &&
    state.advertisingColonyId === state.locationId;
  const advertiseBonus = isAdvertised ? 1 + ADVERTISE_PRICE_BONUS : 1;
  const bonus = (state.officeIdx >= 2 ? 1.15 : 1) * advertiseBonus;
  const revenue = Math.round(getPrice(state, colony, good) * amount * bonus);
  const marketPressure = state.market[state.locationId]?.[good.id] || 0;
  const newPressure = Math.max(-0.5, marketPressure - amount * good.marketSensitivity);

  return {
    credits: state.credits + revenue,
    cargo: { ...state.cargo, [good.id]: (state.cargo[good.id] || 0) - amount },
    market: {
      ...state.market,
      [state.locationId]: {
        ...state.market[state.locationId],
        [good.id]: newPressure,
      },
    },
    logs: [
      `[Monat ${state.turn}] ${amount}x ${good.name} auf ${colony.name} verkauft. Marktdruck gesunken.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const sellToColonyAction = (
  state: GameState,
  goodId: string,
  amount: number,
  targetColonyId: string,
): Partial<GameState> | null => {
  const targetColony = COLONIES.find((c) => c.id === targetColonyId);
  if (!targetColony) return null;
  if ((state.cargo[goodId] || 0) < amount) return null;

  const good = PRODUCTION_GOODS.find((g) => g.id === goodId);
  if (!good) return null;

  const isDesired = (targetColony.desiredGoods || []).includes(good.icon || good.name);
  const isMain = (targetColony.mainProduction || []).includes(good.icon || good.name);
  let modifier = 1.0;
  if (isDesired) modifier = 1.5;
  else if (isMain) modifier = 0.7;

  const bonus = state.officeIdx >= 2 ? 1.15 : 1;
  const revenue = Math.round(good.basePrice * amount * modifier * bonus);

  const newCargo = { ...state.cargo };
  newCargo[goodId] = (newCargo[goodId] || 0) - amount;

  return {
    credits: state.credits + revenue,
    cargo: newCargo,
    logs: [
      `[Monat ${state.turn}] ${amount}x ${good.name} per Fernverkauf nach ${targetColony.name} verkauft (+${Math.round(
        (modifier - 1) * 100,
      )}% Preisanpassung).`,
      ...state.logs.slice(0, 14),
    ],
  };
};