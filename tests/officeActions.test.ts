import { describe, it, expect } from 'vitest';
import { buyOfficeAction } from '../src/services/officeActions';
import type { GameState } from '../src/types/state';
import type { Office } from '../src/types/game';
import { OFFICES } from '../src/data/gameData';
import { OFFICE_VICTORY_LEVEL } from '../src/data/constants';

const officeLevel3 = OFFICES.find((o) => o.id === 3) as Office;
const officeVictory = OFFICES.find((o) => o.id === OFFICE_VICTORY_LEVEL) as Office;

const baseState: GameState = {
  turn: 12,
  credits: 500000,
  debt: 0,
  locationId: 'earth',
  cargoCap: 100,
  cargo: {},
  factories: {},
  ownedColonies: [],
  market: {},
  officeIdx: 3,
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
  year: 2,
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
  victory: false,
  victoryAtTurn: null,
  missions: [],
} as GameState;

describe('buyOfficeAction', () => {
  it('zieht die Amtskosten ab und schreibt einen Log-Eintrag', () => {
    const result = buyOfficeAction(baseState, officeLevel3);
    expect(result).not.toBeNull();
    expect(result!.credits).toBe(500000 - officeLevel3.cost);
    expect(result!.officeIdx).toBe(3);
    expect(result!.logs[0]).toContain('Beförderung zum');
  });

  it('löst bei Büro-Stufe 4 den Sieg aus und merkt sich den Turn', () => {
    const result = buyOfficeAction(baseState, officeVictory);
    expect(result).not.toBeNull();
    expect(result!.victory).toBe(true);
    expect(result!.victoryAtTurn).toBe(baseState.turn);
    expect(result!.officeIdx).toBe(OFFICE_VICTORY_LEVEL);
  });

  it('löst unterhalb von Stufe 4 keinen Sieg aus', () => {
    const result = buyOfficeAction(baseState, officeLevel3);
    expect(result!.victory).toBe(false);
    expect(result!.victoryAtTurn).toBeNull();
  });

  it('lehnt ab bei zu wenig Credits', () => {
    const state = { ...baseState, credits: 100 };
    expect(buyOfficeAction(state, officeVictory)).toBeNull();
  });
});
