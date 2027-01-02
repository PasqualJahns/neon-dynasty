import { describe, it, expect, vi, afterEach } from 'vitest';
import { getPrice, buyAction, sellAction, sellToColonyAction } from '../src/services/marketActions';
import type { GameState } from '../src/types/state';
import type { Colony, Good } from '../src/types/game';
import { COLONIES, GOODS, PRODUCTION_GOODS, TRADE_GOODS } from '../src/data/gameData';

afterEach(() => vi.restoreAllMocks());

const earth = COLONIES.find((c) => c.id === 'earth') as Colony;
const mars = COLONIES.find((c) => c.id === 'mars') as Colony;
const he3 = GOODS.find((g) => g.id === 'he3') as Good;
const korn = PRODUCTION_GOODS.find((g) => g.id === 'korn');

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

describe('getPrice', () => {
  it('liefert eine numerische Preisangabe >= dynamischem Mindestpreis (basePrice * 0.25)', () => {
    const price = getPrice(baseState, earth, he3);
    expect(typeof price).toBe('number');
    expect(price).toBeGreaterThanOrEqual(30);
  });

  it('günstige Güter (basePrice 6) haben einen Mindestpreis von 2 statt harter 25er-Grenze', () => {
    const korn = TRADE_GOODS.find((g) => g.id === 'korn');
    if (!korn) throw new Error('korn missing');
    const price = getPrice(baseState, earth, korn);
    expect(price).toBeGreaterThanOrEqual(2);
    expect(price).toBeLessThan(25);
  });
});

describe('buyAction', () => {
  it('kauft Ware, zieht Credits ab und erhöht den Marktdruck', () => {
    const state = { ...baseState, credits: 10000 };
    const price = getPrice(state, earth, he3);
    const result = buyAction(state, earth, he3, 1);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(state.credits - price);
    expect(result!.cargo['he3']).toBe(1);
    expect(result!.market['earth']?.[he3.id]).toBeGreaterThan(0);
    expect(result!.logs[0]).toContain('gekauft');
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1 };
    expect(buyAction(state, earth, he3, 1)).toBeNull();
  });

  it('lehnt ab bei vollem Frachtraum', () => {
    const state = { ...baseState, cargoCap: 0, cargo: { he3: 1 } };
    expect(buyAction(state, earth, he3, 1)).toBeNull();
  });
});

describe('sellAction', () => {
  it('verkauft Ware, erhöht Credits und reduziert die Fracht', () => {
    const state = { ...baseState, credits: 10000, cargo: { he3: 3 } };
    const price = getPrice(state, earth, he3);
    const result = sellAction(state, earth, he3, 2);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(state.credits + Math.round(price * 2));
    expect(result!.cargo['he3']).toBe(1);
    expect(result!.logs[0]).toContain('verkauft');
  });

  it('lehnt ab bei zu wenig Fracht', () => {
    expect(sellAction(baseState, earth, he3, 1)).toBeNull();
  });
});

describe('sellToColonyAction', () => {
  it('verkauft Produktionsware per Fernverkauf an eine Zielkolonie', () => {
    const state = { ...baseState, credits: 10000, cargo: { korn: 5 } };
    const result = sellToColonyAction(state, 'korn', 3, 'mars');
    expect(result).not.toBeNull();
    expect(result!.cargo['korn']).toBe(2);
    expect(result!.credits).toBeGreaterThan(state.credits);
    expect(result!.logs[0]).toContain('Fernverkauf');
  });

  it('lehnt ab bei zu wenig Fracht', () => {
    expect(sellToColonyAction(baseState, 'korn', 1, 'mars')).toBeNull();
  });

  it('lehnt ab bei unbekannter Ware ab', () => {
    const state = { ...baseState, cargo: { korn: 1 } };
    expect(sellToColonyAction(state, 'nichtda', 1, 'mars')).toBeNull();
  });
});
