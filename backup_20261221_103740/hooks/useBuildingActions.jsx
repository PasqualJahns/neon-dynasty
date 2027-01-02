import { useCallback } from 'react';
import { 
  GOODS, COLONIES, OFFICES, NOIR_EVENTS, 
  DEPOT_COST, DEPOT_UPGRADE_COST, DEPOT_BASE_CAPACITY, DEPOT_CAPACITY_PER_LEVEL,
  YEAR_END_MONTH, CREW_WAGE_YEARLY, FACTORY_MAINTENANCE_YEARLY, CEO_MAX_AGE,
  processYearEnd, TRADE_TIERS, TRADE_GOODS, COLONY_GOODS_DISTRIBUTION,
  PRODUCTION_DEFAULT_REPLICANTS, PRODUCTION_DEFAULT_SECTORS, MAX_REPLICANTS,
  MAX_SECTORS, REPLICANT_WAGE, SECTOR_COST, getAvailableGoods,
  getMainProduct, getDesiredGoods, isMainProduct, isDesiredGood
} from '../data/gameData';
import { sound } from '../utils/soundEngine';

export const useBuildingActions = (gameState, updateState, addLog) => {
  const { 
    turn, credits, debt, locationId, cargoCap, cargo, factories, 
    ownedColonies, officeIdx, age, clones, suspicion, rivals, market, 
    depots, depotLevels 
  } = gameState;

  const usedCargo = Object.values(cargo).reduce((a, b) => a + b, 0);
  const currentColony = COLONIES.find((c) => c.id === locationId) || COLONIES[0];

  const getPrice = useCallback((colony, good) => {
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