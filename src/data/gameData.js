// Re-Exporte aus aufgeteilten Modulen (AbwÃ¤rtskompatibilitÃ¤t)
export {
  GOODS,
  COLONIES,
  TRADE_TIERS,
  TRADE_GOODS,
  COLONY_REGIONS,
  COLONY_GOODS_DISTRIBUTION,
  getAvailableGoods,
  getMainProduct,
  getDesiredGoods,
  isMainProduct,
  isDesiredGood,
} from './goods.js';

export {
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  MAX_REPLICANTS,
  MAX_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
  QUARTER_MONTHS,
  OFFICES,
} from './production.js';

export {
  DEPOT_COST,
  DEPOT_UPGRADE_COST,
  DEPOT_BASE_CAPACITY,
  DEPOT_CAPACITY_PER_LEVEL,
  YEAR_END_MONTH,
  START_YEAR,
  CREW_WAGE_YEARLY,
  FACTORY_MAINTENANCE_YEARLY,
  CEO_MAX_AGE,
  AI_RIVALS,
  NOIR_EVENTS,
  TUTORIAL_STEPS,
} from './economy.js';

export {
  INITIAL_STATE,
  STORAGE_KEY,
  getDepotCapacity,
  getDepotUsed,
  processYearEnd,
} from './state.js';

export {
  SEASONS,
  SEASON_TURNS,
  SEASONAL_CATEGORY_MODIFIERS,
  getCurrentSeason,
} from './constants.js';
