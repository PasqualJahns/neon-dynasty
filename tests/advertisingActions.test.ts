import { describe, it, expect } from 'vitest';
import { advertiseAction, marryAction, ADVERTISE_COST, WEDDING_DOWRY } from '../src/services/advertisingActions';
import type { GameState } from '../src/types/state';
import type { Rival } from '../src/types/game';

const baseRivals: Rival[] = [
  { id: 'vance', name: 'Vance Syndicate', credits: 50000, location: 'earth', reputation: 65 },
  { id: 'kestrel', name: 'Kestrel Bio-Corp', credits: 65000, location: 'mars', reputation: 72 },
];

const baseState: GameState = {
  turn: 1,
  credits: 100000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 50,
  cargo: { he3: 10, ore: 5 },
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
  rivals: baseRivals,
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
  advertisingActive: false,
  advertisingUntilTurn: 0,
  advertisingColonyId: null,
  marriedTo: null,
  weddingTurn: null,
};

describe('advertiseAction', () => {
  it('startet eine Werbekampagne und zieht 5.000 CR ab', () => {
    const result = advertiseAction(baseState);
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(100000 - ADVERTISE_COST);
    expect(result?.advertisingActive).toBe(true);
    expect(result?.advertisingUntilTurn).toBe(6); // Turn 1 + 5 Dauer
    expect(result?.advertisingColonyId).toBe('earth');
    expect(result?.factionReputation?.citizens).toBe(60);
    expect(result?.logs?.[0]).toContain('Werbekampagne');
  });

  it('lehnt ab wenn nicht genug Credits', () => {
    const state = { ...baseState, credits: 1000 };
    const result = advertiseAction(state);
    expect(result).toBeNull();
  });
});

describe('marryAction', () => {
  it('heiratet einen Rivalen und zieht 20.000 CR Mitgift ab', () => {
    const result = marryAction(baseState, 'vance');
    expect(result).not.toBeNull();
    expect(result?.credits).toBe(100000 - WEDDING_DOWRY);
    expect(result?.marriedTo).toBe('vance');
    expect(result?.weddingTurn).toBe(1);
    expect(result?.age).toBe(27); // 32 - 5
    const vance = result?.rivals?.find((r) => r.id === 'vance');
    expect(vance?.credits).toBe(45000); // 50000 - 5000
    expect(result?.logs?.[0]).toContain('Hochzeit');
  });

  it('lehnt ab wenn schon verheiratet', () => {
    const state = { ...baseState, marriedTo: 'vance' };
    const result = marryAction(state, 'kestrel');
    expect(result).toBeNull();
  });

  it('lehnt ab wenn nicht genug Credits', () => {
    const state = { ...baseState, credits: 1000 };
    const result = marryAction(state, 'vance');
    expect(result).toBeNull();
  });

  it('lehnt ab wenn Rival nicht an derselben Kolonie ist', () => {
    const result = marryAction(baseState, 'kestrel'); // kestrel ist auf mars, spieler auf earth
    expect(result).toBeNull();
  });
});