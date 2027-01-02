import { describe, it, expect } from 'vitest';
import * as gameActions from '../src/services/gameActions';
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

const EXPECTED_EXPORTS = [
  'getCurrentColony', 'getUsedCargo', 'travelAction', 'transportGoodsAction', 'transportGoodsBatchAction',
  'getPrice', 'buyAction', 'sellAction', 'sellToColonyAction',
  'storeGoodAction', 'takeGoodAction', 'upgradeDepotAction',
  'buildFactoryAction', 'expandCargoCapAction',
  'hireEmployeeAction', 'fireEmployeeAction', 'payEmployeeWagesAction',
  'openBranchOfficeAction', 'upgradeBranchOfficeAction',
  'voightKampffTestAction', 'getUntestedEmployees', 'getDetectedReplicants',
  'createReplicantHunt', 'completeReplicantHunt', 'isHuntExpired', 'getHuntTurnsLeft',
  'generateWeather', 'tickWeather', 'getTravelRisk', 'getWeatherName', 'getWeatherEffects',
  'travelToOffworld', 'emigrateToOffworld', 'discoverOffworldColony',
  'tickCorporationEvent', 'tickActiveCorporationEvent', 'applyEventPriceModifier',
];

describe('gameActions Barrel-Exporte', () => {
  it('exportiert alle erwarteten Funktionen', () => {
    for (const name of EXPECTED_EXPORTS) {
      expect(typeof (gameActions as Record<string, unknown>)[name]).toBe('function');
    }
  });

  it('VOIGHT_KAMPFF_COST ist eine Zahl', () => {
    expect(typeof gameActions.VOIGHT_KAMPFF_COST).toBe('number');
  });

  it('buildFactoryAction funktioniert über den Barrel', () => {
    const result = gameActions.buildFactoryAction(baseState, earth, 'he3');
    expect(result).not.toBeNull();
    expect(result!.factories['earth']).toBe('he3');
  });

  it('getWeatherName liefert einen String', () => {
    expect(typeof gameActions.getWeatherName('clear')).toBe('string');
  });
});
