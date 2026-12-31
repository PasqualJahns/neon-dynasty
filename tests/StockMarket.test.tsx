import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StockMarket from '../src/components/StockMarket';
import { useGame } from '../src/context/GameContext';

vi.mock('../src/utils/soundEngine', () => ({
  sound: {
    playTrade: vi.fn(),
    playError: vi.fn(),
  },
}));

const mockGameState = vi.hoisted(() => ({
  credits: 10000,
  heat: 10,
  stockPrices: { tyrell: 100, wallace: 120, underworld: 40, citizen: 80 },
  stocks: {},
  colony: { name: 'Luna', connections: ['mars', 'earth'] },
}));

const mockBuyStock = vi.fn();
const mockSellStock = vi.fn();

vi.mock('../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({
    gameState: mockGameState,
    colony: mockGameState.colony,
    buyStock: mockBuyStock,
    sellStock: mockSellStock,
    updateHeat: vi.fn(),
    updateFactionReputation: vi.fn(),
  })),
}));

describe('StockMarket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders stock market title', () => {
    render(<StockMarket setActiveBuilding={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /Neo-Börse/ })).toBeInTheDocument();
  });

  it('renders stock list with prices', () => {
    render(<StockMarket setActiveBuilding={vi.fn()} />);
    expect(screen.getByText(/Tyrell Corporation/)).toBeInTheDocument();
    expect(screen.getByText(/Wallace Corp/)).toBeInTheDocument();
    expect(screen.getByText(/Underworld Syndicate/)).toBeInTheDocument();
    expect(screen.getByText(/Citizen Trust/)).toBeInTheDocument();
  });

  it('shows buy and sell buttons', () => {
    render(<StockMarket setActiveBuilding={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /Kaufen/ }).length).toBeGreaterThan(0);
  });

  it('calls buyStock on buy click', () => {
    const { buyStock } = useGame();
    render(<StockMarket setActiveBuilding={vi.fn()} />);
    const buyBtns = screen.getAllByRole('button', { name: /Kaufen/ });
    fireEvent.click(buyBtns[0]);
    expect(buyStock).toHaveBeenCalled();
  });

  it('shows heat warning when heat > 50', () => {
    mockGameState.heat = 70;
    render(<StockMarket setActiveBuilding={vi.fn()} />);
    expect(screen.getByText(/Heat 70\/100/)).toBeInTheDocument();
  });
});