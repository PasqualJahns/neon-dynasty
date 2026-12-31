import { describe, it, expect, vi } from 'vitest';
import { travelAction, transportGoodsAction } from '../src/services/travelActions';
import type { GameState } from '../src/types/state';
import type { Colony, Ship } from '../src/types/game';

const mockColonies: Colony[] = [
  { id: 'earth', name: 'Earth', connections: ['luna', 'mars'], risk: 'low' },
  { id: 'mars', name: 'Mars', connections: ['earth', 'luna'], risk: 'medium' },
];

const baseShip: Ship = {
  id: 'ship-1',
  name: 'Test-Frachter',
  class: 'freighter',
  cargoCap: 100,
  fuelCap: 500,
  fuel: 500,
  colonyId: 'earth',
  active: true,
};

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
  ships: [baseShip],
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
  logs: [],
  activeEvent: null,
  eventHistory: [],
};

describe('transportGoodsAction', () => {
  it('transportiert Ware per Schiff zum Ziel und zieht Treibstoff ab', () => {
    const state = { ...baseState };
    // @ts-ignore – COLONIES wird intern aus gameData importiert, wir mocken den Aufruf indirekt über state
    const result = transportGoodsAction(state, 'ship-1', 'mars', 'he3', 5);

    expect(result).not.toBeNull();
    expect(result?.cargo['he3']).toBe(5);
    expect(result?.credits).toBe(100000 - 500); // Mars risk=medium => 500 CR
    const shipped = result?.ships?.find((s) => s.id === 'ship-1');
    expect(shipped?.colonyId).toBe('mars');
    expect(shipped?.active).toBe(false);
    expect(result?.logs?.[0]).toContain('per Schiff nach Mars geschickt');
  });

  it('lehnt ab wenn nicht genug Ware verfügbar', () => {
    const result = transportGoodsAction(baseState, 'ship-1', 'mars', 'he3', 999);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn kein aktives Schiff am Ort ist', () => {
    const state = { ...baseState, ships: [] };
    const result = transportGoodsAction(state, 'ship-1', 'mars', 'he3', 1);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn Ziel nicht verbunden ist', () => {
    const result = transportGoodsAction(baseState, 'ship-1', 'nexus', 'he3', 1);
    expect(result).toBeNull();
  });

  it('lehnt ab wenn nicht genug Credits für Treibstoff', () => {
    const state = { ...baseState, credits: 100 };
    const result = transportGoodsAction(state, 'ship-1', 'mars', 'he3', 1);
    expect(result).toBeNull();
  });
});

describe('travelAction – Überfall während des Transports', () => {
  it('setzt activeEvent auf transport_raid wenn Überfall eintritt (low risk)', () => {
    const state = { ...baseState, locationId: 'earth', credits: 10000 };
    vi.spyOn(Math, 'random').mockReturnValue(0.01); // unter 0.05 (low risk)

    const result = travelAction(state, 'mars');

    expect(result).not.toBeNull();
    expect(result?.activeEvent?.id).toBe('transport_raid');
    expect(result?.activeEvent?.title).toBe('Überfall während des Transports');
    expect(result?.locationId).toBe('mars');
    expect(result?.credits).toBe(10000 - 500); // Mars medium => 500 CR Treibstoff
    expect(result?.eventHistory).toContain('Überfall unterwegs nach Mars');

    vi.restoreAllMocks();
  });

  it('setzt KEINEN transport_raid Event wenn kein Überfall eintritt', () => {
    const state = { ...baseState, locationId: 'earth', credits: 10000 };
    vi.spyOn(Math, 'random').mockReturnValue(0.90); // über 0.05 (low risk)

    const result = travelAction(state, 'mars');

    expect(result).not.toBeNull();
    expect(result?.activeEvent).toBeNull();
    expect(result?.locationId).toBe('mars');

    vi.restoreAllMocks();
  });

  it('höheres Zielrisiko erhöht Überfall-Chance', () => {
    const highRiskState = {
      ...baseState,
      locationId: 'earth',
      credits: 10000,
      // mars hat risk='medium' => Basis 0.15
    };
    vi.spyOn(Math, 'random').mockReturnValue(0.10); // unter 0.15 (medium)

    const result = travelAction(highRiskState, 'mars');

    expect(result?.activeEvent?.id).toBe('transport_raid');

    vi.restoreAllMocks();
  });
});