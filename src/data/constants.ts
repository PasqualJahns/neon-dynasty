export const DEPOT_COST = 8000;
export const DEPOT_UPGRADE_COST = 5000;
export const DEPOT_BASE_CAPACITY = 25;
export const DEPOT_CAPACITY_PER_LEVEL = 25;

export const YEAR_END_MONTH = 12;
export const START_YEAR = 2147;
export const CREW_WAGE_YEARLY = 1000;
export const FACTORY_MAINTENANCE_YEARLY = 2500;
export const CEO_MAX_AGE = 75;

export const PRODUCTION_DEFAULT_REPLICANTS = {
  korn: 40,
  garn: 20,
  fleisch: 15,
  chem: 0,
  chips: 0,
  kyber: 0,
};

export const PRODUCTION_DEFAULT_SECTORS = {
  korn: 5,
  garn: 3,
  fleisch: 2,
  chem: 1,
  chips: 1,
  kyber: 1,
};

export const MAX_REPLICANTS = 200;
export const MAX_SECTORS = 99;
export const REPLICANT_WAGE = 12;
export const SECTOR_COST = 45;
export const QUARTER_MONTHS = 3;

export const STORAGE_KEY = 'neon_dynasty_save_v1';

export const getDepotCapacity = (level: number): number => {
  if (level === 0) return 0;
  return DEPOT_BASE_CAPACITY + (level - 1) * DEPOT_CAPACITY_PER_LEVEL;
};

export const getDepotUsed = (depot: Record<string, number> | undefined): number => {
  return Object.values(depot || {}).reduce((a: number, b: number) => a + b, 0);
};