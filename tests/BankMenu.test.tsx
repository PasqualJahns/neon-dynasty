import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BankMenu from '../src/components/BankMenu';
import { useGame } from '../src/context/GameContext';
import { sound } from '../src/utils/soundEngine';

vi.mock('../src/utils/soundEngine', () => ({
  sound: {
    playTrade: vi.fn(),
    playError: vi.fn(),
  },
}));

const mockGameState = vi.hoisted(() => ({
  credits: 50000,
  loanAmount: 0,
  loanInterestRate: 0.05,
  loanDueTurn: null,
  turn: 1,
  logs: [],
  cargo: {},
  cargoCap: 50,
  locationId: 'luna',
}));

const mockColony = vi.hoisted(() => ({
  id: 'luna',
  name: 'Luna',
  connections: ['mars', 'earth'],
  risk: 'low',
}));

const mockTakeLoan = vi.fn();
const mockRepayLoan = vi.fn();

vi.mock('../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({
    gameState: mockGameState,
    takeLoan: mockTakeLoan,
    repayLoan: mockRepayLoan,
    colony: mockColony,
  })),
}));

describe('BankMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGameState.loanAmount = 0;
    mockGameState.credits = 50000;
  });

  it('renders bank title', () => {
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /Konzern-Bank/ })).toBeInTheDocument();
  });

  it('renders back button', () => {
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Zurück zu / })).toBeInTheDocument();
  });

  it('shows debt section', () => {
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByText(/Ausstehender Kredit/)).toBeInTheDocument();
  });

  it('calls takeLoan on loan click', () => {
    const { takeLoan } = useGame();
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    const loanBtn = screen.getByRole('button', { name: /15.000 CR Kredit/ });
    fireEvent.click(loanBtn);
    expect(takeLoan).toHaveBeenCalledWith(15000);
    expect(sound.playTrade).toHaveBeenCalledWith('buy');
  });

  it('calls repayLoan on repay click', () => {
    const { repayLoan } = useGame();
    mockGameState.loanAmount = 15000;
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    const repayBtn = screen.getByRole('button', { name: /Schulden tilgen/ });
    expect(repayBtn).not.toBeDisabled();
    fireEvent.click(repayBtn);
    expect(repayLoan).toHaveBeenCalled();
    expect(sound.playTrade).toHaveBeenCalledWith('sell');
  });

  it('disables repay button when debt is 0', () => {
    render(<BankMenu setActiveBuilding={vi.fn()} />);
    const repayBtn = screen.getByRole('button', { name: /Schulden tilgen/ });
    expect(repayBtn).toBeDisabled();
  });
});