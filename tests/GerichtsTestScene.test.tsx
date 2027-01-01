import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GerichtsTestScene from '../src/components/GerichtsTestScene';

vi.mock('../src/utils/soundEngine', () => ({
  sound: {
    playTrade: vi.fn(),
    playError: vi.fn(),
  },
}));

describe('GerichtsTestScene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    window.AudioContext = vi.fn(() => ({
      state: 'running',
      resume: vi.fn(),
      close: vi.fn(),
      createOscillator: vi.fn(() => ({
        type: 'sine',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      })),
      createGain: vi.fn(() => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      })),
      createBiquadFilter: vi.fn(() => ({
        type: 'lowpass',
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
      })),
    })) as any;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the tribunal terminal overlay', () => {
    const onClose = vi.fn();
    render(<GerichtsTestScene onClose={onClose} />);
    expect(screen.getByText(/HAUS FUGGER \/\/ TRIBUNAL-TERMINAL/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /SCHLIESSEN/ })).toBeInTheDocument();
    expect(screen.getByText(/Verteidigung/)).toBeInTheDocument();
    expect(screen.getByText(/Gegenklage/)).toBeInTheDocument();
  });

  it('starts a defense case when mode button clicked', () => {
    render(<GerichtsTestScene onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Verteidigung/ }));
    expect(screen.queryByText(/VORBEREITUNG/)).not.toBeNull();
  });

  it('opens and closes via onClose', () => {
    const onClose = vi.fn();
    const { unmount } = render(<GerichtsTestScene onClose={onClose} />);
    expect(screen.getByText(/HAUS FUGGER \/\/ TRIBUNAL-TERMINAL/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /SCHLIESSEN/ }));
    expect(onClose).toHaveBeenCalled();
    unmount();
  });
});