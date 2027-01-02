import { describe, it, expect } from 'vitest';
import { buildFactoryAction, expandCargoCapAction } from '../src/services/factoryActions';
import type { GameState } from '../src/types/state';
import type { Colony } from '../src/types/game';
import { COLONIES } from '../src/data/gameData';

const earth = COLONIES.find((c) => c.id === 'earth') as Colony;

const baseState: GameState = {
  turn: 1,
  credits: 15000,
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

describe('buildFactoryAction', () => {
  it('baut eine Fabrik und zieht die Kosten ab (Earth, Risiko low = Basispreis)', () => {
    const result = buildFactoryAction(baseState, earth, 'he3');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(15000 - 12000);
    expect(result!.factories['earth']).toBe('he3');
    expect(result!.logs[0]).toContain('errichtet');
  });

  it('skaliert die Kosten mit Kolonie-Risiko (high = Faktor 1.4)', () => {
    const orion = COLONIES.find((c) => c.id === 'orion') as Colony;
    const state = { ...baseState, credits: 20000 };
    const result = buildFactoryAction(state, orion, 'he3');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(20000 - 16800);
  });

  it('lehnt den Bau auf High-Risk-Kolonie ab, wenn Credits nicht reichen', () => {
    const orion = COLONIES.find((c) => c.id === 'orion') as Colony;
    const state = { ...baseState, credits: 15000 };
    expect(buildFactoryAction(state, orion, 'he3')).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000 };
    expect(buildFactoryAction(state, earth, 'he3')).toBeNull();
  });
});

describe('expandCargoCapAction', () => {
  it('vergrößert den Frachtraum um 25 und zieht die Kosten ab', () => {
    const result = expandCargoCapAction(baseState);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(15000 - 8000);
    expect(result!.cargoCap).toBe(baseState.cargoCap + 25);
    expect(result!.logs[0]).toContain('vergrößert');
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000 };
    expect(expandCargoCapAction(state)).toBeNull();
  });
});
