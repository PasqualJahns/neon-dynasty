import { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import type { GameState, Colony, Good, Updater, NoirEvent, Rival } from '../types/game';
import type { TransportItem } from '../services/travelActions';
import type { EmployeeRole, Employee } from '../types/state';
import { INITIAL_STATE, STORAGE_KEY } from '../data/gameData';
import { CREDIT_INTEREST_RATE, CREDIT_LOAN_DUE_TURNS } from '../data/constants';
import { useToast } from '../hooks/useToast';

import {
  travelAction,
  transportGoodsAction,
  transportGoodsBatchAction,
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
import {
  travelToOffworld,
  emigrateToOffworld,
  discoverOffworldColony,
} from '../services/offworldActions';
import {
  tickCorporationEvent,
  tickActiveCorporationEvent,
  applyEventPriceModifier,
} from '../services/corporationEvents';
import {
  acceptMissionAction,
  completeMissionAction,
  failMissionAction,
  tickMissionsAction,
} from '../services/missionActions';
import { generateMissions } from '../data/missions';
import { processYearEnd } from '../data/yearEnd';
import { advertiseAction, marryAction } from '../services/advertisingActions';
import {
  startCourtCase,
  hireLawyer,
  pleadGuilty,
  deliverVerdict,
  beginCourtNegotiation,
  negotiateCourtCase,
  concludeCourtNegotiation,
} from '../services/courtActions';

interface GameContextType {
  gameState: GameState;
  dispatch: React.Dispatch<Updater<GameState>>;
  colony: Colony;
  usedCargo: number;
  credits: number;
  heat: number;
  employees: Employee[];
  employeeSlots: number;
  weather: GameState['weather'];
  weatherTurns: GameState['weatherTurns'];
  employeeReplicantStatus: GameState['employeeReplicantStatus'];
  activeReplicantHunt: GameState['activeReplicantHunt'];
  replicantBountiesCollected: GameState['replicantBountiesCollected'];
  currentRealm: GameState['currentRealm'];
  offworldColonies: GameState['offworldColonies'];
  corporationEvent: GameState['corporationEvent'];
  emigrated: GameState['emigrated'];
  missions: GameState['missions'];
  generateMissions: (count?: number) => void;
  acceptMission: (missionId: string) => void;
  completeMission: (missionId: string) => void;
  failMission: (missionId: string) => void;
  travelToOffworld: (colonyId: string) => void;
  emigrateToOffworld: (colonyId: string) => void;
  discoverOffworldColony: (colonyId: string) => void;
  applyEventPriceModifier: (basePrice: number, goodId: string) => number;
  getPrice: (colony: Colony, good: Good) => number;
  travel: (targetId: string) => void;
  transportGoods: (
    shipId: string,
    targetColonyId: string,
    goodId: string,
    amount: number,
  ) => void;
  transportGoodsBatch: (
    shipId: string,
    targetColonyId: string,
    items: { goodId: string; amount: number }[],
  ) => void;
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
  waitMultipleTurns: (turns: number) => void;
  takeLoan: (amount: number) => void;
  repayLoan: (amount: number) => void;
  updateHeat: (delta: number) => void;
  updateFactionReputation: (factionId: string, delta: number) => void;
  buyStock: (stockId: string, amount: number) => void;
  sellStock: (stockId: string, amount: number) => void;
  rivals: Rival[];
  hireEmployee: (role: string) => void;
  fireEmployee: (employeeId: string) => void;
  openBranchOffice: (colonyId: string) => void;
  upgradeBranchOffice: (colonyId: string) => void;
  voightKampffTest: (employeeId: string) => void;
  createReplicantHunt: () => void;
  completeReplicantHunt: (success: boolean) => void;
  advertise: () => void;
  marry: (rivalId: string) => void;
  advertisingActive: boolean;
  advertisingUntilTurn: number;
  advertisingColonyId: string | null;
  marriedTo: string | null;
  weddingTurn: number | null;
  /* Gericht */
  courtCaseActive: boolean;
  courtCaseUntilTurn: number;
  courtCaseSeverity: 'low' | 'medium' | 'high';
  courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  courtCasePhase: 'idle' | 'negotiation' | 'verdict';
  courtCaseRound: number;
  courtCaseInfluence: number;
  courtCaseNegotiationLog: string[];
  hireLawyer: (lawyerType: 'cheap' | 'expensive' | 'prestige') => void;
  pleadGuilty: () => void;
  deliverVerdict: () => void;
  startCourtCase: (severity: 'low' | 'medium' | 'high') => void;
  beginCourtNegotiation: () => void;
  negotiateCourtCase: (choice: 'friendly' | 'aggressive' | 'bribe' | 'silent' | 'emotional') => void;
  concludeCourtNegotiation: () => void;
  activeEvent: NoirEvent | null;
  eventHistory: string[];
  respondToEvent: (choiceIndex: number) => void;
  /** Toast-API für UI-Feedback */
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

function gameReducer(state: GameState, updater: Updater<GameState>): GameState {
  const change = typeof updater === 'function' ? updater(state) : updater;
  return { ...state, ...change };
}

/**
 * Führt einen kompletten Spiel-Tick aus: Tag/Nacht-Wechsel, Zinsen, Aktienkurse,
 * Löhne, Wetter, Korporations-Events und abgelaufene Kopfgeld-Jagden.
 * Reine Zustands-Transformation (ohne UI-Log-Ausgabe).
 */
export function advanceTurn(state: GameState): GameState {
  const nextTurn = (state.turn || 1) + 1;
  const nextTimeOfDay = state.timeOfDay === 'day' ? 'night' : 'day';
  // Simple Zinsen (kein Zinseszins): Zinsen werden aus den Credits bezahlt;
  // nur ein eventueller Fehlbetrag wird der Kreditschuld zugeschlagen.
  const interestGross = Math.floor(((state.loanAmount || 0) * (state.loanInterestRate || CREDIT_INTEREST_RATE)) * 100) / 100;
  const interestPaid = Math.min(state.credits || 0, interestGross);
  const interestUnpaid = Math.round((interestGross - interestPaid) * 100) / 100;
  const nextCredits = Math.max(0, (state.credits || 0) - interestPaid);
  const nextLoanAmount = interestUnpaid > 0 ? (state.loanAmount || 0) + interestUnpaid : (state.loanAmount || 0);
  const nextHeat = Math.max(0, (state.heat || 0) - 1);
  const nextStockPrices: Record<string, number> = {};
  for (const [id, price] of Object.entries(state.stockPrices || {})) {
    const change = (Math.random() * 6 - 3) / 100;
    nextStockPrices[id] = Math.round((price * (1 + change)) * 100) / 100;
  }

  let nextState: Partial<GameState> = {
    turn: nextTurn,
    timeOfDay: nextTimeOfDay,
    credits: nextCredits,
    loanAmount: nextLoanAmount,
    heat: nextHeat,
    stockPrices: nextStockPrices,
    logs: [
      interestGross > 0
        ? `[Turn ${nextTurn}] Zinsen ${interestGross.toLocaleString('de-DE')} CR fällig. Heat ${nextHeat}.`
        : `[Turn ${nextTurn}] Zeit vergangen. Heat ${nextHeat}.`,
      ...state.logs.slice(0, 14),
    ],
  };

  const event = triggerRandomEvent({
    ...state,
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

  const wages = payEmployeeWagesAction(state);
  if (wages.credits !== undefined) nextState.credits = wages.credits;
  if (wages.logs) nextState.logs = [...(wages.logs || []), ...(nextState.logs || [])].slice(0, 15);

  const weatherUpdate = tickWeather(state);
  if (weatherUpdate.weather !== undefined) nextState.weather = weatherUpdate.weather;
  if (weatherUpdate.weatherTurns !== undefined) nextState.weatherTurns = weatherUpdate.weatherTurns;
  if (weatherUpdate.heat !== undefined) nextState.heat = weatherUpdate.heat;
  if (weatherUpdate.logs) nextState.logs = [...(weatherUpdate.logs || []), ...(nextState.logs || [])].slice(0, 15);

  // Korporations-Event: erst ticken (falls aktiv), sonst neu spawnen
  if (state.corporationEvent) {
    const ticked = tickActiveCorporationEvent(state);
    nextState.corporationEvent = ticked.event;
    nextState.heat = Math.min(100, Math.max(0, (nextState.heat || 0) + ticked.heatDelta));
    if (ticked.repDelta && Object.keys(ticked.repDelta).length > 0) {
      const repUpdates: Record<string, number> = {};
      for (const [faction, delta] of Object.entries(ticked.repDelta)) {
        repUpdates[faction] = Math.min(
          100,
          Math.max(-100, (nextState.factionReputation?.[faction] || 50) + delta),
        );
      }
      nextState.factionReputation = { ...nextState.factionReputation, ...repUpdates };
    }
    if (ticked.logs.length > 0) {
      nextState.logs = [...ticked.logs, ...(nextState.logs || [])].slice(0, 15);
    }
  } else {
    const corpEventResult = tickCorporationEvent(state);
    if (corpEventResult.event) {
      nextState.corporationEvent = corpEventResult.event;
      nextState.heat = Math.min(100, Math.max(0, (nextState.heat || 0) + corpEventResult.heatDelta));
      const repUpdates: Record<string, number> = {};
      for (const [faction, delta] of Object.entries(corpEventResult.event.reputationDelta)) {
        repUpdates[faction] = Math.min(
          100,
          Math.max(-100, (nextState.factionReputation?.[faction] || 50) + delta),
        );
      }
      nextState.factionReputation = { ...nextState.factionReputation, ...repUpdates };
      nextState.logs = [
        ...(corpEventResult.logs || []),
        ...(nextState.logs || []),
      ].slice(0, 15);
    }
  }

  const hunt = nextState.activeReplicantHunt;
  if (hunt && (nextState.turn || 1) >= hunt.deadline) {
    const failed = completeReplicantHunt(state, false);
    if (failed) {
      nextState.activeReplicantHunt = failed.activeReplicantHunt;
      nextState.heat = failed.heat ?? nextState.heat;
      nextState.factionReputation = failed.factionReputation ?? nextState.factionReputation;
      nextState.logs = [...(failed.logs || []), ...(nextState.logs || [])].slice(0, 15);
    }
  }

  const missionsTick = tickMissionsAction(state);
  if (missionsTick.missions) nextState.missions = missionsTick.missions;
  if (missionsTick.logs) nextState.logs = [...(missionsTick.logs || []), ...(nextState.logs || [])].slice(0, 15);

  // Gerichtsprozess: Bio-Polizei-Anklage bei hohem Verdacht (GDD 3.27)
  const suspicion = state.suspicion || 0;
  const isCourtCaseActive = nextState.courtCaseActive ?? state.courtCaseActive ?? false;
  if (!isCourtCaseActive && suspicion >= 30) {
    const triggerChance = (suspicion - 20) / 100;
    if (Math.random() < triggerChance) {
      const severity = suspicion >= 70 ? 'high' : suspicion >= 50 ? 'medium' : 'low';
      const courtStart = startCourtCase({ ...state, ...nextState } as GameState, severity);
      if (courtStart) {
        for (const [key, val] of Object.entries(courtStart)) {
          if (key !== 'logs') (nextState as Record<string, unknown>)[key] = val;
        }
        nextState.logs = [...(courtStart.logs || []), ...(nextState.logs || [])].slice(0, 15);
      }
    }
  }

  // Versäumter Gerichtstermin: Urteil ohne Verteidigung (roll hoch = Verurteilung)
  if (
    (nextState.courtCaseActive ?? state.courtCaseActive) &&
    (nextState.courtCasePhase ?? state.courtCasePhase) === 'idle' &&
    (nextState.courtCaseVerdict ?? state.courtCaseVerdict) === 'none' &&
    nextTurn >= (nextState.courtCaseUntilTurn ?? state.courtCaseUntilTurn ?? 0)
  ) {
    const missedVerdict = deliverVerdict({ ...state, ...nextState } as GameState, 0.9);
    if (missedVerdict) {
      for (const [key, val] of Object.entries(missedVerdict)) {
        if (key !== 'logs') (nextState as Record<string, unknown>)[key] = val;
      }
      nextState.logs = [...(missedVerdict.logs || []), ...(nextState.logs || [])].slice(0, 15);
    }
  }

  const result = { ...state, ...nextState } as GameState;
  const crossedYear =
    Math.floor(((state.turn || 1) - 1) / 12) !== Math.floor(((result.turn || 1) - 1) / 12);
  if (crossedYear) {
    return processYearEnd(result);
  }
  return result;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, INITIAL_STATE);
  const { showToast } = useToast();
  const lastToastLogRef = useRef<string | null>(null);

  // UI-Feedback: Neue Log-Einträge (außer reinen Zeit-Ticks) als Toast anzeigen
  useEffect(() => {
    const newestLog = gameState.logs?.[0] ?? null;
    if (!newestLog || newestLog === lastToastLogRef.current) return;
    lastToastLogRef.current = newestLog;
    const isTimeTick =
      newestLog.startsWith('[Turn ') && newestLog.includes('Zeit vergangen');
    const isSkippedTime =
      newestLog.startsWith('Zeit gesprungen') || newestLog.startsWith('Warte:');
    if (!isTimeTick && !isSkippedTime) {
      showToast(newestLog, 'success');
    }
  }, [gameState.logs, showToast]);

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

  const transportGoods = useCallback(
    (
      shipId: string,
      targetColonyId: string,
      goodId: string,
      amount: number,
    ) => {
      dispatchAction((state) => transportGoodsAction(state, shipId, targetColonyId, goodId, amount));
      addLog(`Waren per Schiff transportiert (${amount}x ${goodId}).`);
    },
    [dispatchAction, addLog],
  );

  const transportGoodsBatch = useCallback(
    (
      shipId: string,
      targetColonyId: string,
      items: TransportItem[],
    ) => {
      dispatchAction((state) => transportGoodsBatchAction(state, shipId, targetColonyId, items));
      const summary = items.map((i) => `${i.amount}x ${i.goodId}`).join(', ');
      addLog(`Waren per Schiff transportiert (${summary}).`);
    },
    [dispatchAction, addLog],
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
    dispatchAction((prev) => advanceTurn(prev));
    const nextTimeOfDay = gameState.timeOfDay === 'day' ? 'night' : 'day';
    addLog(
      `Warte: Turn ${(gameState.turn || 1) + 1} (${nextTimeOfDay === 'day' ? 'Tag' : 'Nacht'}).`,
    );
  }, [dispatchAction, addLog, advanceTurn, gameState.turn, gameState.timeOfDay]);

  const waitMultipleTurns = useCallback(
    (turns: number) => {
      if (turns <= 0) return;
      dispatchAction((prev) => {
        let state = prev;
        for (let i = 0; i < turns; i++) {
          state = advanceTurn(state);
        }
        return state;
      });
      addLog(`Zeit gesprungen: ${turns} Turns vergangen.`);
    },
    [dispatchAction, addLog, advanceTurn],
  );

  const takeLoan = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      dispatchAction((prev) => ({
        credits: (prev.credits || 0) + amount,
        loanAmount: (prev.loanAmount || 0) + amount,
        loanDueTurn: (prev.turn || 1) + CREDIT_LOAN_DUE_TURNS, // Rückzahlung in CREDIT_LOAN_DUE_TURNS Turns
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

  const advertiseCb = useCallback(() => {
    dispatchAction((prev) => advertiseAction(prev));
    addLog('Werbekampagne gestartet.');
  }, [dispatchAction, addLog]);

  const marryCb = useCallback(
    (rivalId: string) => {
      dispatchAction((prev) => marryAction(prev, rivalId));
      addLog('Hochzeit durchgeführt.');
    },
    [dispatchAction, addLog],
  );

  const hireLawyerCb = useCallback(
    (lawyerType: 'cheap' | 'expensive' | 'prestige') => {
      dispatchAction((prev) => hireLawyer(prev, lawyerType));
      addLog(`Anwalt engagiert: ${lawyerType}.`);
    },
    [dispatchAction, addLog],
  );

  const pleadGuiltyCb = useCallback(() => {
    dispatchAction((prev) => pleadGuilty(prev));
    addLog('Geständnis abgelegt.');
  }, [dispatchAction, addLog]);

  const deliverVerdictCb = useCallback(() => {
    dispatchAction((prev) => deliverVerdict(prev));
    addLog('Urteil gefällt.');
  }, [dispatchAction, addLog]);

  const startCourtCaseCb = useCallback(
    (severity: 'low' | 'medium' | 'high') => {
      dispatchAction((prev) => startCourtCase(prev, severity));
      addLog(`Test: Gerichtliche Vorladung (${severity}) ausgelöst.`);
    },
    [dispatchAction, addLog],
  );

  const beginCourtNegotiationCb = useCallback(() => {
    dispatchAction((prev) => beginCourtNegotiation(prev));
    addLog('Verhandlung begonnen.');
  }, [dispatchAction, addLog]);

  const negotiateCourtCaseCb = useCallback(
    (choice: 'friendly' | 'aggressive' | 'bribe' | 'silent' | 'emotional') => {
      dispatchAction((prev) => negotiateCourtCase(prev, choice));
      addLog(`Verhandlungsentscheidung: ${choice}.`);
    },
    [dispatchAction, addLog],
  );

  const concludeCourtNegotiationCb = useCallback(() => {
    dispatchAction((prev) => concludeCourtNegotiation(prev));
    addLog('Urteil gefällt.');
  }, [dispatchAction, addLog]);

  const travelToOffworldCb = useCallback(
    (colonyId: string) => {
      dispatchAction((prev) => travelToOffworld(prev, colonyId));
      addLog(`Sprungtor-Reise zu ${colonyId} initiiert.`);
    },
    [dispatchAction, addLog],
  );

  const emigrateToOffworldCb = useCallback(
    (colonyId: string) => {
      dispatchAction((prev) => emigrateToOffworld(prev, colonyId));
      addLog(`Emigration nach ${colonyId} durchgeführt.`);
    },
    [dispatchAction, addLog],
  );

  const discoverOffworldColonyCb = useCallback(
    (colonyId: string) => {
      dispatchAction((prev) => discoverOffworldColony(prev, colonyId));
      addLog(`Erstkontakt mit Offworld-Colony ${colonyId}.`);
    },
    [dispatchAction, addLog],
  );

  const generateMissionsCb = useCallback(
    (count: number = 3) => {
      dispatchAction((prev) => generateMissions(prev, count));
      addLog('Neue Missionen ausgeschrieben.');
    },
    [dispatchAction, addLog],
  );

  const acceptMissionCb = useCallback(
    (missionId: string) => {
      dispatchAction((prev) => acceptMissionAction(prev, missionId));
      addLog('Mission angenommen.');
    },
    [dispatchAction, addLog],
  );

  const completeMissionCb = useCallback(
    (missionId: string) => {
      dispatchAction((prev) => completeMissionAction(prev, missionId));
      addLog('Mission abgeschlossen.');
    },
    [dispatchAction, addLog],
  );

  const failMissionCb = useCallback(
    (missionId: string) => {
      dispatchAction((prev) => failMissionAction(prev, missionId));
      addLog('Mission aufgegeben.');
    },
    [dispatchAction, addLog],
  );

  const applyEventPriceModifierCb = useCallback(
    (basePrice: number, goodId: string) => {
      return applyEventPriceModifier(basePrice, goodId, gameState.corporationEvent);
    },
    [applyEventPriceModifier, gameState.corporationEvent],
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
      dispatch({ ...INITIAL_STATE, ...saved });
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
          eventHistory: [...(prev.eventHistory || []), `Event "${event.title}": ${choice.log || choice.label}`],
        };

        // --- Transport-Überfall (Fugger 2 Logik) ---
        if (event.id === 'transport_raid') {
          const nextCargo = { ...prev.cargo };

          if (choiceIndex === 0) {
            // Kämpfen: 50% Erfolg
            if (Math.random() < 0.5) {
              update.eventHistory = [
                ...(prev.eventHistory || []),
                choice.logWin || 'Du hast die Räuber abgewehrt.',
              ];
            } else {
              const keys = Object.keys(prev.cargo || {}).filter((k) => (prev.cargo || {})[k]! > 0);
              if (keys.length > 0) {
                const good = keys[Math.floor(Math.random() * keys.length)];
                const lost = Math.ceil((prev.cargo[good] || 0) * (0.3 + Math.random() * 0.4));
                nextCargo[good] = Math.max(0, (prev.cargo[good] || 0) - lost);
                if (nextCargo[good] <= 0) delete nextCargo[good];
              }
              update.credits = (prev.credits || 0) + (choice.loseCredits || -500);
              update.eventHistory = [
                ...(prev.eventHistory || []),
                choice.logLose || 'Die Räuber haben deine Ladung geplündert.',
              ];
            }
          } else if (choiceIndex === 1) {
            // Fliehen: 70% Erfolg
            if (Math.random() < 0.7) {
              update.credits = (prev.credits || 0) + (choice.winCredits || -200);
              update.eventHistory = [
                ...(prev.eventHistory || []),
                choice.logWin || 'Du bist entkommen.',
              ];
            } else {
              const keys = Object.keys(prev.cargo || {}).filter((k) => (prev.cargo || {})[k]! > 0);
              if (keys.length > 0) {
                const good = keys[Math.floor(Math.random() * keys.length)];
                const lost = Math.ceil((prev.cargo[good] || 0) * (0.3 + Math.random() * 0.4));
                nextCargo[good] = Math.max(0, (prev.cargo[good] || 0) - lost);
                if (nextCargo[good] <= 0) delete nextCargo[good];
              }
              update.credits = (prev.credits || 0) + (choice.loseCredits || -500);
              update.eventHistory = [
                ...(prev.eventHistory || []),
                choice.logLose || 'Die Flucht ist fehlgeschlagen.',
              ];
            }
          } else if (choiceIndex === 2 && choice.creditDelta !== undefined) {
            // Schutzgeld zahlen
            update.credits = (prev.credits || 0) + choice.creditDelta;
          }

          const prevKeys = Object.keys(prev.cargo || {});
          const nextKeys = Object.keys(nextCargo);
          const cargoChanged =
            prevKeys.length !== nextKeys.length ||
            prevKeys.some((k) => nextCargo[k] !== (prev.cargo || {})[k]);
          if (cargoChanged) {
            update.cargo = nextCargo;
          }

          return { ...prev, ...update };
        }

        // --- Normale Event-Logik ---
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
              ...(prev.eventHistory || []),
              choice.logWin || 'Risiko erfolgreich.',
            ];
          } else {
            update.credits = (prev.credits || 0) + (choice.loseCredits || 0);
            update.eventHistory = [
              ...(prev.eventHistory || []),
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
    transportGoods,
    transportGoodsBatch,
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
    showToast,
    resetGame,
    saveGame,
    loadGame,
    wait,
    waitMultipleTurns,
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
    advertise: advertiseCb,
    marry: marryCb,
    rivals: gameState.rivals,
    advertisingActive: gameState.advertisingActive,
    advertisingUntilTurn: gameState.advertisingUntilTurn,
    advertisingColonyId: gameState.advertisingColonyId,
    marriedTo: gameState.marriedTo,
    weddingTurn: gameState.weddingTurn,
    courtCaseActive: gameState.courtCaseActive,
    courtCaseUntilTurn: gameState.courtCaseUntilTurn,
    courtCaseSeverity: gameState.courtCaseSeverity,
    courtCaseLawyer: gameState.courtCaseLawyer,
    courtCaseVerdict: gameState.courtCaseVerdict,
    courtCasePhase: gameState.courtCasePhase,
    courtCaseRound: gameState.courtCaseRound,
    courtCaseInfluence: gameState.courtCaseInfluence,
    courtCaseNegotiationLog: gameState.courtCaseNegotiationLog,
    hireLawyer: hireLawyerCb,
    pleadGuilty: pleadGuiltyCb,
    deliverVerdict: deliverVerdictCb,
    startCourtCase: startCourtCaseCb,
    beginCourtNegotiation: beginCourtNegotiationCb,
    negotiateCourtCase: negotiateCourtCaseCb,
    concludeCourtNegotiation: concludeCourtNegotiationCb,
    credits: gameState.credits,
    heat: gameState.heat,
    employees: gameState.employees,
    employeeSlots: gameState.employeeSlots,
    weather: gameState.weather,
    weatherTurns: gameState.weatherTurns,
    employeeReplicantStatus: gameState.employeeReplicantStatus,
    activeReplicantHunt: gameState.activeReplicantHunt,
    replicantBountiesCollected: gameState.replicantBountiesCollected,
    currentRealm: gameState.currentRealm,
    offworldColonies: gameState.offworldColonies,
    corporationEvent: gameState.corporationEvent,
    emigrated: gameState.emigrated,
    missions: gameState.missions,
    generateMissions: generateMissionsCb,
    acceptMission: acceptMissionCb,
    completeMission: completeMissionCb,
    failMission: failMissionCb,
    travelToOffworld: travelToOffworldCb,
    emigrateToOffworld: emigrateToOffworldCb,
    discoverOffworldColony: discoverOffworldColonyCb,
    applyEventPriceModifier: applyEventPriceModifierCb,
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