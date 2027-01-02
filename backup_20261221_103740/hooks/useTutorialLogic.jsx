import { useState, useCallback } from 'react';
import { TUTORIAL_STEPS, processYearEnd } from '../data/gameData';

export const useTutorialLogic = (gameState, setGameState) => {
  const [tutorial, setTutorial] = useState(gameState.tutorial);

  const currentTutorialStep = tutorial.completed || tutorial.skipped ? null : TUTORIAL_STEPS[tutorial.step];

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

  const resolveEvent = useCallback((choice) => {
    setGameState((prev) => {
      let delta = 0;
      let msg = '';
      if (choice.risk) {
        if (Math.random() > 0.5) {
          delta = choice.winCredits;
          msg = choice.logWin;
          // sound.playSuccess() - handled elsewhere
        } else {
          delta = choice.loseCredits;
          msg = choice.logLose;
          // sound.playError() - handled elsewhere
        }
      } else {
        delta = choice.creditDelta || 0;
        msg = choice.log;
        // sound.playClick() - handled elsewhere
      }
      return {
        ...prev,
        credits: Math.max(0, prev.credits + delta),
        logs: ['[Monat ' + prev.turn + '] ' + msg, ...prev.logs.slice(0, 14)]
      };
    });
    setTutorial((prev) => ({ ...prev, activeEvent: null }));
  }, []);

  const yearEndEffect = useCallback(() => {
    if (gameState.turn % 12 === 0) {
      setGameState((prev) => processYearEnd(prev));
    }
  }, [gameState.turn]);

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