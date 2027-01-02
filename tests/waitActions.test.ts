import { describe, it, expect, vi, beforeEach } from 'vitest';
import { advanceTurn } from '../src/context/GameContext';
import type { GameState } from '../src/types/game';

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

describe('advanceTurn / waitMultipleTurns-Logik', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99); // kein Event, kein neues Wetter
  });

  it('erhöht den Turn um 1', () => {
    const next = advanceTurn(baseState);
    expect(next.turn).toBe(2);
  });

  it('wechselt die Tageszeit (Tag <-> Nacht)', () => {
    const first = advanceTurn(baseState);
    expect(first.timeOfDay).toBe('night');
    const second = advanceTurn(first);
    expect(second.timeOfDay).toBe('day');
  });

  it('senkt Heat pro Turn um 1, aber nicht unter 0', () => {
    const next = advanceTurn({ ...baseState, heat: 10 });
    expect(next.heat).toBe(9);
    const floored = advanceTurn({ ...baseState, heat: 0 });
    expect(floored.heat).toBe(0);
  });

  it('zieht Kreditzinsen ab, ohne die Schuld zu erhöhen (Simple Zins)', () => {
    const state = { ...baseState, loanAmount: 1000, loanInterestRate: 0.1, credits: 5000 };
    const next = advanceTurn(state);
    expect(next.credits).toBe(4900);
    expect(next.loanAmount).toBe(1000);
    expect(next.logs[0]).toContain('Zinsen');
  });

  it('kapitalisiert unbezahlte Zinsen bei zu wenig Credits', () => {
    const state = { ...baseState, loanAmount: 1000, loanInterestRate: 0.1, credits: 50 };
    const next = advanceTurn(state);
    expect(next.credits).toBe(0);
    expect(next.loanAmount).toBe(1050);
  });

  it('fügt einen Log-Eintrag hinzu', () => {
    const next = advanceTurn(baseState);
    expect(next.logs.length).toBeGreaterThan(0);
    expect(next.logs[0]).toContain('Turn 2');
  });

  it('N aufeinanderfolgende Ticks erhöhen den Turn um N (waitMultipleTurns-Äquivalent)', () => {
    let state = baseState;
    const jumps = 7;
    for (let i = 0; i < jumps; i++) {
      state = advanceTurn(state);
    }
    expect(state.turn).toBe(baseState.turn + jumps);
  });
});
