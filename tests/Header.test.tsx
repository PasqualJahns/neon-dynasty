import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Header } from '../src/components/Header';

const baseGameState = {
  credits: 15000,
  cargo: { korn: 10 },
  cargoCap: 100,
  age: 30,
  clones: 1,
  turn: 5,
  timeOfDay: 'day' as const,
  heat: 20,
  factionReputation: { police: 50, underworld: 50 },
  weather: 'clear',
  weatherTurns: 2,
};

const baseProps = {
  gameState: baseGameState,
  lastSaved: '17:00',
  isMuted: false,
  toggleMute: vi.fn(),
  isMusicOn: false,
  toggleMusic: vi.fn(),
  resetGame: vi.fn(),
  saveGame: vi.fn(),
  loadGame: vi.fn(),
  wait: vi.fn(),
  waitMultipleTurns: vi.fn(),
};

describe('Header', () => {
  it('zeigt die Kern-Statistiken (Credits, Frachtraum, Heat) an', () => {
    render(<Header {...baseProps} />);
    expect(screen.getByText('CREDITS')).not.toBeNull();
    expect(screen.getByText('FRACHTRAUM')).not.toBeNull();
    expect(screen.getByText(/Heat 20\/100/)).not.toBeNull();
  });

  it('blendet Sekundär-Statistiken responsiv aus (hidden sm:block / md:flex)', () => {
    render(<Header {...baseProps} />);
    expect(screen.getByText('ALTER / KLONE').parentElement?.className).toContain('hidden sm:block');
    expect(screen.getByText('MONAT').parentElement?.className).toContain('hidden sm:block');
  });

  it('Warte-Button ruft wait() auf', () => {
    render(<Header {...baseProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Warte' }));
    expect(baseProps.wait).toHaveBeenCalledTimes(1);
  });
});
