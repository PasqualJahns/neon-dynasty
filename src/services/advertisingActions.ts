import type { GameState } from '../types/game';
import { COLONIES } from '../data/gameData';

/* ------------------------------------------------------------------ */
/*  Werbung (Fugger 2 Logik)                                          */
/* ------------------------------------------------------------------ */

/** Kosten pro Werbekampagne */
export const ADVERTISE_COST = 5000;
/** Dauer einer Kampagne in Turns */
export const ADVERTISE_DURATION = 5;
/** Reputations-Bonus bei erfolgreicher Werbung */
export const ADVERTISE_REP_BONUS = 10;
/** Verkaufspreis-Bonus während Werbung aktiv ist (0.05 = +5 %) */
export const ADVERTISE_PRICE_BONUS = 0.05;

/**
 * Schaltet eine Werbekampagne in der aktuellen Kolonie.
 * Kostet 5.000 CR, läuft 5 Turns, gibt +10 Reputation und bessere Preise.
 */
export function advertiseAction(state: GameState): Partial<GameState> | null {
  const colony = COLONIES.find((c) => c.id === state.locationId);
  if (!colony) return null;

  if ((state.credits || 0) < ADVERTISE_COST) return null;

  const nextTurn = (state.turn || 1) + ADVERTISE_DURATION;
  const factionRep = { ...(state.factionReputation || {}) };
  // Reputations-Bonus bei Bürgern und Underworld (Kunden und Straße)
  factionRep.citizens = Math.min(100, (factionRep.citizens || 50) + ADVERTISE_REP_BONUS);
  factionRep.underworld = Math.min(100, (factionRep.underworld || 30) + Math.floor(ADVERTISE_REP_BONUS / 2));

  return {
    credits: (state.credits || 0) - ADVERTISE_COST,
    advertisingActive: true,
    advertisingUntilTurn: nextTurn,
    advertisingColonyId: state.locationId,
    factionReputation: factionRep,
    logs: [
      `[Turn ${state.turn}] Werbekampagne in ${colony.name} geschaltet (-${ADVERTISE_COST.toLocaleString('de-DE')} CR).`,
      ...(state.logs || []).slice(0, 14),
    ],
  };
}

/* ------------------------------------------------------------------ */
/*  Hochzeit / Allianz (Fugger 2 Logik)                               */
/* ------------------------------------------------------------------ */

/** Mitgift-Kosten für eine Hochzeit */
export const WEDDING_DOWRY = 20000;
/** Alters-Reduktion durch Nachfolge */
export const WEDDING_AGE_REDUCTION = 5;
/** Reputations-Bonus durch Bündnis */
export const WEDDING_REP_BONUS = 20;
/** Verlust des Rivalen durch Allianz */
export const WEDDING_RIVAL_LOSS = 5000;

/**
 * Heiratet eine Rivalen-Familie an derselben Kolonie.
 * Kostet 20.000 CR Mitgift, senkt das Alter um 5 Jahre, gibt +20 Reputation,
 * schwächt den Rivalen um 5.000 CR. Nur einmal pro Spiel möglich.
 */
export function marryAction(state: GameState, rivalId: string): Partial<GameState> | null {
  if (state.marriedTo) return null; // Schon verheiratet
  if ((state.credits || 0) < WEDDING_DOWRY) return null;

  const rivalIndex = (state.rivals || []).findIndex((r) => r.id === rivalId);
  if (rivalIndex < 0) return null;

  const rival = state.rivals![rivalIndex];
  const colony = COLONIES.find((c) => c.id === state.locationId);
  if (!colony || rival.location !== colony.id) return null; // Rival muss anwesend sein

  const nextRivals = [...(state.rivals || [])];
  nextRivals[rivalIndex] = {
    ...rival,
    credits: Math.max(0, (rival.credits || 0) - WEDDING_RIVAL_LOSS),
  };

  const factionRep = { ...(state.factionReputation || {}) };
  factionRep.citizens = Math.min(100, (factionRep.citizens || 50) + WEDDING_REP_BONUS);
  factionRep.underworld = Math.min(100, (factionRep.underworld || 30) + Math.floor(WEDDING_REP_BONUS / 2));

  return {
    credits: (state.credits || 0) - WEDDING_DOWRY,
    age: Math.max(18, (state.age || 32) - WEDDING_AGE_REDUCTION),
    marriedTo: rivalId,
    weddingTurn: state.turn,
    rivals: nextRivals,
    factionReputation: factionRep,
    logs: [
      `[Turn ${state.turn}] Hochzeit mit ${rival.name} (-${WEDDING_DOWRY.toLocaleString('de-DE')} CR Mitgift). Bündnis geschlossen!`,
      ...(state.logs || []).slice(0, 14),
    ],
  };
}