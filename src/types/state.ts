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

/* ------------------------------------------------------------------ */
/*  Missionssystem                                                    */
/* ------------------------------------------------------------------ */
export type MissionStatus = 'available' | 'active' | 'completed' | 'failed';
export type MissionType = 'delivery' | 'smuggling' | 'espionage' | 'bounty' | 'sabotage';

export interface MissionRequirement {
  /** Zielware für Liefer-/Schmuggelmissionen */
  goodId?: string;
  /** Erforderliche Menge */
  amount?: number;
  /** Zielkolonie */
  colonyId?: string;
  /** Mindestreputation bei einer Faktion */
  minReputation?: Record<string, number>;
  /** Maximal erlaubtes Heat */
  maxHeat?: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: MissionType;
  status: MissionStatus;
  client: string;
  rewardCredits: number;
  rewardReputation?: Record<string, number>;
  deadlineTurn: number | null;
  startTurn: number;
  requirements: MissionRequirement;
  progress: Record<string, number>;
  failurePenalty?: {
    credits?: number;
    reputation?: number;
    heat?: number;
  };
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
  /* ------------------------------------------------------------------ */
  /*  Phase 6: Offworld / Korporations-Events                           */
  /* ------------------------------------------------------------------ */
  /** Aktueller Spielbereich: 'earth' (Sonnen-System) oder 'offworld' */
  currentRealm: 'earth' | 'offworld';
  /** Offworld-Kolonien im Besitz oder entdeckt */
  offworldColonies: Record<string, { turnDiscovered: number; level: number }>;
  /** Aktives globales Korporations-Event oder null */
  corporationEvent: {
    id: string;
    title: string;
    description: string;
    faction: 'tyrell' | 'wallace' | 'underworld';
    turnsLeft: number;
    priceModifier: Record<string, number>;
    heatPerTurn: number;
    reputationDelta: Record<string, number>;
    spawnChance: number;
    blockRepThreshold?: number;
  } | null;
  /** Spieler ist zu Offworld-Colonies emigriert (Spielende-Alternative) */
  emigrated: boolean;
  /** Sieg erreicht (Büro-Stufe 4 "Oberster Konzern-Gouverneur" gekauft) */
  victory: boolean;
  /** Turn, in dem der Sieg erreicht wurde */
  victoryAtTurn: number | null;
  /** Verfügbare, aktive, abgeschlossene und fehlgeschlagene Missionen */
  missions: Mission[];
  /* ------------------------------------------------------------------ */
  /*  Werbung (Fugger 2 Logik)                                          */
  /* ------------------------------------------------------------------ */
  /** Ob eine Werbekampagne aktuell läuft */ advertisingActive: boolean;
  /** Bis zu welchem Turn die Werbung gilt */ advertisingUntilTurn: number;
  /** Kolonie, in der die Werbung geschaltet wurde */ advertisingColonyId: string | null;
  /* ------------------------------------------------------------------ */
  /*  Hochzeit / Allianz (Fugger 2 Logik)                               */
  /* ------------------------------------------------------------------ */
  /** ID der Rivalen-Familie, mit der der Spieler verheiratet ist */ marriedTo: string | null;
  /** Turn der Hochzeit */ weddingTurn: number | null;
  /* ------------------------------------------------------------------ */
  /*  Gerichtsverhandlung (Fugger 2 Logik)                              */
  /* ------------------------------------------------------------------ */
  /** Ob ein Gerichtsprozess aktiv ist */ courtCaseActive: boolean;
  /** Bis zu welchem Turn gilt die Vorladung */ courtCaseUntilTurn: number;
  /** Schwere der Anklage: 'low' | 'medium' | 'high' */ courtCaseSeverity: 'low' | 'medium' | 'high';
  /** Engagierter Anwalt: 'none' | 'cheap' | 'expensive' | 'prestige' */ courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  /** Bereits vor Gericht erschienen / Urteil gefällt */ courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  /** Verhandlungsphase: 'idle' | 'negotiation' | 'verdict' */ courtCasePhase: 'idle' | 'negotiation' | 'verdict';
  /** Aktuelle Verhandlungsrunde (0-3) */ courtCaseRound: number;
  /** Angesammlter Einfluss: positiv = günstig, negativ = ungünstig */ courtCaseInfluence: number;
  /** Log der Verhandlungsentscheidungen */ courtCaseNegotiationLog: string[];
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