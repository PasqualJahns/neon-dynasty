import { describe, it, expect, vi, afterEach } from 'vitest';
import { tickCorporationEvent, tickActiveCorporationEvent, applyEventPriceModifier } from '../src/services/corporationEvents';
import type { GameState } from '../src/types/state';
import type { CorporationEvent } from '../src/types/game';

afterEach(() => vi.restoreAllMocks());

const baseState: GameState = {
  turn: 1,
  credits: 10000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 100,
  cargo: {},
  factories: {},
  ownedColonies: [],
  market: {},
  officeIdx: 0,
  age: 30,
  clones: 0,
  suspicion: 0,
  reputation: 50,
  blackMarketExposure: 0,
  blackMarketClosedUntil: 0,
  timeOfDay: 'day',
  heat: 10,
  factionReputation: { police: 50, tyrell: 50, wallace: 50, underworld: 50, citizens: 50 },
  loanAmount: 0,
  loanInterestRate: 0.05,
  loanDueTurn: null,
  stocks: {},
  stockPrices: { tyrell: 100, wallace: 100, underworld: 50, citizen: 100 },
  rivals: [],
  depots: {},
  depotLevels: {},
  tutorial: { step: 0, completed: false, skipped: false },
  year: 1,
  showYearEndReport: false,
  crew: 5,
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
  logs: [],
  activeEvent: null,
  eventHistory: [],
  weather: 'clear',
  weatherTurns: 1,
  employeeReplicantStatus: {},
  spinnerUpgrades: { fuelEfficiency: 0, cargoCapacity: 0, stealth: 0 },
  activeReplicantHunt: null,
  replicantBountiesCollected: 0,
  currentRealm: 'earth',
  offworldColonies: {},
  corporationEvent: null,
  emigrated: false,
} as GameState;

const testEvent: CorporationEvent = {
  id: 'test-event',
  name: 'Test-Event',
  description: 'Ein Test',
  turnsLeft: 3,
  heatPerTurn: 2,
  reputationDelta: { tyrell: -5 },
  blockRepThreshold: -1,
  faction: 'tyrell',
};

describe('tickCorporationEvent', () => {
  it('spawnt ein neues Event wenn keines aktiv ist', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    const result = tickCorporationEvent(baseState);
    expect(result.event).not.toBeNull();
    expect(result.heatDelta).toBeGreaterThanOrEqual(0);
    expect(result.logs.length).toBeGreaterThan(0);
  });

  it('ticket ein bereits aktives Event weiter', () => {
    const state = { ...baseState, corporationEvent: testEvent };
    const result = tickCorporationEvent(state);
    expect(result.event?.turnsLeft).toBe(3); // aktiv wird nicht weitergetickt
    expect(result.heatDelta).toBe(0); // kein aktives Ticking → keine Heat
  });
});

describe('tickActiveCorporationEvent', () => {
  it('reduziert die verbleibenden Turns um 1', () => {
    const state = { ...baseState, corporationEvent: testEvent };
    const result = tickActiveCorporationEvent(state);
    expect(result.event!.turnsLeft).toBe(2);
    expect(result.heatDelta).toBe(2);
    expect(result.repDelta).toEqual({ tyrell: -5 });
  });

  it('beendet das Event beim letzten Turn', () => {
    const last = { ...testEvent, turnsLeft: 1 };
    const state = { ...baseState, corporationEvent: last };
    const result = tickActiveCorporationEvent(state);
    expect(result.event).toBeNull();
    expect(result.logs[0]).toContain('beendet');
  });

  it('gibt ein leeres Update zurück wenn kein Event aktiv ist', () => {
    const result = tickActiveCorporationEvent(baseState);
    expect(result).toEqual({ event: null, heatDelta: 0, repDelta: {}, logs: [] });
  });
});

describe('applyEventPriceModifier', () => {
  it('wendet den Preis-Multiplikator eines Events an', () => {
    const event = { ...testEvent, priceModifier: { he3: 1.4 } };
    expect(applyEventPriceModifier(100, 'he3', event)).toBe(140);
  });

  it('liefert den Basispreis ohne Event oder unbekannter Ware zurück', () => {
    expect(applyEventPriceModifier(100, 'he3', null)).toBe(100);
    expect(applyEventPriceModifier(100, 'unbekannt', testEvent)).toBe(100);
  });
});
