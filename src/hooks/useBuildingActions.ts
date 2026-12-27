import { useCallback } from 'react';
import { COLONIES, isMainProduct, isDesiredGood } from '../data/gameData';
import type { GameState, Colony, Good, Updater } from '../types/game';

export const useBuildingActions = (
  gameState: GameState,
  _updateState: (updater: Updater<GameState>) => void,
  _addLog: (message: string) => void
) => {
  const { turn, officeIdx, rivals, market, locationId, cargo } = gameState;
  const usedCargo = Object.values(cargo).reduce((a, b) => a + b, 0);
  const currentColony = COLONIES.find((c) => c.id === locationId) || COLONIES[0];

  const getPrice = useCallback((colony: Colony, good: Good) => {
    const mod = colony.modifiers[good.id] || 1;
    const rivalPressure = rivals.filter((r) => r.location === colony.id).length * 0.05;
    const wave = Math.sin((turn + colony.name.length) * 0.7) * 0.12;
    const officeBonus = officeIdx >= 2 ? 0.92 : 1;
    const marketPressure = market[colony.id]?.[good.id] || 0;
    let specialtyFactor = 1;
    if (good.tier && isMainProduct(colony.id, good.id)) specialtyFactor *= 0.75;
    if (isDesiredGood(colony.id, good.id)) specialtyFactor *= 1.4;
    return Math.max(25, Math.round(good.basePrice * mod * (1 + wave + rivalPressure + marketPressure) * officeBonus * specialtyFactor));
  }, [turn, rivals, market, officeIdx]);

  return { usedCargo, currentColony, getPrice };
};