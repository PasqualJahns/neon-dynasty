import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductionMenuShell from '../src/components/ProductionMenuShell';
import { useGame } from '../src/context/GameContext';

vi.mock('../src/utils/soundEngine', () => ({ sound: { playClick: vi.fn() } }));
vi.mock('../src/components/submenus/HabitationMenu', () => ({ HabitationMenu: () => <div>habitation</div> }));
vi.mock('../src/components/submenus/DepotSubmenu', () => ({ DepotSubmenu: () => <div>depot</div> }));
vi.mock('../src/components/submenus/OfficeSubmenu', () => ({ OfficeSubmenu: () => <div>office</div> }));
vi.mock('../src/components/submenus/OverviewSubmenu', () => ({ OverviewSubmenu: () => <div>overview</div> }));
vi.mock('../src/components/submenus/GroundMenu', () => ({ GroundMenu: () => <div>ground</div> }));
vi.mock('../src/components/submenus/FleetMenu', () => ({ FleetMenu: () => <div>fleet</div> }));
vi.mock('../src/components/submenus/AtmosphericMenu', () => ({ AtmosphericMenu: () => <div>atmospheric</div> }));
vi.mock('../src/components/submenus/TravelSubmenu', () => ({ default: () => <div>travel</div> }));

const mockGameState = vi.hoisted(() => ({
  credits: 100000,
  turn: 1,
  year: 2019,
  officeIdx: 0,
  locationId: 'earth',
  branchOffices: {} as Record<string, { turnOpened: number; level: number }>,
}));

const mockOpenBranchOffice = vi.fn();
const mockTravel = vi.fn();
const mockTransportGoods = vi.fn();
const mockTransportGoodsBatch = vi.fn();

vi.mock('../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({
    gameState: mockGameState,
    travel: mockTravel,
    transportGoods: mockTransportGoods,
    transportGoodsBatch: mockTransportGoodsBatch,
    openBranchOffice: mockOpenBranchOffice,
  })),
}));

const renderShell = () =>
  render(
    <ProductionMenuShell
      setActiveBuilding={vi.fn()}
      setSelectedColonyId={vi.fn()}
    />,
  );

describe('ProductionMenuShell Kontor-Gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGameState.branchOffices = {};
    mockGameState.credits = 100000;
  });

  it('zeigt Eröffnungs-Dialog statt Menü ohne Kontor', () => {
    renderShell();
    expect(screen.getByRole('heading', { name: /Kontor auf Earth eröffnen/ })).toBeInTheDocument();
    expect(screen.queryByText('overview')).not.toBeInTheDocument();
  });

  it('ruft openBranchOffice beim Kauf-Klick', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: /Kontor eröffnen/ }));
    expect(mockOpenBranchOffice).toHaveBeenCalledWith('earth');
  });

  it('deaktiviert Kauf-Button bei zu wenig Credits', () => {
    mockGameState.credits = 100;
    renderShell();
    const buyBtn = screen.getByRole('button', { name: /Nicht genug Credits/ });
    expect(buyBtn).toBeDisabled();
    fireEvent.click(buyBtn);
    expect(mockOpenBranchOffice).not.toHaveBeenCalled();
  });

  it('zeigt das Menü wieder, wenn ein Kontor existiert', () => {
    mockGameState.branchOffices = { earth: { turnOpened: 1, level: 1 } };
    renderShell();
    expect(screen.queryByRole('heading', { name: /Kontor auf Earth eröffnen/ })).not.toBeInTheDocument();
    expect(screen.getByText('overview')).toBeInTheDocument();
  });
});
