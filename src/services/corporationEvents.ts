// ============================================================
// Korporations-Event-Aktionen (Phase 6)
// Globale Events zwischen Tyrell, Wallace und Underworld
// ============================================================

import type { GameState } from '../types/game';
import {
  spawnRandomCorporationEvent,
  CorporationEvent,
  ActiveCorporationEvent,
} from '../data/corporationEvents';

export interface CorporationEventResult {
  event: ActiveCorporationEvent | null;
  heatDelta: number;
  logs: string[];
}

/**
 * Wandelt ein CorporationEvent in ein ActiveCorporationEvent (mit turnsLeft) um.
 */
function toActiveEvent(event: CorporationEvent): ActiveCorporationEvent {
  return {
    ...event,
    turnsLeft: event.turns,
  };
}

/**
 * Prüft bei jedem Warte-Turn ob ein neues Korporations-Event ausgelöst werden soll.
 * Läuft nur, wenn aktuell kein Event aktiv ist.
 */
export function tickCorporationEvent(state: GameState): CorporationEventResult {
  if (state.corporationEvent) {
    return { event: state.corporationEvent, heatDelta: 0, logs: [] };
  }

  const event = spawnRandomCorporationEvent(state.factionReputation);
  if (!event) {
    return { event: null, heatDelta: 0, logs: [] };
  }

  const activeEvent = toActiveEvent(event);
  const heatDelta = event.heatPerTurn;

  return {
    event: activeEvent,
    heatDelta,
    logs: [
      `⚡ Korporations-Event: ${event.title} (${event.turns} Turns).`,
    ],
  };
}

/**
 * Tickt ein aktives Korporations-Event um einen Turn herunter.
 * Gibt null zurück wenn das Event abgelaufen ist.
 */
export function tickActiveCorporationEvent(state: GameState): {
  event: ActiveCorporationEvent | null;
  heatDelta: number;
  repDelta: Record<string, number>;
  logs: string[];
} {
  const event = state.corporationEvent;
  if (!event) {
    return { event: null, heatDelta: 0, repDelta: {}, logs: [] };
  }

  const turnsLeft = event.turnsLeft - 1;
  if (turnsLeft <= 0) {
    return {
      event: null,
      heatDelta: 0,
      repDelta: {},
      logs: [`Korporations-Event beendet: ${event.title}.`],
    };
  }

  const repDelta: Record<string, number> = {};
  for (const [faction, delta] of Object.entries(event.reputationDelta)) {
    repDelta[faction] = delta;
  }

  return {
    event: { ...event, turnsLeft: turnsLeft },
    heatDelta: event.heatPerTurn,
    repDelta,
    logs: [],
  };
}

/**
 * Wendet Preis-Modifikatoren eines aktiven Events auf Warenpreise an.
 * Gibt den modifizierten Preis für eine Ware zurück.
 */
export function applyEventPriceModifier(
  basePrice: number,
  goodId: string,
  event: ActiveCorporationEvent | null,
): number {
  if (!event) return basePrice;
  const modifier = event.priceModifier?.[goodId];
  if (!modifier) return basePrice;
  return Math.round(basePrice * modifier * 100) / 100;
}