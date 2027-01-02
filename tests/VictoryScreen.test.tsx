import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import VictoryScreen from '../src/components/VictoryScreen';
import { HIGHSCORE_KEY } from '../src/data/constants';

const mockGameState = {
  victory: true,
  credits: 250000,
  turn: 24,
  year: 3,
  age: 34,
  officeIdx: 4,
};

vi.mock('../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({ gameState: mockGameState })),
}));

describe('VictoryScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('zeigt den Sieg, die Final-Statistiken und den Highscore an', () => {
    render(<VictoryScreen onRestart={vi.fn()} />);
    expect(screen.getByText('Sieg // System-Monopol')).not.toBeNull();
    expect(screen.getAllByText(/250[.,]000 CR/).length).toBeGreaterThan(0);
    expect(screen.getByText('Highscore')).not.toBeNull();
  });

  it('schreibt den Credits-Stand als neuen Highscore in localStorage', () => {
    render(<VictoryScreen onRestart={vi.fn()} />);
    expect(localStorage.getItem(HIGHSCORE_KEY)).toBe('250000');
  });

  it('überschreibt einen bestehenden niedrigeren Highscore nicht rückwärts', () => {
    localStorage.setItem(HIGHSCORE_KEY, '999999');
    render(<VictoryScreen onRestart={vi.fn()} />);
    expect(localStorage.getItem(HIGHSCORE_KEY)).toBe('999999');
  });

  it('ruft onRestart beim Klick auf "Neues Spiel" auf', () => {
    const onRestart = vi.fn();
    render(<VictoryScreen onRestart={onRestart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
