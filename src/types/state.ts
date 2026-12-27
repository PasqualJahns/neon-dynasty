import type { Rival, Ship, GroundVehicle, AtmosphericVehicle, Habitation } from './fleet';
import type { NoirEvent } from './game';

/* ------------------------------------------------------------------ */
/*  Syndikat: Mitarbeiter                                             */
/* ------------------------------------------------------------------ */
export type EmployeeRole = 'trader' | 'spy' | 'smuggler' | 'bodyguard' | 'technician';

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  hireCost: number;
  wagePerTurn: number;
  discretion: number; // 0-100, reduziert Heat bei Schwarzmarkt-Handel
  combat: number;     // 0-100, schützt bei Razzien und Sabotage
  trade: number;      // 0-100, bessere Kauf-/Verkaufspreise
  tech: number;       // 0-100, Fabrik-Effizienz und Unterhalt
  hiredAt: number;    // Turn des Einstellungszeitpunkts
}

export interface Cargo {
  [goodId: string]: number;
}

export interface Factory {
  [colonyId: string]: string;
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

export interface YearEndReport {
  year: number;
  turn: number;
  credits: number;
  debt: number;
  events: string[];
  insolvent: boolean;
  ceoDied: boolean;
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
  market: Record<string, Record<string, number>>;
  officeIdx: number;
  age: number;
  clones: number;
  suspicion: number;
  reputation: number;
  /** Versteckter Exposure-Wert; steigt bei jedem Schwarzmarkt-Handel */
  blackMarketExposure: number;
  /** Turn bis zu dem der Schwarzmarkt gesperrt bleibt (0 = nicht gesperrt) */
  blackMarketClosedUntil: number;
  /** Aktuelle Tageszeit; beeinflusst später Polizeipräsenz und Markt-Öffnung */
  timeOfDay: 'day' | 'night';
  /** Ermittlungs-Level 0-100; steigt bei illegalen Aktionen, sinkt langsam mit Zeit */
  heat: number;
  /** Reputation pro Faktion (police, tyrell, wallace, underworld, citizens) */
  factionReputation: Record<string, number>;
  /** Ausstehende Kreditsumme */
  loanAmount: number;
  /** Zinssatz pro Turn (z. B. 0.05 = 5 %) */
  loanInterestRate: number;
  /** Turn bis zur fälligen Rückzahlung (null = keine Frist) */
  loanDueTurn: number | null;
  /** Aktienbesitz: goodId -> { amount, avgPrice } */
  stocks: Record<string, { amount: number; avgPrice: number }>;
  /** Aktienkurse pro Korporation */
  stockPrices: Record<string, number>;
  rivals: Rival[];
  depots: Record<string, Depot>;
  depotLevels: DepotLevels;
  tutorial: Tutorial;
  year: number;
  showYearEndReport: boolean;
  crew: number;
  yearEndReports: YearEndReport[];
  production: Production;
  productionPrices: ProductionPrices;
  ships: Ship[];
  groundVehicles: GroundVehicle[];
  atmosphericVehicles: AtmosphericVehicle[];
  habitations: Habitation[];
  /** Angestellte Syndikats-Mitarbeiter mit Rollen und Gehältern */
  employees: Employee[];
  /** Maximale Mitarbeiter-Anzahl (skaliert mit Büro-Stufe) */
  employeeSlots: number;
  /** Eigene Niederlassungen pro Kolonie */
  branchOffices: Record<string, { turnOpened: number; level: number }>;
  logs: string[];
  activeEvent: NoirEvent | null;
  eventHistory: string[];
  /* ------------------------------------------------------------------ */
  /*  Blade Runner: Wetter                                              */
  /* ------------------------------------------------------------------ */
  /** Aktuelles Wetter: beeinflusst Reiserisiko, Sichtbarkeit, Markt */
  weather: 'clear' | 'acidRain' | 'smog' | 'darkness';
  /** Wie viele Turns das aktuelle Wetter noch anhält */
  weatherTurns: number;
  /* ------------------------------------------------------------------ */
  /*  Blade Runner: Voight-Kampff / Replicant-Status                    */
  /* ------------------------------------------------------------------ */
  /** Pro Mitarbeiter: 'human' | 'replicant' | 'unknown' */
  employeeReplicantStatus: Record<string, 'human' | 'replicant' | 'unknown'>;
  /* ------------------------------------------------------------------ */
  /*  Blade Runner: Spinner / Flugfahrzeug-Upgrades                     */
  /* ------------------------------------------------------------------ */
  /** Spinner-Upgrades: Treffsicherheit, Frachtkapazität, Tarnung */
  spinnerUpgrades: { fuelEfficiency: number; cargoCapacity: number; stealth: number };
  /* ------------------------------------------------------------------ */
  /*  Blade Runner: Replicant-Jagd (Kopfgeld)                           */
  /* ------------------------------------------------------------------ */
  /** Aktive Kopfgeld-Mission oder null */
  activeReplicantHunt: { targetId: string; targetName: string; reward: number; deadline: number; colonyId: string } | null;
  /** Gesammelte Kopfgeld-Belohnungen insgesamt */
  replicantBountiesCollected: number;
}

export interface Tutorial {
  step: number;
  completed: boolean;
  skipped: boolean;
}

export interface TutorialStep {
  id: string;
  title: string;
  text: string;
  hint: string;
  check?: (state: GameState) => boolean;
  final?: boolean;
}