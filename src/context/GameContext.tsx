import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import type { GameState, Colony, Good, Updater, NoirEvent } from '../types/game';
import type { EmployeeRole, Employee } from '../types/state';
import { INITIAL_STATE, STORAGE_KEY } from '../data/gameData';

import {
  travelAction,
  buyAction,
  sellAction,
  sellToColonyAction,
  storeGoodAction,
  takeGoodAction,
  upgradeDepotAction,
  buildFactoryAction,
  expandCargoCapAction,
  getPrice,
  getCurrentColony,
  getUsedCargo,
} from '../services/gameActions';
import {
  buyBlackMarketAction,
  sellBlackMarketAction,
} from '../services/blackMarketActions';
import {
  hireEmployeeAction,
  fireEmployeeAction,
  payEmployeeWagesAction,
  openBranchOfficeAction,
  upgradeBranchOfficeAction,
} from '../services/employeeActions';
import {
  voightKampffTestAction,
} from '../services/voightKampffActions';
import {
  createReplicantHunt,
  completeReplicantHunt,
} from '../services/replicantHuntActions';
import {
  tickWeather,
} from '../services/weatherActions';
import { triggerRandomEvent } from '../services/eventActions';

interface GameContextType {
  gameState: GameState;
  dispatch: React.Dispatch<Updater<GameState>>;
  colony: Colony;
  usedCargo: number;
  credits: number;
  employees: Employee[];
  employeeSlots: number;
  weather: GameState['weather'];
  weatherTurns: GameState['weatherTurns'];
  employeeReplicantStatus: GameState['employeeReplicantStatus'];
  activeReplicantHunt: GameState['activeReplicantHunt'];
  replicantBountiesCollected: GameState['replicantBountiesCollected'];
  getPrice: (colony: Colony, good: Good) => number;
  travel: (targetId: string) => void;
  buy: (good: Good, amount?: number) => void;
  sell: (good: Good, amount?: number) => void;
  sellToColony: (goodId: string, amount: number, targetColonyId: string) => void;
  storeGood: (goodId: string, amount?: number) => void;
  takeGood: (goodId: string, amount?: number) => void;
  upgradeDepot: () => void;
  buildFactory: (goodId: string) => void;
  expandCargoCap: () => void;
  buyBlackMarket: (goodId: string, amount?: number) => void;
  sellBlackMarket: (goodId: string, amount?: number) => void;
  addLog: (message: string) => void;
  resetGame: () => void;
  saveGame: () => void;
  loadGame: () => boolean;
  wait: () => void;
  takeLoan: (amount: number) => void;
  repayLoan: (amount: number) => void;
  updateHeat: (delta: number) => void;
  updateFactionReputation: (factionId: string, delta: number) => void;
  buyStock: (stockId: string, amount: number) => void;
  sellStock: (stockId: string, amount: number) => void;
  hireEmployee: (role: string) => void;
  fireEmployee: (employeeId: string) => void;
  openBranchOffice: (colonyId: string) => void;
  upgradeBranchOffice: (colonyId: string) => void;
  voightKampffTest: (employeeId: string) => void;
  createReplicantHunt: () => void;
  completeReplicantHunt: (success: boolean) => void;
  activeEvent: NoirEvent | null;
  eventHistory: string[];
  respondToEvent: (choiceIndex: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

function gameReducer(state: GameState, updater: Updater<GameState>): GameState {
  const change = typeof updater === 'function' ? updater(state) : updater;
  return { ...state, ...change };
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (err) {
      console.error('Speichern fehlgeschlagen:', err);
    }
  }, [gameState]);

  const colony = getCurrentColony(gameState);
  const usedCargo = getUsedCargo(gameState.cargo);

  const dispatchAction = useCallback(
    (action: (state: GameState) => Partial<GameState> | null) => {
      dispatch((prev) => {
        const result = action(prev);
        if (!result) return prev;
        return { ...prev, ...result };
      });
    },
    [],
  );

  const addLog = useCallback((message: string) => {
    dispatch((prev) => ({
      logs: [message, ...prev.logs.slice(0, 14)],
    }));
  }, []);

  const travel = useCallback(
    (targetId: string) => {
      dispatchAction((state) => travelAction(state, targetId));
    },
    [dispatchAction],
  );

  const buy = useCallback(
    (good: Good, amount: number = 1) => {
      dispatchAction((state) => buyAction(state, colony, good, amount));
    },
    [dispatchAction, colony],
  );

  const sell = useCallback(
    (good: Good, amount: number = 1) => {
      dispatchAction((state) => sellAction(state, colony, good, amount));
    },
    [dispatchAction, colony],
  );

  const sellToColony = useCallback(
    (goodId: string, amount: number, targetColonyId: string) => {
      dispatchAction((state) => sellToColonyAction(state, goodId, amount, targetColonyId));
    },
    [dispatchAction],
  );

  const storeGood = useCallback(
    (goodId: string, amount: number = 1) => {
      dispatchAction((state) => storeGoodAction(state, colony, goodId, amount));
    },
    [dispatchAction, colony],
  );

  const takeGood = useCallback(
    (goodId: string, amount: number = 1) => {
      dispatchAction((state) => takeGoodAction(state, colony, goodId, amount));
    },
    [dispatchAction, colony],
  );

  const upgradeDepot = useCallback(() => {
    dispatchAction((state) => upgradeDepotAction(state, colony));
  }, [dispatchAction, colony]);

  const buildFactory = useCallback(
    (goodId: string) => {
      dispatchAction((state) => buildFactoryAction(state, colony, goodId));
    },
    [dispatchAction, colony],
  );

  const expandCargoCap = useCallback(() => {
    dispatchAction((state) => expandCargoCapAction(state));
  }, [dispatchAction]);

  const buyBlackMarket = useCallback(
    (goodId: string, amount: number = 1) => {
      dispatchAction((state) => buyBlackMarketAction(state, goodId, amount));
    },
    [dispatchAction],
  );

  const sellBlackMarket = useCallback(
    (goodId: string, amount: number = 1) => {
      dispatchAction((state) => sellBlackMarketAction(state, goodId, amount));
    },
    [dispatchAction],
  );

  const wait = useCallback(() => {
    let nextTimeOfDay: 'day' | 'night' = 'day';
    dispatchAction((prev) => {
      const nextTurn = (prev.turn || 1) + 1;
      nextTimeOfDay = prev.timeOfDay === 'day' ? 'night' : 'day';
      const interest = Math.floor(((prev.loanAmount || 0) * (prev.loanInterestRate || 0.05)) * 100) / 100;
      const nextCredits = Math.max(0, (prev.credits || 0) - interest);
      const nextLoanAmount = interest > 0 ? (prev.loanAmount || 0) + interest : prev.loanAmount || 0;
      const nextHeat = Math.max(0, (prev.heat || 0) - 1);
      const nextStockPrices: Record<string, number> = {};
      for (const [id, price] of Object.entries(prev.stockPrices || {})) {
        const change = (Math.random() * 6 - 3) / 100;
        nextStockPrices[id] = Math.round((price * (1 + change)) * 100) / 100;
      }

      const nextState: Partial<GameState> = {
        turn: nextTurn,
        timeOfDay: nextTimeOfDay,
        credits: nextCredits,
        loanAmount: nextLoanAmount,
        heat: nextHeat,
        stockPrices: nextStockPrices,
        logs: [
          interest > 0
            ? `[Turn ${nextTurn}] Zinsen ${interest.toLocaleString('de-DE')} CR fällig. Heat ${nextHeat}.`
            : `[Turn ${nextTurn}] Zeit vergangen. Heat ${nextHeat}.`,
          ...prev.logs.slice(0, 14),
        ],
      };

      // Zufälliges Event auslösen (basierend auf neuem State)
      const event = triggerRandomEvent({
        ...prev,
        ...nextState,
        turn: nextTurn,
        heat: nextHeat,
      } as GameState);
      if (event) {
        nextState.activeEvent = event;
        nextState.logs = [
          `⚡ Ereignis: ${event.title}`,
          ...(nextState.logs || []).slice(0, 14),
        ];
      }

      // Mitarbeitergehälter abziehen
      const wages = payEmployeeWagesAction(nextState as GameState);
      if (wages.credits !== undefined) nextState.credits = wages.credits;
      if (wages.logs) nextState.logs = [...(wages.logs || []), ...(nextState.logs || [])].slice(0, 15);

      // Wetter-Tick pro Turn
      const weatherUpdate = tickWeather(nextState as GameState);
      if (weatherUpdate.weather !== undefined) nextState.weather = weatherUpdate.weather;
      if (weatherUpdate.weatherTurns !== undefined) nextState.weatherTurns = weatherUpdate.weatherTurns;
      if (weatherUpdate.heat !== undefined) nextState.heat = weatherUpdate.heat;
      if (weatherUpdate.logs) nextState.logs = [...(weatherUpdate.logs || []), ...(nextState.logs || [])].slice(0, 15);

      // Abgelaufene Replicant-Jagd automatisch fehlschlagen lassen
      const hunt = nextState.activeReplicantHunt;
      if (hunt && (nextState.turn || 1) >= hunt.deadline) {
        const failed = completeReplicantHunt(nextState as GameState, false);
        if (failed) {
          nextState.activeReplicantHunt = failed.activeReplicantHunt;
          nextState.heat = failed.heat ?? nextState.heat;
          nextState.factionReputation = failed.factionReputation ?? nextState.factionReputation;
          nextState.logs = [...(failed.logs || []), ...(nextState.logs || [])].slice(0, 15);
        }
      }

      return nextState;
    });
    addLog(
      `Warte: Turn ${(gameState.turn || 1) + 1}, ${nextTimeOfDay === 'day' ? 'Tag' : 'Nacht'}.`,
    );
  }, [dispatchAction, addLog, gameState.turn, gameState.timeOfDay]);

  const takeLoan = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      dispatchAction((prev) => ({
        credits: (prev.credits || 0) + amount,
        loanAmount: (prev.loanAmount || 0) + amount,
        loanDueTurn: (prev.turn || 1) + 12, // Rückzahlung in 12 Turns
        logs: [
          `[Turn ${prev.turn}] Kredit über ${amount.toLocaleString('de-DE')} CR aufgenommen.`,
          ...prev.logs.slice(0, 14),
        ],
      }));
      addLog(`Kredit über ${amount.toLocaleString('de-DE')} CR aufgenommen.`);
    },
    [dispatchAction, addLog],
  );

  const repayLoan = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      dispatchAction((prev) => {
        const payable = Math.min(prev.credits || 0, prev.loanAmount || 0, amount);
        if (payable <= 0) return prev;
        return {
          credits: (prev.credits || 0) - payable,
          loanAmount: (prev.loanAmount || 0) - payable,
          logs: [
            `[Turn ${prev.turn}] ${payable.toLocaleString('de-DE')} CR Kredit getilgt.`,
            ...prev.logs.slice(0, 14),
          ],
        };
      });
      addLog(`${amount.toLocaleString('de-DE')} CR Kredit getilgt.`);
    },
    [dispatchAction, addLog],
  );

  const updateHeat = useCallback(
    (delta: number) => {
      dispatchAction((prev) => ({
        heat: Math.min(100, Math.max(0, (prev.heat || 0) + delta)),
      }));
    },
    [dispatchAction],
  );

  const updateFactionReputation = useCallback(
    (factionId: string, delta: number) => {
      dispatchAction((prev) => ({
        factionReputation: {
          ...prev.factionReputation,
          [factionId]: Math.min(100, Math.max(-100, (prev.factionReputation?.[factionId] || 50) + delta)),
        },
      }));
    },
    [dispatchAction],
  );

  const buyStock = useCallback(
    (stockId: string, amount: number) => {
      if (amount <= 0) return;
      dispatchAction((prev) => {
        const price = (prev.stockPrices?.[stockId] || 100) * amount;
        if ((prev.credits || 0) < price) return prev;
        const existing = prev.stocks?.[stockId];
        const newAmount = (existing?.amount || 0) + amount;
        const newAvgPrice =
          existing && existing.amount > 0
            ? (existing.avgPrice * existing.amount + (prev.stockPrices?.[stockId] || 100) * amount) / newAmount
            : prev.stockPrices?.[stockId] || 100;
        return {
          credits: (prev.credits || 0) - price,
          stocks: {
            ...prev.stocks,
            [stockId]: { amount: newAmount, avgPrice: newAvgPrice },
          },
          logs: [
            `[Turn ${prev.turn}] ${amount}x ${stockId} gekauft für ${price.toLocaleString('de-DE')} CR.`,
            ...prev.logs.slice(0, 14),
          ],
        };
      });
      addLog(`${amount}x ${stockId} gekauft.`);
    },
    [dispatchAction, addLog],
  );

  const sellStock = useCallback(
    (stockId: string, amount: number) => {
      if (amount <= 0) return;
      dispatchAction((prev) => {
        const existing = prev.stocks?.[stockId];
        if (!existing || existing.amount < amount) return prev;
        const price = (prev.stockPrices?.[stockId] || 100) * amount;
        const newAmount = existing.amount - amount;
        return {
          credits: (prev.credits || 0) + price,
          stocks:
            newAmount === 0
              ? Object.fromEntries(
                  Object.entries(prev.stocks || {}).filter(([k]) => k !== stockId),
                )
              : {
                  ...prev.stocks,
                  [stockId]: { ...existing, amount: newAmount },
                },
          logs: [
            `[Turn ${prev.turn}] ${amount}x ${stockId} verkauft für ${price.toLocaleString('de-DE')} CR.`,
            ...prev.logs.slice(0, 14),
          ],
        };
      });
      addLog(`${amount}x ${stockId} verkauft.`);
    },
    [dispatchAction, addLog],
  );

  const hireEmployee = useCallback(
    (role: string) => {
      dispatchAction((prev) => hireEmployeeAction(prev, role as EmployeeRole));
      addLog(`Mitarbeiter (${role}) eingestellt.`);
    },
    [dispatchAction, addLog],
  );

  const fireEmployee = useCallback(
    (employeeId: string) => {
      dispatchAction((prev) => fireEmployeeAction(prev, employeeId));
      addLog(`Mitarbeiter entlassen.`);
    },
    [dispatchAction, addLog],
  );

  const openBranchOffice = useCallback(
    (colonyId: string) => {
      dispatchAction((prev) => openBranchOfficeAction(prev, colonyId));
      addLog(`Niederlassung eröffnet: ${colonyId}.`);
    },
    [dispatchAction, addLog],
  );

  const upgradeBranchOffice = useCallback(
    (colonyId: string) => {
      dispatchAction((prev) => upgradeBranchOfficeAction(prev, colonyId));
      addLog(`Niederlassung erweitert: ${colonyId}.`);
    },
    [dispatchAction, addLog],
  );

  const voightKampffTest = useCallback(
    (employeeId: string) => {
      dispatchAction((prev) => voightKampffTestAction(prev, employeeId));
      addLog(`Voight-Kampff-Test für Mitarbeiter ${employeeId} durchgeführt.`);
    },
    [dispatchAction, addLog],
  );

  const createReplicantHuntCb = useCallback(() => {
    dispatchAction((prev) => createReplicantHunt(prev));
    addLog('Neue Kopfgeld-Mission ausgeschrieben.');
  }, [dispatchAction, addLog]);

  const completeReplicantHuntCb = useCallback(
    (success: boolean) => {
      dispatchAction((prev) => completeReplicantHunt(prev, success));
      addLog(success ? 'Kopfgeld-Mission erfolgreich abgeschlossen.' : 'Kopfgeld-Mission fehlgeschlagen.');
    },
    [dispatchAction, addLog],
  );

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch(INITIAL_STATE);
  }, []);

  const saveGame = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      addLog('Spielstand manuell gespeichert.');
    } catch (err) {
      console.error('Manuelles Speichern fehlgeschlagen:', err);
      addLog('Speichern fehlgeschlagen.');
    }
  }, [gameState, addLog]);

  const loadGame = useCallback((): boolean => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw) as GameState;
      dispatch(saved);
      addLog('Spielstand geladen.');
      return true;
    } catch (err) {
      console.error('Laden fehlgeschlagen:', err);
      addLog('Laden fehlgeschlagen.');
      return false;
    }
  }, [addLog]);

  const respondToEvent = useCallback(
    (choiceIndex: number) => {
      dispatch((prev) => {
        const event = prev.activeEvent;
        if (!event) return prev;
        const choice = event.choices[choiceIndex];
        if (!choice) return prev;

        const update: Partial<GameState> = {
          activeEvent: null,
          eventHistory: [...prev.eventHistory, `Event "${event.title}": ${choice.log || choice.label}`],
        };

        if (choice.creditDelta !== undefined) {
          update.credits = (prev.credits || 0) + choice.creditDelta;
        }
        if (choice.repDelta !== undefined) {
          update.reputation = (prev.reputation || 0) + choice.repDelta;
        }

        if (choice.risk) {
          const success = Math.random() < 0.5;
          if (success) {
            update.credits = (prev.credits || 0) + (choice.winCredits || 0);
            update.eventHistory = [
              ...prev.eventHistory,
              choice.logWin || 'Risiko erfolgreich.',
            ];
          } else {
            update.credits = (prev.credits || 0) + (choice.loseCredits || 0);
            update.eventHistory = [
              ...prev.eventHistory,
              choice.logLose || 'Risiko fehlgeschlagen.',
            ];
          }
        }

        return { ...prev, ...update };
      });
    },
    []
  );

  const value: GameContextType = {
    gameState,
    dispatch,
    colony,
    usedCargo,
    getPrice: (c, g) => getPrice(gameState, c, g),
    travel,
    buy,
    sell,
    sellToColony,
    storeGood,
    takeGood,
    upgradeDepot,
    buildFactory,
    expandCargoCap,
    buyBlackMarket,
    sellBlackMarket,
    addLog,
    resetGame,
    saveGame,
    loadGame,
    wait,
    takeLoan,
    repayLoan,
    updateHeat,
    updateFactionReputation,
    buyStock,
    sellStock,
    hireEmployee,
    fireEmployee,
    openBranchOffice,
    upgradeBranchOffice,
    voightKampffTest,
    createReplicantHunt: createReplicantHuntCb,
    completeReplicantHunt: completeReplicantHuntCb,
    credits: gameState.credits,
    employees: gameState.employees,
    employeeSlots: gameState.employeeSlots,
    weather: gameState.weather,
    weatherTurns: gameState.weatherTurns,
    employeeReplicantStatus: gameState.employeeReplicantStatus,
    activeReplicantHunt: gameState.activeReplicantHunt,
    replicantBountiesCollected: gameState.replicantBountiesCollected,
    activeEvent: gameState.activeEvent,
    eventHistory: gameState.eventHistory,
    respondToEvent,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = (): GameContextType => {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame muss innerhalb eines GameProvider verwendet werden.');
  }
  return ctx;
};