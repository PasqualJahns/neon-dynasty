import { describe, it, expect, vi, afterEach } from 'vitest';
import { createReplicantHunt, completeReplicantHunt, isHuntExpired, getHuntTurnsLeft } from '../src/services/replicantHuntActions';
import { COLONIES } from '../src/data/gameData';
import type { GameState } from '../src/types/state';

afterEach(() => vi.restoreAllMocks());

const baseState: GameState = {
  turn: 1,
  credits: 100000,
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

describe('createReplicantHunt', () => {
  it('erstellt eine aktive Kopfgeldjagd mit Belohnung und Frist', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const result = createReplicantHunt(baseState);
    expect(result).not.toBeNull();
    expect(result!.activeReplicantHunt).not.toBeNull();
    expect(result!.activeReplicantHunt!.reward).toBe(6000);
    expect(result!.activeReplicantHunt!.deadline).toBe(baseState.turn + 6);
    expect(result!.logs[0]).toContain('Kopfgeld');
  });

  it('lehnt ab wenn keine Zielkolonie verfügbar ist', () => {
    const allOffices = Object.fromEntries(COLONIES.filter((c) => c.id !== 'earth').map((c) => [c.id, { turnOpened: 1, level: 1 }]));
    const state = { ...baseState, branchOffices: allOffices };
    expect(createReplicantHunt(state)).toBeNull();
  });
});

describe('completeReplicantHunt', () => {
  it('schreibt die Belohnung gut bei Erfolg', () => {
    const hunt = { colonyId: 'luna', targetName: 'Pris Stratton', reward: 6000, deadline: 7 };
    const state = { ...baseState, activeReplicantHunt: hunt, credits: 10000 };
    const result = completeReplicantHunt(state, true);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(10000 + 6000);
    expect(result!.replicantBountiesCollected).toBe(6000);
    expect(result!.activeReplicantHunt).toBeNull();
    expect(result!.logs[0]).toContain('erfolgreich');
  });

  it('erhöht die Hitze bei Fehlschlag', () => {
    const hunt = { colonyId: 'luna', targetName: 'Pris Stratton', reward: 6000, deadline: 7 };
    const state = { ...baseState, activeReplicantHunt: hunt, heat: 10 };
    const result = completeReplicantHunt(state, false);
    expect(result).not.toBeNull();
    expect(result!.heat).toBe(20);
    expect(result!.activeReplicantHunt).toBeNull();
  });

  it('lehnt ab wenn keine Jagd aktiv ist', () => {
    expect(completeReplicantHunt(baseState, true)).toBeNull();
  });
});

describe('isHuntExpired', () => {
  it('gibt true zurück wenn die Frist erreicht ist', () => {
    const state = { ...baseState, activeReplicantHunt: { colonyId: 'luna', targetName: 'X', reward: 1000, deadline: 5 }, turn: 5 };
    expect(isHuntExpired(state)).toBe(true);
  });

  it('gibt false zurück wenn die Frist noch läuft', () => {
    const state = { ...baseState, activeReplicantHunt: { colonyId: 'luna', targetName: 'X', reward: 1000, deadline: 10 }, turn: 3 };
    expect(isHuntExpired(state)).toBe(false);
  });

  it('gibt false zurück wenn keine Jagd aktiv ist', () => {
    expect(isHuntExpired(baseState)).toBe(false);
  });
});

describe('getHuntTurnsLeft', () => {
  it('liefert die verbleibenden Tage bis zur Frist', () => {
    const state = { ...baseState, activeReplicantHunt: { colonyId: 'luna', targetName: 'X', reward: 1000, deadline: 10 }, turn: 3 };
    expect(getHuntTurnsLeft(state)).toBe(7);
  });

  it('liefert 0 wenn keine Jagd aktiv ist', () => {
    expect(getHuntTurnsLeft(baseState)).toBe(0);
  });
});
