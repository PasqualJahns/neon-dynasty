import {
  CREW_WAGE_YEARLY,
  FACTORY_MAINTENANCE_YEARLY,
  CEO_MAX_AGE,
  AI_RIVALS,
  START_YEAR,
  DEPOT_BASE_CAPACITY,
  DEPOT_CAPACITY_PER_LEVEL,
} from './economy.js';

export const INITIAL_STATE = {
  turn: 1,
  credits: 1000000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 50,
  cargo: { he3: 5, ore: 0, synthBio: 0, synthWorkers: 0 },
  factories: {},
  ownedColonies: ['earth'],
  market: {},
  officeIdx: 0,
  age: 32,
  clones: 0,
  suspicion: 0,
  rivals: AI_RIVALS,
  depots: {},
  depotLevels: {},
  tutorial: { step: 0, completed: false, skipped: false },
  year: START_YEAR,
  showYearEndReport: false,
  crew: 4,
  reputation: 50,
  yearEndReports: [],
  production: {},
  productionPrices: {},
  ships: [],
  groundVehicles: [],
  atmosphericVehicles: [],
  habitations: [],
  logs: ['Willkommen bei Neon Dynasty. Dein Spielstand wird automatisch gespeichert.'],
};

export const STORAGE_KEY = 'neon_dynasty_save_v1';

export const getDepotCapacity = (level) => {
  if (level === 0) return 0;
  return DEPOT_BASE_CAPACITY + (level - 1) * DEPOT_CAPACITY_PER_LEVEL;
};

export const getDepotUsed = (depot) => {
  return Object.values(depot || {}).reduce((a, b) => a + b, 0);
};

export const processYearEnd = (prev) => {
  let credits = prev.credits;
  let debt = prev.debt;
  let suspicion = prev.suspicion;
  let reputation = prev.reputation || 50;
  const logs = [...prev.logs];
  const events = [];

  const factoryCount = Object.keys(prev.factories || {}).length;
  const crewCost = prev.crew * CREW_WAGE_YEARLY;
  const factoryCost = factoryCount * FACTORY_MAINTENANCE_YEARLY;
  const totalFixed = crewCost + factoryCost;
  credits -= totalFixed;
  events.push(`Fixkosten: Crew-Löhne –${crewCost} CR, Fabrik-Unterhalt –${factoryCost} CR (insgesamt –${totalFixed} CR)`);

  let insolvent = false;
  if (credits < 0) {
    insolvent = true;
    credits = 0;
    events.push('INSOLVENZ: Fixkosten nicht deckbar – der Schuldturm hat alle liquiden Mittel eingezogen.');
  }

  let age = prev.age + 1;

  let clones = prev.clones;
  let ceoDied = false;
  if (age >= CEO_MAX_AGE) {
    const deathChance = Math.min(0.85, 0.1 + (age - CEO_MAX_AGE) * 0.05);
    if (Math.random() < deathChance) {
      ceoDied = true;
      if (clones > 0) {
        clones--;
        age = 30;
        events.push('Der CEO ist verstorben. Ein Reserve-Klon übernimmt die Führung (Alter zurückgesetzt auf 30).');
      } else {
        events.push('Der CEO ist verstorben. Ohne Erbe wurde die Dynastie liquidiert.');
        credits = 0;
      }
    }
  }

  const rivalVotes = Math.floor(Math.random() * 3);
  const electionWon = prev.officeIdx >= 3 || rivalVotes === 0;
  let electionText = '';
  if (electionWon) {
    reputation = Math.min(100, reputation + 5);
    credits += 5000;
    electionText = 'Konzernratswahl: Du behältst die Mehrheit. +5 Reputation, +5.000 CR Wahlkampfspenden.';
  } else {
    reputation = Math.max(0, reputation - 10);
    electionText = 'Konzernratswahl: Ein rivalisierendes Syndikat hat die Mehrheit gewonnen. –10 Reputation.';
  }
  events.push(electionText);

  let courtText = '';
  let courtDelta = 0;
  let courtRep = 0;
  if (suspicion > 60) {
    courtDelta = -3000;
    courtRep = -5;
    courtText = 'Gerichtsprozess: Bio-Polizei-Anklage. –3.000 CR Strafe, –5 Reputation.';
  } else if (suspicion > 30) {
    courtDelta = -1000;
    courtRep = -2;
    courtText = 'Gerichtsprozess: Vergleich vor dem Konzernhof. –1.000 CR, –2 Reputation.';
  } else {
    courtText = 'Gerichtsprozess: Keine Anklage. Du kommst frei heraus.';
  }
  credits += courtDelta;
  reputation = Math.max(0, Math.min(100, reputation + courtRep));
  suspicion = Math.max(0, Math.min(100, suspicion - 10));
  events.push(courtText);

  const report = {
    year: prev.year,
    turn: prev.turn,
    credits,
    debt,
    events,
    insolvent,
    ceoDied,
  };

  return {
    ...prev,
    year: prev.year + 1,
    age,
    credits: Math.max(0, credits),
    debt,
    clones,
    suspicion,
    reputation,
    yearEndReports: [...(prev.yearEndReports || []), report],
    logs: [`[Jahresabschluss ${prev.year}] ${events.join(' | ')}`, ...prev.logs.slice(0, 14)],
  };
};