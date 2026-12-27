import { useState, useEffect, useCallback } from 'react';
import { INITIAL_STATE, STORAGE_KEY } from '../data/gameData';
import type { GameState, Updater } from '../types/game';

export const useGameStateManagement = () => {
  const loadSavedGame = useCallback((): GameState => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_STATE;
      const parsed = JSON.parse(raw);
      return {
        ...INITIAL_STATE,
        ...parsed,
        market: parsed.market || {},
        tutorial: parsed.tutorial || { step: 0, completed: false, skipped: false },
      } as GameState;
    } catch {
      return INITIAL_STATE;
    }
  }, []);

  const [gameState, setGameState] = useState<GameState>(loadSavedGame);

  // Auto-save
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (err) {
      console.error('Speichern fehlgeschlagen:', err);
    }
  }, [gameState]);

  const updateState = useCallback((updater: Updater<GameState>) => {
    setGameState((prev) => (typeof updater === 'function' ? { ...prev, ...updater(prev) } : { ...prev, ...updater }));
  }, []);

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setGameState(INITIAL_STATE);
  }, []);

  return { gameState, updateState, resetGame, loadSavedGame };
};