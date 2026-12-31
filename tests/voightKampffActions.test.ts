import { describe, it, expect, vi, afterEach } from 'vitest';
import { testSuccessChance, voightKampffTestAction, getUntestedEmployees, getDetectedReplicants } from '../src/services/voightKampffActions';
import type { GameState } from '../src/types/state';

afterEach(() => vi.restoreAllMocks());

const baseState: GameState = {
  turn: 1,
  credits: 3000,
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
  employees: [{ id: 'e1', name: 'Rachael', role: 'trader', hireCost: 1, wagePerTurn: 100, discretion: 30, combat: 20, trade: 80, tech: 20, hiredAt: 1 }],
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

describe('testSuccessChance', () => {
  it('berechnet die Erfolgswahrscheinlichkeit aus der Diskretion', () => {
    const emp = baseState.employees[0]!;
    expect(testSuccessChance(emp)).toBe(Math.max(20, 90 - Math.floor(emp.discretion * 0.6)));
  });

  it('wird nie unter 20 liegen', () => {
    const emp = { ...baseState.employees[0]!, discretion: 100 };
    expect(testSuccessChance(emp)).toBe(30);
  });
});

describe('voightKampffTestAction', () => {
  it('erkennt einen Menschen und zieht die Testgebühr ab', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const state = { ...baseState, credits: 3000 };
    const result = voightKampffTestAction(state, 'e1');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(3000 - 2500);
    expect(result!.employeeReplicantStatus['e1']).toBe('human');
    expect(result!.logs[0]).toContain('bestätigt menschlich');
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000 };
    expect(voightKampffTestAction(state, 'e1')).toBeNull();
  });

  it('lehnt ab wenn der Mitarbeiter nicht existiert', () => {
    expect(voightKampffTestAction(baseState, 'nichtda')).toBeNull();
  });

  it('lehnt ab wenn der Mitarbeiter bereits getestet wurde', () => {
    const state = { ...baseState, employeeReplicantStatus: { e1: 'human' } };
    expect(voightKampffTestAction(state, 'e1')).toBeNull();
  });
});

describe('getUntestedEmployees', () => {
  it('gibt nur Mitarbeiter ohne Status zurück', () => {
    const state = { ...baseState, employeeReplicantStatus: { e1: 'human' }, employees: [...baseState.employees, { ...baseState.employees[0]!, id: 'e2' }] };
    const untested = getUntestedEmployees(state.employees, state.employeeReplicantStatus);
    expect(untested.length).toBe(1);
    expect(untested[0]?.id).toBe('e2');
  });
});

describe('getDetectedReplicants', () => {
  it('gibt nur als Replikanter erkannte Mitarbeiter zurück', () => {
    const state = { ...baseState, employeeReplicantStatus: { e1: 'replicant' } };
    const reps = getDetectedReplicants(state.employees, state.employeeReplicantStatus);
    expect(reps.length).toBe(1);
    expect(reps[0]?.id).toBe('e1');
  });
});
