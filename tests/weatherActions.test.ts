import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateWeather, tickWeather, getTravelRisk, getWeatherName, getWeatherEffects } from '../src/services/weatherActions';
import type { GameState } from '../src/types/state';

afterEach(() => vi.restoreAllMocks());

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

describe('getWeatherName / getWeatherEffects', () => {
  it('gibt den deutschen Wetter-Namen zurück', () => {
    expect(getWeatherName('clear')).toBe('Klar');
    expect(getWeatherName('acidRain')).toBe('Saurer Regen');
    expect(getWeatherName('smog')).toBe('Smog');
    expect(getWeatherName('darkness')).toBe('Dunkelheit');
  });

  it('liefert die Wetter-Effekte incl. Reiserisiko', () => {
    expect(getWeatherEffects('clear')).toEqual({ travelRisk: 0, heatChange: 0, desc: 'Keine Auswirkungen.' });
    expect(getWeatherEffects('acidRain').travelRisk).toBe(15);
    expect(getWeatherEffects('smog').travelRisk).toBe(10);
    expect(getWeatherEffects('darkness').travelRisk).toBe(20);
  });
});

describe('generateWeather', () => {
  it('wählt Klar bei niedrigem Roll und setzt Wetterdauer', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05);
    const result = generateWeather(baseState);
    expect(result).not.toBeNull();
    expect(result!.weather).toBe('clear');
    expect(result!.weatherTurns).toBeGreaterThanOrEqual(3);
    expect(result!.weatherTurns).toBeLessThanOrEqual(7);
    expect(result!.logs[0]).toContain('Wetterumschwung');
  });
});

describe('tickWeather', () => {
  it('reduziert die verbleibenden Wetter-Turns um 1', () => {
    const state = { ...baseState, weatherTurns: 3 };
    const result = tickWeather(state);
    expect(result!.weatherTurns).toBe(2);
  });

  it('generiert bei 0 verbleibenden Turns neues Wetter', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05);
    const state = { ...baseState, weatherTurns: 0 };
    const result = tickWeather(state);
    expect(result!.weatherTurns).toBeGreaterThan(0);
  });
});

describe('getTravelRisk', () => {
  it('liefert 0 bei klarem Wetter ohne Stealth', () => {
    expect(getTravelRisk(baseState)).toBe(0);
  });

  it('reduziert das Reiserisiko durch Spinner-Stealth', () => {
    const state = { ...baseState, weather: 'acidRain' as const, spinnerUpgrades: { fuelEfficiency: 0, cargoCapacity: 0, stealth: 10 } };
    expect(getTravelRisk(state)).toBe(10); // 15 - 10*0.5
  });

  it('geht niemals unter 0', () => {
    const state = { ...baseState, weather: 'clear' as const, spinnerUpgrades: { fuelEfficiency: 0, cargoCapacity: 0, stealth: 100 } };
    expect(getTravelRisk(state)).toBe(0);
  });
});
