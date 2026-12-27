import { useState, useCallback } from 'react';
import { TUTORIAL_STEPS, processYearEnd } from '../data/gameData';
import type { GameState, Updater, Tutorial, NoirEventChoice } from '../types/game';

interface TutorialStep {
  id: string;
  title: string;
  text: string;
  final?: boolean;
  [key: string]: any;
}

export const useTutorialLogic = (
  gameState: GameState,
  setGameState: (updater: Updater<GameState>) => void
) => {
  const [tutorial, setTutorial] = useState<Tutorial>(gameState.tutorial);

  const currentTutorialStep = tutorial.completed || tutorial.skipped ? null : (TUTORIAL_STEPS as TutorialStep[])[tutorial.step];

  const nextTutorialStep = useCallback(() => {
    if (!currentTutorialStep) return;
    if (currentTutorialStep.final) {
      setTutorial((prev) => ({ ...prev, completed: true }));
      return;
    }
    setTutorial((prev) => ({ ...prev, step: prev.step + 1 }));
  }, [currentTutorialStep]);

  const skipTutorial = useCallback(() => {
    setTutorial((prev) => ({ ...prev, skipped: true }));
  }, []);

  const resolveEvent = useCallback((choice: NoirEventChoice) => {
    setGameState((prev) => {
      let delta = 0;
      let msg = '';
      if (choice.risk) {
        if (Math.random() > 0.5) {
          delta = choice.winCredits || 0;
          msg = choice.logWin || '';
        } else {
          delta = choice.loseCredits || 0;
          msg = choice.logLose || '';
        }
      } else {
        delta = choice.creditDelta || 0;
        msg = choice.log || '';
      }
      return {
        ...prev,
        credits: Math.max(0, prev.credits + delta),
        logs: ['[Monat ' + prev.turn + '] ' + msg, ...prev.logs.slice(0, 14)]
      };
    });
    setTutorial((prev) => ({ ...prev, activeEvent: null }));
  }, []);

  const yearEndEffect = useCallback((state: GameState): GameState => {
    if (state.turn % 12 === 0) {
      return processYearEnd(state);
    }
    return state;
  }, []);

  return {
    tutorial,
    setTutorial,
    currentTutorialStep,
    nextTutorialStep,
    skipTutorial,
    resolveEvent,
    yearEndEffect
  };
};