import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  acceptMissionAction,
  completeMissionAction,
  failMissionAction,
  generateMissions,
  tickMissionsAction,
} from '../src/services/missionActions';
import type { GameState, Mission } from '../src/types/state';

const baseState: GameState = {
  turn: 1,
  credits: 100000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 50,
  cargo: {},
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
} as GameState;

describe('missionActions – acceptMissionAction', () => {
  it('setzt eine verfügbare Mission auf aktiv', () => {
    const mission = makeMission({ status: 'available' });
    const state = { ...baseState, missions: [mission] };
    const result = acceptMissionAction(state, 'mission_1');
    expect(result).not.toBeNull();
    expect(result?.missions?.[0].status).toBe('active');
    expect(result?.logs?.[0]).toContain('Mission angenommen');
  });

  it('gibt null zurück, wenn die Mission nicht existiert', () => {
    const result = acceptMissionAction(baseState, 'nonexistent');
    expect(result).toBeNull();
  });

  it('gibt null zurück, wenn die Mission nicht verfügbar ist', () => {
    const mission = makeMission({ status: 'active' });
    const state = { ...baseState, missions: [mission] };
    const result = acceptMissionAction(state, 'mission_1');
    expect(result).toBeNull();
  });
});

describe('missionActions – completeMissionAction', () => {
  it('schreibt Belohnung gut und setzt Mission auf completed', () => {
    const mission = makeMission({ status: 'active', rewardCredits: 2500 });
    const state = { ...baseState, credits: 10000, missions: [mission] };
    const result = completeMissionAction(state, 'mission_1');
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(12500);
    expect(result?.missions?.[0].status).toBe('completed');
    expect(result?.logs?.[0]).toContain('Mission abgeschlossen');
  });

  it('gibt null zurück, wenn die Mission nicht aktiv ist', () => {
    const mission = makeMission({ status: 'available' });
    const state = { ...baseState, missions: [mission] };
    const result = completeMissionAction(state, 'mission_1');
    expect(result).toBeNull();
  });
});

describe('missionActions – failMissionAction', () => {
  it('wendet Strafen an und setzt Mission auf failed', () => {
    const mission = makeMission({
      status: 'active',
      failurePenalty: { credits: 1000, reputation: 10, heat: 20 },
    });
    const state = {
      ...baseState,
      credits: 10000,
      reputation: 50,
      heat: 10,
      missions: [mission],
    };
    const result = failMissionAction(state, 'mission_1');
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(9000);
    expect(result?.reputation).toBe(40);
    expect(result?.heat).toBe(30);
    expect(result?.missions?.[0].status).toBe('failed');
  });

  it('gibt null zurück, wenn die Mission nicht aktiv ist', () => {
    const mission = makeMission({ status: 'completed' });
    const state = { ...baseState, missions: [mission] };
    const result = failMissionAction(state, 'mission_1');
    expect(result).toBeNull();
  });
});

describe('missionActions – tickMissionsAction', () => {
  it('setzt überfällige aktive Missionen auf failed', () => {
    const mission = makeMission({ status: 'active', deadlineTurn: 5 });
    const state = { ...baseState, turn: 6, missions: [mission] };
    const result = tickMissionsAction(state);
    expect(result?.missions?.[0].status).toBe('failed');
    expect(result?.logs?.[0]).toContain('fehlgeschlagen');
  });

  it('ändert nichts, wenn keine Missionen überfällig sind', () => {
    const mission = makeMission({ status: 'active', deadlineTurn: 10 });
    const state = { ...baseState, turn: 5, missions: [mission] };
    const result = tickMissionsAction(state);
    expect(result).toEqual({});
  });

  it('ignoriert nicht-aktive Missionen', () => {
    const mission = makeMission({ status: 'available', deadlineTurn: 1 });
    const state = { ...baseState, turn: 5, missions: [mission] };
    const result = tickMissionsAction(state);
    expect(result).toEqual({});
  });
});

const randomSpy = vi.spyOn(Math, 'random');

beforeEach(() => {
  randomSpy.mockReturnValue(0.5);
});

afterEach(() => {
  randomSpy.mockRestore();
});

function makeMission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: 'mission_1',
    title: 'Test-Mission',
    description: 'Beschreibung',
    type: 'delivery',
    status: 'available',
    client: 'Tyrell Corporation',
    rewardCredits: 2500,
    deadlineTurn: 10,
    startTurn: 1,
    requirements: { goodId: 'he3', amount: 2, colonyId: 'mars' },
    progress: {},
    failurePenalty: { credits: 500, reputation: 5, heat: 10 },
    ...overrides,
  };
}