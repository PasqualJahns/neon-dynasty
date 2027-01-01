import { describe, it, expect, vi, afterEach } from 'vitest';
import { advanceTurn } from '../src/context/GameContext';
import { INITIAL_STATE } from '../src/data/gameData';
import type { GameState } from '../src/types/game';

const makeState = (overrides: Partial<GameState>): GameState => ({
  ...INITIAL_STATE,
  ...overrides,
} as GameState);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Gerichtsprozess-Ausloesung (advanceTurn)', () => {
  it('loest bei hohem Verdacht eine Anklage aus', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.001);
    const state = makeState({ turn: 2, suspicion: 80, courtCaseActive: false });
    const next = advanceTurn(state);
    expect(next.courtCaseActive).toBe(true);
    expect(next.courtCaseSeverity).toBe('high');
    expect(next.courtCaseVerdict).toBe('none');
    expect(next.logs.some((l) => l.includes('Vorladung'))).toBe(true);
  });

  it('loest keine Anklage bei niedrigem Verdacht aus', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.001);
    const state = makeState({ turn: 2, suspicion: 10, courtCaseActive: false });
    const next = advanceTurn(state);
    expect(next.courtCaseActive).toBe(false);
  });

  it('faellt ein Versaeumnisurteil, wenn der Gerichtstermin verpasst wurde', () => {
    const state = makeState({
      turn: 5,
      suspicion: 0,
      courtCaseActive: true,
      courtCaseUntilTurn: 6,
      courtCaseSeverity: 'medium',
      courtCaseLawyer: 'none',
      courtCaseVerdict: 'none',
      courtCasePhase: 'idle',
    });
    const next = advanceTurn(state);
    expect(next.courtCaseActive).toBe(false);
    expect(next.courtCaseVerdict).not.toBe('none');
  });

  it('waehlt Schwere medium bei mittlerem Verdacht', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.001);
    const state = makeState({ turn: 2, suspicion: 55, courtCaseActive: false });
    const next = advanceTurn(state);
    expect(next.courtCaseActive).toBe(true);
    expect(next.courtCaseSeverity).toBe('medium');
  });
});
