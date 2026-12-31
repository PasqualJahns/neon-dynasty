import type { GameState, Mission, MissionStatus } from '../types/state';

/* ------------------------------------------------------------------ */
/*  Missionssystem: reine Zustands-Transformationen                   */
/* ------------------------------------------------------------------ */

/** Setzt eine verfügbare Mission auf aktiv. Prüft Existenz und Status. */
export const acceptMissionAction = (
  state: GameState,
  missionId: string,
): Partial<GameState> | null => {
  const idx = state.missions.findIndex((m) => m.id === missionId);
  if (idx === -1) return null;
  if (state.missions[idx].status !== 'available') return null;

  const next: Mission = { ...state.missions[idx], status: 'active' };
  return {
    missions: state.missions.map((m, i) => (i === idx ? next : m)),
    logs: [
      `[Monat ${state.turn}] Mission angenommen: ${next.title}.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

/** Schließt eine aktive Mission ab und schreibt Belohnung gut. */
export const completeMissionAction = (
  state: GameState,
  missionId: string,
): Partial<GameState> | null => {
  const idx = state.missions.findIndex((m) => m.id === missionId);
  if (idx === -1) return null;
  if (state.missions[idx].status !== 'active') return null;

  const mission = state.missions[idx];
  const next: Mission = { ...mission, status: 'completed' };

  const update: Partial<GameState> = {
    missions: state.missions.map((m, i) => (i === idx ? next : m)),
    credits: (state.credits || 0) + mission.rewardCredits,
    logs: [
      `[Monat ${state.turn}] Mission abgeschlossen: ${mission.title} (+${mission.rewardCredits.toLocaleString('de-DE')} CR).`,
      ...state.logs.slice(0, 14),
    ],
  };

  if (mission.rewardReputation) {
    const rep = { ...state.factionReputation };
    for (const [faction, delta] of Object.entries(mission.rewardReputation)) {
      rep[faction] = Math.min(100, Math.max(-100, (rep[faction] || 50) + delta));
    }
    update.factionReputation = rep;
  }

  return update;
};

/** Lässt eine aktive Mission fehlschlagen und wendet Strafen an. */
export const failMissionAction = (
  state: GameState,
  missionId: string,
): Partial<GameState> | null => {
  const idx = state.missions.findIndex((m) => m.id === missionId);
  if (idx === -1) return null;
  if (state.missions[idx].status !== 'active') return null;

  const mission = state.missions[idx];
  const next: Mission = { ...mission, status: 'failed' };

  const update: Partial<GameState> = {
    missions: state.missions.map((m, i) => (i === idx ? next : m)),
    logs: [
      `[Monat ${state.turn}] Mission fehlgeschlagen: ${mission.title}.`,
      ...state.logs.slice(0, 14),
    ],
  };

  const penalty = mission.failurePenalty;
  if (penalty?.credits) {
    update.credits = Math.max(0, (state.credits || 0) - penalty.credits);
  }
  if (penalty?.reputation) {
    update.reputation = Math.max(0, (state.reputation || 0) - penalty.reputation);
  }
  if (penalty?.heat) {
    update.heat = Math.min(100, (state.heat || 0) + penalty.heat);
  }

  return update;
};

/** Tickt alle Missionen: überfällige aktive Missionen schlagen fehl. */
export const tickMissionsAction = (state: GameState): Partial<GameState> => {
  let changed = false;
  const nextMissions = (state.missions || []).map((m) => {
    if (m.status === 'active' && m.deadlineTurn !== null && state.turn > m.deadlineTurn) {
      changed = true;
      return { ...m, status: 'failed' as MissionStatus };
    }
    return m;
  });

  if (!changed) return {};

  return {
    missions: nextMissions,
    logs: [
      `[Monat ${state.turn}] Überfällige Missionen sind fehlgeschlagen.`,
      ...state.logs.slice(0, 14),
    ],
  };
};