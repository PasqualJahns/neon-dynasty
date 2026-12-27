import type { GameState, NoirEvent } from '../types/game';
import { NOIR_EVENTS } from '../data/events';

/**
 * Wahrscheinlichkeit (0–1), dass pro Turn ein zufälliges Event ausgelöst wird.
 * Steigt mit Heat und Underworld-Reputation an.
 */
const BASE_EVENT_CHANCE = 0.15;

/** Gibt ein zufälliges Noir-Event zurück, das ausgelöst werden soll, oder null. */
export function triggerRandomEvent(state: GameState): NoirEvent | null {
  const heat = state.heat || 0;
  const underworldRep = (state.factionReputation?.underworld || 50) - 50;
  // Heat und positive Underworld-Rep erhöhen die Event-Chance
  const chance = Math.min(0.6, BASE_EVENT_CHANCE + heat * 0.003 + Math.max(0, underworldRep) * 0.002);

  if (Math.random() > chance) return null;

  const available = NOIR_EVENTS.filter((e) => {
    // 'raid' nur bei hohem Heat wahrscheinlicher
    if (e.id === 'raid' && heat < 30) return false;
    return true;
  });

  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}

/** Prüft ob das Schwarzmarkt-Front geschlossen ist. */
export function isBlackMarketClosed(state: GameState): boolean {
  const closedUntil = state.blackMarketClosedUntil || 0;
  return closedUntil > (state.turn || 0);
}