import type { GameState, Updater } from '../types/game';

export const useBuildingActionsHandlers = (
  _gameState: GameState,
  _updateState: (updater: Updater<GameState>) => void,
  _addLog: (message: string) => void
) => {
  return { handleBuy: () => {}, handleSell: () => {}, handleTravel: () => {}, buildFactory: () => {}, buyColony: () => {}, upgradeDepot: () => {}, buyClone: () => {}, sabotageRival: () => {} };
};