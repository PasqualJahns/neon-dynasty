import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DockMenu from '../src/components/DockMenu';

const mockTravel = vi.fn();

const mockGameState = vi.hoisted(() => ({
  credits: 50000,
  debt: 0,
  turn: 1,
  logs: [],
  cargo: { he3: 10 },
  cargoCap: 50,
  locationId: 'luna',
  rivals: [],
}));

const mockColony = vi.hoisted(() => ({
  id: 'luna',
  name: 'Luna',
  connections: ['earth', 'mars'],
  risk: 'low',
}));

const mockColonies = vi.hoisted(() => [
  { id: 'luna', name: 'Luna', connections: ['earth', 'mars'], risk: 'low' },
  { id: 'earth', name: 'Earth', connections: ['luna', 'mars'], risk: 'low' },
  { id: 'mars', name: 'Mars', connections: ['luna', 'earth'], risk: 'medium' },
]);

vi.mock('../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({
    gameState: mockGameState,
    colony: mockColony,
    travel: mockTravel,
  })),
}));

vi.mock('../src/data/gameData', () => ({
  COLONIES: mockColonies,
}));

describe('DockMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTravel.mockClear();
  });

  it('renders dock title', () => {
    render(<DockMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /Raumdock/ })).toBeInTheDocument();
  });

  it('renders back button', () => {
    render(<DockMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Zurück zu / })).toBeInTheDocument();
  });

  it('shows cargo info', () => {
    render(<DockMenu setActiveBuilding={vi.fn()} />);
    expect(screen.getByText(/Frachtraum:/)).toBeInTheDocument();
  });

  it('calls travel on click of enabled colony button', () => {
    render(<DockMenu setActiveBuilding={vi.fn()} />);
    const marsBtn = screen.getByRole('button', { name: /Mars/ });
    fireEvent.click(marsBtn);
    expect(mockTravel).toHaveBeenCalledWith('mars');
  });

  it('disables travel button for current location', () => {
    render(<DockMenu setActiveBuilding={vi.fn()} />);
    const lunaBtns = screen.getAllByRole('button', { name: /Luna/ });
    const lunaBtn = lunaBtns.find((b) => b.disabled);
    expect(lunaBtn).toBeDisabled();
  });
});