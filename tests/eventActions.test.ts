import { describe, it, expect, vi, beforeEach } from 'vitest';
import { triggerRandomEvent, isBlackMarketClosed } from '../src/services/eventActions';
import type { GameState } from '../src/types/game';

const baseState: GameState = {
  turn: 1,
  credits: 50000,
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
  heat: 0,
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
  logs: [],
  activeEvent: null,
  eventHistory: [],
} as GameState;

describe('eventActions', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99); // kein Event per Default
  });

  it('triggerRandomEvent gibt null zurück, wenn kein Event ausgelöst wird', () => {
    vi.mocked(Math.random).mockReturnValue(0.99); // sehr hoch = kein Event
    const result = triggerRandomEvent(baseState);
    expect(result).toBeNull();
  });

  it('triggerRandomEvent gibt ein Event zurück, wenn Zufall niedrig genug ist', () => {
    vi.mocked(Math.random).mockReturnValue(0.01); // sehr niedrig = Event
    const result = triggerRandomEvent(baseState);
    expect(result).not.toBeNull();
    expect(result!.id).toBeDefined();
    expect(result!.title).toBeDefined();
    expect(result!.choices.length).toBeGreaterThan(0);
  });

  it('raid Event wird nicht bei niedrigem Heat ausgeliefert', () => {
    vi.mocked(Math.random).mockReturnValue(0.01);
    const lowHeatState = { ...baseState, heat: 10 };
    const result = triggerRandomEvent(lowHeatState);
    // Bei 10 Heat sollte 'raid' nicht verfügbar sein; wenn ein Event kommt, ist es nicht 'raid'
    if (result) expect(result.id).not.toBe('raid');
  });

  it('isBlackMarketClosed gibt false zurück, wenn Markt offen', () => {
    expect(isBlackMarketClosed(baseState)).toBe(false);
  });

  it('isBlackMarketClosed gibt true zurück, wenn Markt geschlossen', () => {
    const closedState = { ...baseState, turn: 10, blackMarketClosedUntil: 15 };
    expect(isBlackMarketClosed(closedState)).toBe(true);
  });

  it('isBlackMarketClosed gibt false zurück, wenn Schließzeit abgelaufen', () => {
    const reopenedState = { ...baseState, turn: 20, blackMarketClosedUntil: 15 };
    expect(isBlackMarketClosed(reopenedState)).toBe(false);
  });
});