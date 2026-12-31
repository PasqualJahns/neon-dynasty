import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  buyBlackMarketAction,
  sellBlackMarketAction,
} from '../src/services/blackMarketActions';
import {
  BLACK_MARKET_EXPOSURE_PER_TRADE,
  BLACK_MARKET_EXPOSURE_THRESHOLD,
  BLACK_MARKET_CLOSED_TURNS,
  BLACK_MARKET_FRONT,
} from '../src/data/blackMarketGoods';
import type { GameState } from '../src/types/state';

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
  logs: [],
  activeEvent: null,
  eventHistory: [],
};

const randomSpy = vi.spyOn(Math, 'random');

beforeEach(() => {
  randomSpy.mockReturnValue(1); // nie entdeckt, deterministisch
});

afterEach(() => {
  randomSpy.mockRestore();
});

describe('blackMarketActions – Exposure / Razzia', () => {
  it('erhöht Exposure bei Kauf um EXPOSURE_PER_TRADE', () => {
    const result = buyBlackMarketAction(baseState, 'replicants', 1);
    expect(result?.blackMarketExposure).toBe(BLACK_MARKET_EXPOSURE_PER_TRADE);
  });

  it('erhöht Exposure bei Verkauf um EXPOSURE_PER_TRADE', () => {
    const state = { ...baseState, cargo: { replicants: 5 } };
    const result = sellBlackMarketAction(state, 'replicants', 1);
    expect(result?.blackMarketExposure).toBe(BLACK_MARKET_EXPOSURE_PER_TRADE);
  });

  it('räumt den Markt bei Überschreiten des Exposure-Schwellenwerts', () => {
    const state = {
      ...baseState,
      turn: 10,
      blackMarketExposure: BLACK_MARKET_EXPOSURE_THRESHOLD - BLACK_MARKET_EXPOSURE_PER_TRADE, // 36
    };
    const result = buyBlackMarketAction(state, 'replicants', 1);

    expect(result?.blackMarketExposure).toBe(0);
    expect(result?.blackMarketClosedUntil).toBe(state.turn + BLACK_MARKET_CLOSED_TURNS); // 15
    expect(result?.logs?.[0]).toContain('POLIZEI-RAZZIA');
    expect(result?.logs?.[0]).toContain(BLACK_MARKET_FRONT.frontName);
    expect(result?.logs?.[0]).toContain(String(BLACK_MARKET_CLOSED_TURNS));
  });

  it('löst keine erneute Razzia aus, solange der Markt bereits gesperrt ist', () => {
    const state = {
      ...baseState,
      turn: 10,
      blackMarketClosedUntil: 20, // noch gesperrt (10 > 20 ist falsch)
      blackMarketExposure: BLACK_MARKET_EXPOSURE_THRESHOLD - BLACK_MARKET_EXPOSURE_PER_TRADE, // 36
    };
    const result = buyBlackMarketAction(state, 'replicants', 1);

    expect(result?.blackMarketExposure).toBe(40);
    // Action liefert Partial: bei laufender Sperre wird kein neuer closedUntil gesetzt
    expect(result?.blackMarketClosedUntil).toBeUndefined();
    expect(result?.logs?.[0]).not.toContain('POLIZEI-RAZZIA');
  });

  it('löst Razzia erneut aus, nachdem die Sperre abgelaufen ist', () => {
    const state = {
      ...baseState,
      turn: 21,
      blackMarketClosedUntil: 20, // Sperre abgelaufen
      blackMarketExposure: BLACK_MARKET_EXPOSURE_THRESHOLD - BLACK_MARKET_EXPOSURE_PER_TRADE, // 36
    };
    const result = buyBlackMarketAction(state, 'replicants', 1);

    expect(result?.blackMarketExposure).toBe(0);
    expect(result?.blackMarketClosedUntil).toBe(state.turn + BLACK_MARKET_CLOSED_TURNS); // 26
  });
});
