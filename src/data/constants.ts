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
export const HIGHSCORE_KEY = 'neon_dynasty_highscore_v1';
export const OFFICE_VICTORY_LEVEL = 4;

// Balancing: Wirtschaft & Kosten
export const FACTORY_COST = 12000;
export const CARGO_EXPANSION_COST = 8000;
export const CREDIT_LOAN_AMOUNT = 15000;
export const CREDIT_INTEREST_RATE = 0.05;
export const CREDIT_LOAN_DUE_TURNS = 12;
export const SABOTAGE_COST = 5000;
export const SABOTAGE_PENALTY = 9000;
export const CLONE_COST = 20000;

/**
 * Fabrik-Baukosten skalieren mit dem Kolonie-Risiko (Fugger-Parity):
 * risikoreiche Grenzkolonien sind teurer zu erschließen,
 * sichere Kernkolonien bleiben beim Basispreis.
 */
export const FACTORY_RISK_MULTIPLIER: Record<string, number> = {
  low: 1.0,
  medium: 1.2,
  high: 1.4,
};

export const getFactoryCost = (colonyRisk: string): number => {
  const multiplier = FACTORY_RISK_MULTIPLIER[colonyRisk] ?? 1.0;
  return Math.round((FACTORY_COST * multiplier) / 100) * 100;
};

// Fugger 2: Erntezyklus / saisonale Preis-Modi (alle 48 Turns = 1 Jahr, 4 Saisons à 12 Turns)
export const SEASONS = ['frühling', 'sommer', 'herbst', 'winter'] as const;
export const SEASON_TURNS = 12;
export const SEASONAL_CATEGORY_MODIFIERS: Record<string, Record<string, number>> = {
  frühling: {},
  sommer: { 'Grundnahrung': 1.10, 'Rohstoff': 1.05 },
  herbst: { 'Grundnahrung': 0.80, 'Genussmittel': 0.85 },
  winter: { 'Grundnahrung': 1.25, 'Rohstoff': 1.10 },
};
export const getCurrentSeason = (turn: number): string => {
  const idx = Math.floor(((turn - 1) % 48) / SEASON_TURNS);
  return SEASONS[idx] ?? 'frühling';
};

export const getDepotCapacity = (level: number): number => {
  if (level === 0) return 0;
  return DEPOT_BASE_CAPACITY + (level - 1) * DEPOT_CAPACITY_PER_LEVEL;
};

export const getDepotUsed = (depot: Record<string, number> | undefined): number => {
  return Object.values(depot || {}).reduce((a: number, b: number) => a + b, 0);
};