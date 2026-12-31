import { describe, it, expect } from 'vitest';
import { storeGoodAction, takeGoodAction, upgradeDepotAction } from '../src/services/depotActions';
import type { GameState } from '../src/types/state';
import type { Colony, Good } from '../src/types/game';
import { COLONIES, GOODS } from '../src/data/gameData';

const earth = COLONIES.find((c) => c.id === 'earth') as Colony;
const he3 = GOODS.find((g) => g.id === 'he3') as Good;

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
  depotLevels: { earth: 1 },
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

describe('storeGoodAction', () => {
  it('lagert Ware im Depot ein und reduziert die Fracht', () => {
    const state = { ...baseState, cargo: { he3: 10 }, depotLevels: { earth: 1 } };
    const result = storeGoodAction(state, earth, 'he3', 5);
    expect(result).not.toBeNull();
    expect(result!.cargo['he3']).toBe(5);
    expect(result!.depots['earth']?.[he3.id]).toBe(5);
    expect(result!.logs[0]).toContain('eingelagert');
  });

  it('lehnt ab wenn das Depot voll ist', () => {
    const state = { ...baseState, cargo: { he3: 30 }, depotLevels: { earth: 1 }, depots: { earth: { he3: 25 } } };
    expect(storeGoodAction(state, earth, 'he3', 1)).toBeNull();
  });

  it('lehnt ab wenn kein Depot vorhanden ist (Stufe 0)', () => {
    const state = { ...baseState, cargo: { he3: 1 }, depotLevels: {} };
    expect(storeGoodAction(state, earth, 'he3', 1)).toBeNull();
  });

  it('lehnt ab bei zu wenig Ware an Bord', () => {
    const state = { ...baseState, cargo: { he3: 1 }, depotLevels: { earth: 1 } };
    expect(storeGoodAction(state, earth, 'he3', 999)).toBeNull();
  });
});

describe('takeGoodAction', () => {
  it('nimmt Ware aus dem Depot an Bord', () => {
    const state = { ...baseState, cargo: {}, depots: { earth: { he3: 5 } }, depotLevels: { earth: 1 } };
    const result = takeGoodAction(state, earth, 'he3', 3);
    expect(result).not.toBeNull();
    expect(result!.cargo['he3']).toBe(3);
    expect(result!.depots['earth']?.[he3.id]).toBe(2);
    expect(result!.logs[0]).toContain('an Bord genommen');
  });

  it('löscht den Depot-Eintrag bei Restmenge 0', () => {
    const state = { ...baseState, cargo: {}, depots: { earth: { he3: 2 } }, depotLevels: { earth: 1 } };
    const result = takeGoodAction(state, earth, 'he3', 2);
    expect(result).not.toBeNull();
    expect(result!.depots['earth']?.[he3.id]).toBeUndefined();
  });

  it('lehnt ab wenn im Depot nicht genug Ware ist', () => {
    const state = { ...baseState, cargo: {}, depots: { earth: { he3: 1 } }, depotLevels: { earth: 1 } };
    expect(takeGoodAction(state, earth, 'he3', 999)).toBeNull();
  });
});

describe('upgradeDepotAction', () => {
  it('erweitert das Depot auf Stufe 1 und zieht Kosten ab', () => {
    const state = { ...baseState, credits: 10000, depotLevels: {} };
    const result = upgradeDepotAction(state, earth);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(10000 - 8000);
    expect(result!.depotLevels['earth']).toBe(1);
    expect(result!.logs[0]).toContain('erweitert');
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000, depotLevels: {} };
    expect(upgradeDepotAction(state, earth)).toBeNull();
  });
});
