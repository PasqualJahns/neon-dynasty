import type { GameState } from '../types/state';
import { COLONIES } from '../data/gameData';

/* ------------------------------------------------------------------ */
/*  Blade Runner: Replicant-Jagd (Kopfgeld-Missionen)                 */
/* ------------------------------------------------------------------ */

/** Namen für Replicant-Ziele */
const REPLICANT_NAMES = [
  'Roy Batty', 'Pris Stratton', 'Leon Kowalski', 'Zhora Salome',
  'Hodge', 'Mary', 'Louie', 'Kowalski', 'Skinner', 'Deckard-X',
];

/** Erstellt eine neue Kopfgeld-Mission für eine zufällige Kolonie */
export function createReplicantHunt(state: GameState): Partial<GameState> | null {
  const availableColonies = COLONIES.filter(
    (c) => c.id !== state.locationId && !(state.branchOffices?.[c.id]?.level),
  );
  if (availableColonies.length === 0) return null;

  const targetColony = availableColonies[Math.floor(Math.random() * availableColonies.length)];
  const targetName = REPLICANT_NAMES[Math.floor(Math.random() * REPLICANT_NAMES.length)];
  const reward = Math.floor(5000 + Math.random() * 10000);
  const deadline = state.turn + 6; // 6 Turns Zeit

  return {
    activeReplicantHunt: {
      targetId: `replicant_${Date.now()}`,
      targetName,
      reward,
      deadline,
      colonyId: targetColony.id,
    },
    logs: [
      `[Turn ${state.turn}] Kopfgeld ausgesetzt: ${targetName} auf ${targetColony.name}. Belohnung: ${reward.toLocaleString('de-DE')} CR. Fällig bis Turn ${deadline}.`,
      ...state.logs.slice(0, 14),
    ],
  };
}

/** Schließt eine aktive Replicant-Jagd ab (Erfolg oder Misserfolg) */
export function completeReplicantHunt(
  state: GameState,
  success: boolean,
): Partial<GameState> | null {
  const hunt = state.activeReplicantHunt;
  if (!hunt) return null;

  if (success) {
    return {
      credits: (state.credits || 0) + hunt.reward,
      replicantBountiesCollected: (state.replicantBountiesCollected || 0) + hunt.reward,
      activeReplicantHunt: null,
      factionReputation: {
        ...(state.factionReputation || {}),
        tyrell: Math.min(100, (state.factionReputation?.tyrell || 50) + 10),
        police: Math.min(100, (state.factionReputation?.police || 50) + 5),
      },
      logs: [
        `🏆 Kopfgeld erfolgreich: ${hunt.targetName} eliminiert. +${hunt.reward.toLocaleString('de-DE')} CR.`,
        ...state.logs.slice(0, 14),
      ],
    };
  } else {
    return {
      activeReplicantHunt: null,
      heat: Math.min(100, (state.heat || 0) + 10),
      factionReputation: {
        ...(state.factionReputation || {}),
        tyrell: Math.max(0, (state.factionReputation?.tyrell || 50) - 5),
      },
      logs: [
        `❌ Kopfgeld fehlgeschlagen: ${hunt.targetName} ist entkommen. Heat +10.`,
        ...state.logs.slice(0, 14),
      ],
    };
  }
}

/** Prüft ob eine aktive Jagd abgelaufen ist (Turn überschritten) */
export function isHuntExpired(state: GameState): boolean {
  const hunt = state.activeReplicantHunt;
  return hunt ? state.turn >= hunt.deadline : false;
}

/** Gibt die verbleibenden Turns der aktuellen Jagd zurück */
export function getHuntTurnsLeft(state: GameState): number {
  const hunt = state.activeReplicantHunt;
  return hunt ? Math.max(0, hunt.deadline - state.turn) : 0;
}