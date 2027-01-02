// ============================================================
// Neon Dynasty – TypeScript Interfaces
// ============================================================

/* ------------------------------------------------------------------ */
/*  Waren / Goods                                                     */
/* ------------------------------------------------------------------ */

export interface Good {
  id: string;
  name: string;
  basePrice: number;
  category: string;
  marketSensitivity: number;
  recipe?: Record<string, number>; // nur bei veredelten Waren (z. B. Synth-Bio)
}

export interface ProductionGood {
  id: string;
  name: string;
  icon: string;
  basePrice: number;
  baseRate: number; // Einheiten pro Replikant & Quartal
}

export interface TradeGood {
  id: string;
  name: string;
  tier: 'I' | 'II' | 'III';
  category: string;
  basePrice: number;
  marketSensitivity: number;
}

/* ------------------------------------------------------------------ */
/*  Kolonien                                                          */
/* ------------------------------------------------------------------ */

export interface Colony {
  id: string;
  name: string;
  x: number;
  y: number;
  risk: string;
  desc: string;
  modifiers: Record<string, number>;
  connections: string[];
  population: number;
  wealth: number;
  taxRate: string;
  wageLevel: string;
  disaster: string;
  mainProduction: string[];
  desiredGoods: string[];
  buyCost: number;
}

/* ------------------------------------------------------------------ */
/*  Spielzustand (GameState)                                          */
/* ------------------------------------------------------------------ */

export interface Cargo {
  [goodId: string]: number;
}

export interface Factory {
  [colonyId: string]: string; // colonyId -> productionGoodId
}

export interface ProductionSettings {
  replicants: number;
  sectors: number;
}

export interface Production {
  [goodId: string]: ProductionSettings;
}

export interface ProductionPrices {
  [goodId: string]: number;
}

export interface Depot {
  [goodId: string]: number;
}

export interface DepotLevels {
  [colonyId: string]: number;
}

export interface Rival {
  id: string;
  name: string;
  credits: number;
  location: string;
  reputation: number;
}

export interface Tutorial {
  step: number;
  completed: boolean;
  skipped: boolean;
}

export interface YearEndReport {
  year: number;
  turn: number;
  credits: number;
  debt: number;
  events: string[];
  insolvent: boolean;
  ceoDied: boolean;
}

export interface NoirEvent {
  id: string;
  title: string;
  text: string;
  choices: NoirEventChoice[];
}

export interface NoirEventChoice {
  label: string;
  creditDelta?: number;
  repDelta?: number;
  risk?: boolean;
  winCredits?: number;
  loseCredits?: number;
  logWin?: string;
  logLose?: string;
  log?: string;
}

export interface GameState {
  turn: number;
  credits: number;
  debt: number;
  locationId: string;
  cargoCap: number;
  cargo: Cargo;
  factories: Factory;
  ownedColonies: string[];
  market: Record<string, Record<string, number>>; // colonyId -> goodId -> pressure
  officeIdx: number;
  age: number;
  clones: number;
  suspicion: number;
  reputation: number;
  rivals: Rival[];
  depots: Record<string, Depot>; // colonyId -> depot goods
  depotLevels: DepotLevels;
  tutorial: Tutorial;
  year: number;
  showYearEndReport: boolean;
  crew: number;
  yearEndReports: YearEndReport[];
  production: Production;
  productionPrices: ProductionPrices;
  logs: string[];
}

/* ------------------------------------------------------------------ */
/*  UI-Komponente Props (Beispiele)                                   */
/* ------------------------------------------------------------------ */

export interface ProductionMenuProps {
  gameState: GameState;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  handleSellToColony?: (goodId: string, amount: number, targetColonyId: string) => void;
  COLONIES?: Colony[];
}

export interface BuildingButton {
  id: string;
  name: string;
  position: string;
  x: number;
  y: number;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}

/* ------------------------------------------------------------------ */
/*  Hilfstypen                                                        */
/* ------------------------------------------------------------------ */

export type Updater<T> = Partial<T> | ((prev: T) => Partial<T>);