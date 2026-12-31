// ============================================================
// Offworld-Aktionen (Phase 6)
// Reise zwischen Earth-Realm und Offworld-Realm, Emigration
// ============================================================

import type { GameState } from '../types/game';
import { getOffworldColony, isOffworldColony } from '../data/offworldColonies';

export interface OffworldTravelResult {
  success: boolean;
  creditsDelta: number;
  logs: string[];
  heatDelta: number;
  newRealm: 'earth' | 'offworld';
  newLocationId: string;
}

/**
 * Reist zwischen Earth-Realm und Offworld-Realm über das Sprungtor.
 * Kosten: jumpGateCost der Zielkolonie + Risiko-basierte Treibstoffkosten.
 */
export function travelToOffworld(state: GameState, targetColonyId: string): Partial<GameState> | null {
  const target = getOffworldColony(targetColonyId);
  if (!target) return null;

  if (state.currentRealm === 'offworld' && state.locationId !== 'nexus') {
    return null; // Nur von Nexus aus kann man zu Offworld reisen
  }
  if (state.currentRealm === 'earth' && state.locationId !== 'nexus') {
    return null; // Sprungtor befindet sich nur auf Nexus Prime
  }

  const jumpCost = target.jumpGateCost;
  if ((state.credits || 0) < jumpCost) return null;

  const newCredits = (state.credits || 0) - jumpCost;
  const newHeat = Math.min(100, (state.heat || 0) + 5);
  const newRealm: 'earth' | 'offworld' = state.currentRealm === 'earth' ? 'offworld' : 'earth';
  const newLocationId = newRealm === 'offworld' ? targetColonyId : 'nexus';

  const logMsg =
    newRealm === 'offworld'
      ? `[Turn ${state.turn}] Sprungtor zu ${target.name} passiert (${jumpCost.toLocaleString('de-DE')} CR).`
      : `[Turn ${state.turn}] Rückkehr ins Sonnensystem (${jumpCost.toLocaleString('de-DE')} CR).`;

  return {
    credits: newCredits,
    heat: newHeat,
    currentRealm: newRealm,
    locationId: newLocationId,
    logs: [`${logMsg} Heat +5.`],
  };
}

/**
 * Emigriert zu einer Offworld-Colony. Spielende-Alternative.
 * Benötigt: currentRealm === 'offworld', genug Credits, keine aktive Jagd.
 */
export function emigrateToOffworld(state: GameState, targetColonyId: string): Partial<GameState> | null {
  if (state.currentRealm !== 'offworld') return null;
  if (!isOffworldColony(targetColonyId)) return null;
  if (state.activeReplicantHunt) return null; // Kopfgeld jagt noch
  if ((state.credits || 0) < 100000) return null; // Emigrations-Kosten

  const target = getOffworldColony(targetColonyId);
  if (!target) return null;

  const newCredits = (state.credits || 0) - 100000;
  const newOffworldColonies = {
    ...state.offworldColonies,
    [targetColonyId]: { turnDiscovered: state.turn, level: 1 },
  };

  return {
    credits: newCredits,
    offworldColonies: newOffworldColonies,
    emigrated: true,
    logs: [
      `[Turn ${state.turn}] Emigration nach ${target.name} abgeschlossen (100.000 CR).`,
    ],
  };
}

/**
 * Entdeckt eine Offworld-Colony (erster Kontakt).
 */
export function discoverOffworldColony(state: GameState, colonyId: string): Partial<GameState> | null {
  if (state.currentRealm !== 'offworld') return null;
  if (!isOffworldColony(colonyId)) return null;
  if ((state.offworldColonies ?? {})[colonyId]) return null;

  return {
    offworldColonies: {
      ...state.offworldColonies,
      [colonyId]: { turnDiscovered: state.turn, level: 1 },
    },
    logs: [`[Turn ${state.turn}] Erstkontakt mit ${getOffworldColony(colonyId)?.name}.`],
  };
}