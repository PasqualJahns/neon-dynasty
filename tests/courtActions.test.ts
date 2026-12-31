import { describe, it, expect } from 'vitest';
import {
  startCourtCase,
  hireLawyer,
  deliverVerdict,
  pleadGuilty,
  beginCourtNegotiation,
  negotiateCourtCase,
  concludeCourtNegotiation,
} from '../src/services/courtActions';
import type { GameState } from '../src/types/state';

const baseState: GameState = {
  turn: 1,
  credits: 100000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 50,
  cargo: { he3: 10, ore: 5 },
  factories: {},
  ownedColonies: ['earth'],
  market: {},
  officeIdx: 0,
  age: 32,
  clones: 0,
  suspicion: 0,
  reputation: 50,
  blackMarketExposure: 0,
  blackMarketClosedUntil: 0,
  timeOfDay: 'day',
  heat: 0,
  factionReputation: { police: 50, tyrell: 50, wallace: 50, underworld: 30, citizens: 50 },
  loanAmount: 0,
  loanInterestRate: 0.05,
  loanDueTurn: null,
  stocks: {},
  stockPrices: { tyrell: 100, wallace: 100, underworld: 50 },
  rivals: [],
  depots: {},
  depotLevels: {},
  tutorial: { step: 0, completed: false, skipped: false },
  year: 2090,
  showYearEndReport: false,
  crew: 4,
  yearEndReports: [],
  production: {},
  productionPrices: {},
  ships: [],
  groundVehicles: [],
  atmosphericVehicles: [],
  habitations: [],
  employees: [],
  employeeSlots: 2,
  branchOffices: {},
  weather: 'clear',
  weatherTurns: 0,
  employeeReplicantStatus: {},
  spinnerUpgrades: { fuelEfficiency: 0, cargoCapacity: 0, stealth: 0 },
  activeReplicantHunt: null,
  replicantBountiesCollected: 0,
  currentRealm: 'earth',
  offworldColonies: {},
  corporationEvent: null,
  emigrated: false,
  missions: [],
  logs: [],
  activeEvent: null,
  eventHistory: [],
  advertisingActive: false,
  advertisingUntilTurn: 0,
  advertisingColonyId: null,
  marriedTo: null,
  weddingTurn: null,
  courtCaseActive: false,
  courtCaseUntilTurn: 0,
  courtCaseSeverity: 'low',
  courtCaseLawyer: 'none',
  courtCaseVerdict: 'none',
  courtCasePhase: 'idle',
  courtCaseRound: 0,
  courtCaseInfluence: 0,
  courtCaseNegotiationLog: [],
};

describe('startCourtCase', () => {
  it('startet einen Prozess und setzt courtCaseActive sowie Heat', () => {
    const result = startCourtCase(baseState, 'high');
    expect(result).not.toBeNull();
    expect(result?.courtCaseActive).toBe(true);
    expect(result?.courtCaseSeverity).toBe('high');
    expect(result?.courtCaseUntilTurn).toBe(3); // Turn 1 + 2
    expect(result?.heat).toBe(15); // high = +15 Heat
    expect(result?.logs?.[0]).toContain('Vorladung');
  });

  it('setzt bei geringer Schwere weniger Heat', () => {
    const result = startCourtCase(baseState, 'low');
    expect(result?.heat).toBe(3);
  });
});

describe('hireLawyer', () => {
  it('engagiert einen billigen Anwalt und zieht Credits ab', () => {
    const withCase = { ...baseState, courtCaseActive: true, credits: 100000 };
    const result = hireLawyer(withCase, 'cheap');
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(97000);
    expect(result?.courtCaseLawyer).toBe('cheap');
  });

  it('lehnt ab wenn kein Prozess aktiv ist', () => {
    const result = hireLawyer(baseState, 'cheap');
    expect(result).toBeNull();
  });

  it('lehnt ab wenn nicht genug Credits', () => {
    const state = { ...baseState, courtCaseActive: true, credits: 1000 };
    const result = hireLawyer(state, 'prestige');
    expect(result).toBeNull();
  });

  it('lehnt ab wenn schon ein Anwalt engagiert ist', () => {
    const state = { ...baseState, courtCaseActive: true, courtCaseLawyer: 'cheap', credits: 100000 };
    const result = hireLawyer(state, 'expensive');
    expect(result).toBeNull();
  });
});

describe('deliverVerdict', () => {
  it('spricht bei sehr niedrigem Roll frei (Freispruch)', () => {
    const state = { ...baseState, courtCaseActive: true, courtCaseSeverity: 'low', courtCaseLawyer: 'prestige', credits: 100000 };
    const result = deliverVerdict(state, 0.01);
    expect(result).not.toBeNull();
    expect(result?.courtCaseActive).toBe(false);
    expect(result?.courtCaseVerdict).toBe('acquitted');
    expect(result?.reputation).toBe(55);
    expect(result?.logs?.[0]).toContain('Freispruch');
  });

  it('verhängt Geldstrafe bei Verurteilung ohne Anwalt', () => {
    const state = { ...baseState, courtCaseActive: true, courtCaseSeverity: 'low', courtCaseLawyer: 'none', credits: 100000, heat: 0 };
    const result = deliverVerdict(state, 0.99);
    expect(result).not.toBeNull();
    expect(result?.courtCaseVerdict).toBe('fined');
    expect(result?.credits).toBeLessThan(100000);
    expect(result?.courtCaseActive).toBe(false);
  });
});

describe('pleadGuilty', () => {
  it('verhängt reduzierte Geldstrafe bei Geständnis', () => {
    const state = { ...baseState, courtCaseActive: true, courtCaseSeverity: 'medium', credits: 100000, reputation: 50, heat: 0 };
    const result = pleadGuilty(state);
    expect(result).not.toBeNull();
    expect(result?.courtCaseActive).toBe(false);
    expect(result?.courtCaseVerdict).toBe('fined');
    expect(result?.credits).toBe(96000); // 100000 - 4000
    expect(result?.reputation).toBe(40); // 50 - 10
    expect(result?.heat).toBe(5);
  });

  it('lehnt ab wenn kein Prozess aktiv', () => {
    const result = pleadGuilty(baseState);
    expect(result).toBeNull();
  });
});

describe('beginCourtNegotiation', () => {
  it('startet die Verhandlungsphase bei aktivem Fall', () => {
    const state = { ...baseState, courtCaseActive: true, courtCasePhase: 'idle', courtCaseVerdict: 'none' };
    const result = beginCourtNegotiation(state);
    expect(result).not.toBeNull();
    expect(result?.courtCasePhase).toBe('negotiation');
    expect(result?.courtCaseRound).toBe(0);
    expect(result?.courtCaseInfluence).toBe(0);
    expect(result?.courtCaseNegotiationLog).toEqual([]);
    expect(result?.logs?.[0]).toContain('Verhandlung begonnen');
  });

  it('lehnt ab wenn kein Prozess aktiv ist', () => {
    const result = beginCourtNegotiation(baseState);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn bereits verhandelt wird', () => {
    const state = { ...baseState, courtCaseActive: true, courtCasePhase: 'negotiation' };
    const result = beginCourtNegotiation(state);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn bereits ein Urteil vorliegt', () => {
    const state = { ...baseState, courtCaseActive: true, courtCasePhase: 'idle', courtCaseVerdict: 'fined' };
    const result = beginCourtNegotiation(state);
    expect(result).toBeNull();
  });
});

describe('negotiateCourtCase', () => {
  const negotiationState = {
    ...baseState,
    courtCaseActive: true,
    courtCasePhase: 'negotiation',
    courtCaseRound: 0,
    courtCaseInfluence: 0,
    courtCaseNegotiationLog: [],
    courtCaseSeverity: 'medium',
    courtCaseLawyer: 'none',
    heat: 0,
    reputation: 50,
    credits: 100000,
  };

  it('erhöht Einfluss bei freundlichem Auftreten', () => {
    const result = negotiateCourtCase(negotiationState, 'friendly');
    expect(result).not.toBeNull();
    expect(result?.courtCaseRound).toBe(1);
    expect(result?.courtCaseInfluence).toBe(10);
    expect(result?.courtCaseNegotiationLog).toHaveLength(1);
    expect(result?.heat).toBe(0); // 0 + (-2), clamped at 0
    expect(result?.logs?.[0]).toContain('Runde 1');
  });

  it('senkt Einfluss bei aggressivem Auftreten', () => {
    const result = negotiateCourtCase(negotiationState, 'aggressive');
    expect(result).not.toBeNull();
    expect(result?.courtCaseInfluence).toBe(-15);
    expect(result?.heat).toBe(5);
  });

  it('kostet Credits bei Bestechung', () => {
    const result = negotiateCourtCase(negotiationState, 'bribe');
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(95000);
    expect(result?.courtCaseInfluence).toBe(5);
    expect(result?.heat).toBe(8);
  });

  it('funktioniert bei emotionalem Auftreten bei geringer Schwere', () => {
    const state = { ...negotiationState, courtCaseSeverity: 'low' };
    const result = negotiateCourtCase(state, 'emotional');
    expect(result).not.toBeNull();
    expect(result?.courtCaseInfluence).toBe(8);
  });

  it('lehnt ab wenn keine Verhandlungsphase aktiv ist', () => {
    const result = negotiateCourtCase(baseState, 'friendly');
    expect(result).toBeNull();
  });

  it('lehnt ab nach 3 Runden', () => {
    const state = { ...negotiationState, courtCaseRound: 3 };
    const result = negotiateCourtCase(state, 'friendly');
    expect(result).toBeNull();
  });
});

describe('concludeCourtNegotiation', () => {
  const verdictState = {
    ...baseState,
    turn: 5,
    credits: 100000,
    age: 32,
    reputation: 50,
    heat: 0,
    courtCaseActive: true,
    courtCasePhase: 'negotiation',
    courtCaseRound: 3,
    courtCaseInfluence: 50,
    courtCaseSeverity: 'low',
    courtCaseLawyer: 'prestige',
    courtCaseVerdict: 'none',
    factionReputation: { police: 50, tyrell: 50, wallace: 50, underworld: 30, citizens: 50 },
  };

  it('fällt Freispruch bei hohem Einfluss und gutem Anwalt (Roll 0.01)', () => {
    const result = concludeCourtNegotiation(verdictState, 0.01);
    expect(result).not.toBeNull();
    expect(result?.courtCaseVerdict).toBe('acquitted');
    expect(result?.courtCaseActive).toBe(false);
    expect(result?.courtCasePhase).toBe('idle');
    expect(result?.courtCaseLawyer).toBe('none');
    expect(result?.reputation).toBe(55);
  });

  it('fällt Geldstrafe bei schlechtem Einfluss (Roll 0.99)', () => {
    const state = { ...verdictState, courtCaseInfluence: -80, heat: 50 };
    const result = concludeCourtNegotiation(state, 0.99);
    expect(result).not.toBeNull();
    expect(result?.courtCaseVerdict).toBe('fined');
    expect(result?.courtCaseActive).toBe(false);
    expect(result?.credits).toBeLessThan(100000);
  });

  it('lehnt ab wenn keine Verhandlungsphase aktiv ist', () => {
    const result = concludeCourtNegotiation(baseState);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn bereits ein Urteil vorliegt', () => {
    const state = { ...verdictState, courtCaseVerdict: 'fined' };
    const result = concludeCourtNegotiation(state);
    expect(result).toBeNull();
  });
});
