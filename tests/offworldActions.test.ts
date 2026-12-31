import { describe, it, expect } from 'vitest';
import { travelToOffworld, emigrateToOffworld, discoverOffworldColony } from '../src/services/offworldActions';
import type { GameState } from '../src/types/state';

const baseState: GameState = {
  turn: 1,
  credits: 200000,
  debt: 0,
  locationId: 'nexus',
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

describe('travelToOffworld', () => {
  it('reist am Nexus zu einer Außerkolonie und zieht die Sprungkosten ab', () => {
    const result = travelToOffworld(baseState, 'titan');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(200000 - 15000);
    expect(result!.currentRealm).toBe('offworld');
    expect(result!.locationId).toBe('titan');
    expect(result!.heat).toBe(baseState.heat + 5);
    expect(result!.logs[0]).toContain('Sprung');
  });

  it('kehrt zur Erde zurück wenn man bereits im Offworld-Reich ist', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'nexus' };
    const result = travelToOffworld(state, 'titan');
    expect(result).not.toBeNull();
    expect(result!.currentRealm).toBe('earth');
    expect(result!.locationId).toBe('nexus');
  });

  it('lehnt ab wenn man sich nicht am Nexus befindet', () => {
    const state = { ...baseState, locationId: 'earth' };
    expect(travelToOffworld(state, 'titan')).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000 };
    expect(travelToOffworld(state, 'titan')).toBeNull();
  });
});

describe('emigrateToOffworld', () => {
  it('wandert in eine Außerkolonie aus', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'titan', credits: 150000 };
    const result = emigrateToOffworld(state, 'titan');
    expect(result).not.toBeNull();
    expect(result!.emigrated).toBe(true);
    expect(result!.credits).toBe(150000 - 100000);
    expect(result!.offworldColonies['titan']).not.toBeNull();
    expect(result!.logs[0]).toContain('Emigration nach Titan abgeschlossen');
  });

  it('lehnt ab wenn man nicht im Offworld-Reich ist', () => {
    expect(emigrateToOffworld(baseState, 'titan')).toBeNull();
  });

  it('lehnt ab wenn eine Kopfgeldjagd aktiv ist', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'titan', credits: 150000, activeReplicantHunt: { colonyId: 'luna', targetName: 'X', reward: 1000, deadline: 10 } };
    expect(emigrateToOffworld(state, 'titan')).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits (< 100.000)', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'titan', credits: 50000 };
    expect(emigrateToOffworld(state, 'titan')).toBeNull();
  });
});

describe('discoverOffworldColony', () => {
  it('entdeckt eine noch unbekannte Außerkolonie', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'titan' };
    const result = discoverOffworldColony(state, 'titan');
    expect(result).not.toBeNull();
    expect(result!.offworldColonies['titan']).not.toBeNull();
    expect(result!.logs[0]).toContain('Erstkontakt mit Titan');
  });

  it('lehnt ab wenn die Kolonie bereits entdeckt ist', () => {
    const state = { ...baseState, currentRealm: 'offworld' as const, locationId: 'titan', offworldColonies: { titan: { turnDiscovered: 1, level: 1 } } };
    expect(discoverOffworldColony(state, 'titan')).toBeNull();
  });

  it('lehnt ab wenn man nicht im Offworld-Reich ist', () => {
    expect(discoverOffworldColony(baseState, 'titan')).toBeNull();
  });
});
