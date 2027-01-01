import { GameState, ProductionGood } from '../types/game';
import { COLONIES } from './colonies';
import { PRODUCTION_GOODS } from './goods';
import {
  CREW_WAGE_YEARLY,
  FACTORY_MAINTENANCE_YEARLY,
  CEO_MAX_AGE,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
} from './constants';
import { startCourtCase } from '../services/courtActions';

const officeBonusMap: Record<number, number> = { 0: 1.00, 1: 1.05, 2: 1.10, 3: 1.15, 4: 1.20 };

/**
 * Simuliert Produktion fuer ein einzelnes Quartal.
 * Gibt aktualisierte Credits, Cargo, Production, ProductionPrices zurueck.
 */
const simulateQuarter = (
  state: GameState,
  credits: number,
  cargo: Record<string, number>,
  production: Record<string, { replicants: number; sectors: number }>,
  prices: Record<string, number>,
  officeIdx: number | undefined,
  locationId: string | null,
  colonies: any[],
): { credits: number; cargo: Record<string, number>; production: Record<string, { replicants: number; sectors: number }>; prices: Record<string, number>; costs: number; produced: string[] } => {
  let totalCosts = 0;
  const summary: string[] = [];
  const nextProduction = { ...production };
  const nextPrices = { ...prices };
  const nextCargo = { ...cargo };

  const currentColony = colonies.find((c: any) => c.id === locationId);
  const officeBonus = officeBonusMap[officeIdx ?? 0] ?? 1.00;

  PRODUCTION_GOODS.forEach((good: ProductionGood) => {
    const cur = nextProduction[good.id] || {
      replicants: (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id] || 0,
      sectors: (PRODUCTION_DEFAULT_SECTORS as any)[good.id] || 0,
    };
    const maxCapacity = cur.sectors * (good.idealRatio ?? 10);
    const effectiveWorkers = Math.min(cur.replicants, maxCapacity);
    const unitsRaw = Math.floor(effectiveWorkers * good.baseRate);

    const goodColonyBonus = currentColony
      ? (currentColony.mainProduction || []).includes(good.icon)
        ? 1.25
        : 1.0
      : 1.0;
    const units = Math.floor(unitsRaw * goodColonyBonus * officeBonus);

    const cost = cur.replicants * REPLICANT_WAGE + cur.sectors * SECTOR_COST;
    totalCosts += cost;

    if (units > 0) {
      const used = Object.values(nextCargo).reduce((a: number, b: number) => a + b, 0);
      const space = Math.max(0, state.cargoCap || 50 - used);
      const add = Math.min(units, space);
      nextCargo[good.id] = (nextCargo[good.id] || 0) + add;
      summary.push(`+${add} ${good.name}`);
    }

    const delta = Math.floor(Math.random() * 5) - 2;
    nextPrices[good.id] = Math.max(3, (nextPrices[good.id] || good.basePrice) + delta);
  });

  return { credits: credits - totalCosts, cargo: nextCargo, production: nextProduction, prices: nextPrices, costs: totalCosts, produced: summary };
};

export const processYearEnd = (prev: GameState): GameState => {
  let credits = prev.credits;
  let debt = prev.debt;
  let suspicion = prev.suspicion;
  let reputation = prev.reputation || 50;
  const events: string[] = [];

  // --- Jahresproduktion: 4 Quartale nachholen ---
  let yearProduction = { ...(prev.production || {}) };
  let yearPrices = { ...(prev.productionPrices || {}) };
  let yearCargo = { ...(prev.cargo || {}) };
  let yearCredits = credits;
  let yearTotalCosts = 0;
  const yearSummary: string[] = [];

  const colonies: any[] = COLONIES || [];
  for (let q = 0; q < 4; q++) {
    const result = simulateQuarter(
      prev,
      yearCredits,
      yearCargo,
      yearProduction,
      yearPrices,
      prev.officeIdx,
      prev.locationId,
      colonies,
    );
    yearCredits = result.credits;
    yearCargo = result.cargo;
    yearProduction = result.production;
    yearPrices = result.prices;
    yearTotalCosts += result.costs;
    if (result.produced.length > 0) {
      yearSummary.push(...result.produced);
    }
  }

  credits = yearCredits;

  const factoryCount = Object.keys(prev.factories || {}).length;
  const crewCost = prev.crew * CREW_WAGE_YEARLY;
  const factoryCost = factoryCount * FACTORY_MAINTENANCE_YEARLY;
  const totalFixed = crewCost + factoryCost;
  credits -= (yearTotalCosts + totalFixed);

  const prodText = yearSummary.length > 0
    ? `Jahresproduktion: ${yearSummary.join(', ')} | Kosten: –${yearTotalCosts.toLocaleString('de-DE')} CR.`
    : 'Jahresproduktion: Keine Produktion.';
  events.push(`${prodText} Fixkosten: Crew-LÃ¶hne â€“${crewCost} CR, Fabrik-Unterhalt â€“${factoryCost} CR (insgesamt â€“${totalFixed} CR)`);

  let insolvent = false;
  if (credits < 0) {
    insolvent = true;
    credits = 0;
    events.push('INSOLVENZ: Fixkosten nicht deckbar â€“ der Schuldturm hat alle liquiden Mittel eingezogen.');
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
        events.push('Der CEO ist verstorben. Ein Reserve-Klon Ã¼bernimmt die FÃ¼hrung (Alter zurÃ¼ckgesetzt auf 30).');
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
    electionText = 'Konzernratswahl: Du behÃ¤ltst die Mehrheit. +5 Reputation, +5.000 CR Wahlkampfspenden.';
  } else {
    reputation = Math.max(0, reputation - 10);
    electionText = 'Konzernratswahl: Ein rivalisierendes Syndikat hat die Mehrheit gewonnen. â€“10 Reputation.';
  }
  events.push(electionText);

  // Gerichtsprozess: Bei hohem Verdacht erhebt die Bio-Polizei Anklage (interaktiv, GDD 3.27)
  let courtText = 'Gerichtsprozess: Keine Anklage. Du kommst frei heraus.';
  let courtUpdate: Partial<GameState> | null = null;
  if (prev.courtCaseActive) {
    courtText = 'Gerichtsprozess: Laufendes Verfahren wird fortgesetzt.';
  } else if (suspicion > 60) {
    courtUpdate = startCourtCase({ ...prev, credits, reputation, suspicion } as GameState, 'high');
    courtText = 'Gerichtsprozess: Die Bio-Polizei erhebt Anklage - schwere Vorladung erhalten!';
  } else if (suspicion > 40) {
    courtUpdate = startCourtCase({ ...prev, credits, reputation, suspicion } as GameState, 'medium');
    courtText = 'Gerichtsprozess: Die Bio-Polizei erhebt Anklage - mittlere Vorladung erhalten!';
  }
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
    ...(courtUpdate || {}),
    year: prev.year + 1,
    age,
    credits: Math.max(0, credits),
    cargo: yearCargo,
    production: yearProduction,
    productionPrices: yearPrices,
    debt,
    clones,
    suspicion,
    reputation,
    yearEndReports: [...(prev.yearEndReports || []), report],
    logs: [...(courtUpdate?.logs || []), `[Jahresabschluss ${prev.year}] ${events.join(' | ')}`, ...prev.logs.slice(0, 14)],
  };
};