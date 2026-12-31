// Re-Exporte aus aufgeteilten Modulen (Abwärtskompatibilität)
import type { GameState, Factory, Depot, DepotLevels } from './state';
import type { Colony } from './colony';
import type { Good, ProductionGood, TradeGood } from './goods';
import type { Cargo, ProductionSettings, Production, ProductionPrices, YearEndReport, Tutorial, TutorialStep } from './state';
import type { Ship, GroundVehicle, AtmosphericVehicle, Habitation, Rival, Office } from './fleet';

export type { GameState, Colony, Factory, Depot, DepotLevels, Rival };
export type { Good, ProductionGood, TradeGood };
export type { Cargo, ProductionSettings, Production, ProductionPrices, YearEndReport, Tutorial, TutorialStep };
export type { Ship, GroundVehicle, AtmosphericVehicle, Habitation, Office };

import React from 'react';

/* ------------------------------------------------------------------ */
/*  Noir-Events                                                       */
/* ------------------------------------------------------------------ */
export interface NoirEvent {
  id: string;
  title: string;
  text: string;
  choices: NoirEventChoice[];
}
export interface NoirEventChoice {
  label: string;
  creditDelta?: number;
  repDelta?: number;
  risk?: boolean;
  winCredits?: number;
  loseCredits?: number;
  logWin?: string;
  logLose?: string;
  log?: string;
  /* Transport-Überfall: optionale Felder für Warenverlust */
  raidGoodId?: string;
  raidAmount?: number;
  raidCredits?: number;
}


/* ------------------------------------------------------------------ */
/*  Produktionsmenü-Untermenüs                                        */
/* ------------------------------------------------------------------ */
export type ProductionSubmenu =
  | 'overview'
  | 'habitation'
  | 'depot'
  | 'office'
  | 'ground'
  | 'fleet'
  | 'atmospheric'
  | 'travel';


/* ------------------------------------------------------------------ */
/*  UI-Komponente Props                                               */
/* ------------------------------------------------------------------ */
export interface ProductionMenuProps {
  gameState: GameState;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  handleSellToColony?: (goodId: string, amount: number, targetColonyId: string) => void;
  COLONIES?: Colony[];
  setActiveBuilding?: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedColonyId?: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface ProductionMenuShellProps {
  gameState: GameState;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  handleSellToColony?: (goodId: string, amount: number, targetColonyId: string) => void;
  COLONIES?: Colony[];
  setActiveBuilding?: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedColonyId?: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface DockMenuProps {
  currentColony: Colony;
  activeColonyId: string | undefined;
  handleTravel: (colonyId: string) => void;
  COLONIES: Colony[];
  rivals: Rival[];
  cargo: Record<string, number>;
  cargoCap: number;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface ExchangeMenuProps {
  currentColony: Colony;
  activeColonyId: string | undefined;
  cargo: Record<string, number>;
  market: Record<string, Record<string, number>>;
  handleBuy: (good: any, amount: number) => void;
  handleSell: (good: any, amount: number) => void;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
  getPrice: (colony: Colony, good: any) => number;
}
export interface DepotMenuProps {
  currentColony: Colony;
  activeColonyId: string | undefined;
  cargo: Record<string, number>;
  cargoCap: number;
  depots: Record<string, Depot>;
  depotLevels: DepotLevels;
  handleStoreGood: (goodId: string, amount: number) => void;
  handleTakeGood: (goodId: string, amount: number) => void;
  upgradeDepot: () => void;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface ColonyInfoMenuProps {
  colony: Colony;
  market: Record<string, number>;
  depots: Depot;
  depotLevel: number;
  rivals: Rival[];
  onBuy?: (good?: any, amount?: number) => void;
  onClose: () => void;
}
export interface TownHallMenuProps {
  currentColony: Colony;
  factories: Factory;
  buildFactory: (goodId: string) => void;
  credits: number;
  sound: any;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  addLog: (message: string) => void;
  turn: number;
}
export interface BankMenuProps {
  currentColony: Colony;
  debt: number;
  credits: number;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  addLog: (message: string) => void;
  turn: number;
  logs: string[];
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface DynastyMenuProps {
  currentColony: Colony;
  age: number;
  clones: number;
  suspicion: number;
  rivals: Rival[];
  credits: number;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  addLog: (message: string) => void;
  turn: number;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface PoliticsMenuProps {
  currentColony: Colony;
  officeIdx: number;
  credits: number;
  updateState: (updater: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  addLog: (message: string) => void;
  turn: number;
  setActiveBuilding: React.Dispatch<React.SetStateAction<string | null>>;
}
export interface BuildingButton {
  id: string;
  name: string;
  position: string;
  x: number;
  y: number;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}

/* ------------------------------------------------------------------ */
/*  Hilfstypen                                                        */
/* ------------------------------------------------------------------ */
export type Updater<T> = Partial<T> | ((prev: T) => Partial<T>);
