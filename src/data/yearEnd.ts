import { GameState } from '../types/game';
import { CREW_WAGE_YEARLY, FACTORY_MAINTENANCE_YEARLY, CEO_MAX_AGE } from './constants';

export const processYearEnd = (prev: GameState): GameState => {
  let credits = prev.credits;
  let debt = prev.debt;
  let suspicion = prev.suspicion;
  let reputation = prev.reputation || 50;
  const events: string[] = [];

  const factoryCount = Object.keys(prev.factories || {}).length;
  const crewCost = prev.crew * CREW_WAGE_YEARLY;
  const factoryCost = factoryCount * FACTORY_MAINTENANCE_YEARLY;
  const totalFixed = crewCost + factoryCost;
  credits -= totalFixed;
  events.push(`Fixkosten: Crew-LÃ¶hne â€“${crewCost} CR, Fabrik-Unterhalt â€“${factoryCost} CR (insgesamt â€“${totalFixed} CR)`);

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

  let courtText = '';
  let courtDelta = 0;
  let courtRep = 0;
  if (suspicion > 60) {
    courtDelta = -3000;
    courtRep = -5;
    courtText = 'Gerichtsprozess: Bio-Polizei-Anklage. â€“3.000 CR Strafe, â€“5 Reputation.';
  } else if (suspicion > 30) {
    courtDelta = -1000;
    courtRep = -2;
    courtText = 'Gerichtsprozess: Vergleich vor dem Konzernhof. â€“1.000 CR, â€“2 Reputation.';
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