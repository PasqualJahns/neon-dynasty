import { describe, it, expect } from 'vitest';
import {
  hireEmployeeAction,
  fireEmployeeAction,
  payEmployeeWagesAction,
  openBranchOfficeAction,
  upgradeBranchOfficeAction,
} from '../src/services/employeeActions';
import type { GameState } from '../src/types/state';
import type { Colony } from '../src/types/game';
import { COLONIES } from '../src/data/gameData';

const earth = COLONIES.find((c) => c.id === 'earth') as Colony;

const baseState: GameState = {
  turn: 1,
  credits: 60000,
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

const testEmployee = {
  id: 'emp-1',
  name: 'Test-Mitarbeiter',
  role: 'trader' as const,
  hireCost: 1,
  wagePerTurn: 100,
  discretion: 30,
  combat: 20,
  trade: 80,
  tech: 20,
  hiredAt: 1,
};

describe('hireEmployeeAction', () => {
  it('stellt einen Mitarbeiter ein und zieht die Kosten ab', () => {
    const result = hireEmployeeAction(baseState, 'trader');
    expect(result).not.toBeNull();
    expect(result!.employees.length).toBe(1);
    expect(result!.credits).toBeLessThan(baseState.credits);
    expect(result!.logs[0]).toContain('eingestellt');
  });

  it('lehnt ab wenn alle Slots besetzt sind', () => {
    const state = { ...baseState, employees: [testEmployee, { ...testEmployee, id: 'emp-2' }] };
    expect(hireEmployeeAction(state, 'trader')).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 1000 };
    expect(hireEmployeeAction(state, 'trader')).toBeNull();
  });
});

describe('fireEmployeeAction', () => {
  it('entlässt einen Mitarbeiter', () => {
    const state = { ...baseState, employees: [testEmployee] };
    const result = fireEmployeeAction(state, 'emp-1');
    expect(result).not.toBeNull();
    expect(result!.employees.length).toBe(0);
    expect(result!.logs[0]).toContain('entlassen');
  });

  it('lehnt ab bei unbekannter ID', () => {
    expect(fireEmployeeAction(baseState, 'nichtda')).toBeNull();
  });
});

describe('payEmployeeWagesAction', () => {
  it('zieht die Gesamtlöhne ab und protokolliert sie', () => {
    const state = {
      ...baseState,
      credits: 1000,
      employees: [testEmployee, { ...testEmployee, id: 'emp-2', wagePerTurn: 200 }],
    };
    const result = payEmployeeWagesAction(state);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(1000 - 300);
    expect(result!.logs[0]).toContain('Löhne');
  });

  it('gibt ein leeres Update zurück wenn keine Mitarbeiter angestellt sind', () => {
    const result = payEmployeeWagesAction(baseState);
    expect(result).toEqual({});
  });
});

describe('openBranchOfficeAction', () => {
  it('eröffnet eine Niederlassung und zieht die Kosten ab', () => {
    const result = openBranchOfficeAction(baseState, 'earth');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(60000 - earth.buyCost);
    expect(result!.branchOffices['earth']).toEqual({ turnOpened: 1, level: 1 });
    expect(result!.ownedColonies).toContain('earth');
    expect(result!.logs[0]).toContain('eröffnet');
  });

  it('lehnt ab wenn die Niederlassung bereits existiert', () => {
    const state = { ...baseState, branchOffices: { earth: { turnOpened: 1, level: 1 } } };
    expect(openBranchOfficeAction(state, 'earth')).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits oder unbekannter Kolonie ab', () => {
    const poor = { ...baseState, credits: 1000 };
    expect(openBranchOfficeAction(poor, 'earth')).toBeNull();
    expect(openBranchOfficeAction(baseState, 'nirgends')).toBeNull();
  });
});

describe('upgradeBranchOfficeAction', () => {
  it('stufet eine Niederlassung auf und zieht die Kosten ab', () => {
    const state = {
      ...baseState,
      credits: 50000,
      branchOffices: { earth: { turnOpened: 1, level: 1 } },
    };
    const result = upgradeBranchOfficeAction(state, 'earth');
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(50000 - 20000);
    expect(result!.branchOffices['earth']?.level).toBe(2);
    expect(result!.logs[0]).toContain('erweitert');
  });

  it('lehnt ab bei maximaler Stufe, fehlender Niederlassung oder zu wenig Credits ab', () => {
    const maxed = {
      ...baseState,
      credits: 50000,
      branchOffices: { earth: { turnOpened: 1, level: 3 } },
    };
    expect(upgradeBranchOfficeAction(maxed, 'earth')).toBeNull();
    expect(upgradeBranchOfficeAction(baseState, 'earth')).toBeNull();
    const poor = { ...baseState, credits: 1000, branchOffices: { earth: { turnOpened: 1, level: 1 } } };
    expect(upgradeBranchOfficeAction(poor, 'earth')).toBeNull();
  });
});
