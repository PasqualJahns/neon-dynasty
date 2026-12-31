import type { GameState, Employee } from '../types/state';

/* ------------------------------------------------------------------ */
/*  Blade Runner: Voight-Kampff-Test                                  */
/* ------------------------------------------------------------------ */

/** Kosten pro Test (Credits) */
export const VOIGHT_KAMPFF_COST = 2500;

/** Erfolgswahrscheinlichkeit basierend auf Mitarbeiter-Diskretion */
export function testSuccessChance(employee: Employee): number {
  // Je höher Diskretion, desto schwieriger die Erkennung (replicant versteckt sich besser)
  // Aber der Test selbst ist zuverlässiger bei niedriger Diskretion des Testers? Nein:
  // Der Test deckt Replicants auf. Je höher die Diskretion des Mitarbeiters,
  // desto besser kann er den Test täuschen.
  return Math.max(20, 90 - employee.discretion * 0.6);
}

/** Führt einen Voight-Kampff-Test durch. Gibt Partial-State-Update zurück. */
export function voightKampffTestAction(
  state: GameState,
  employeeId: string,
): Partial<GameState> | null {
  const employee = state.employees.find((e) => e.id === employeeId);
  if (!employee) return null;
  if (state.credits < VOIGHT_KAMPFF_COST) return null;

  const existingStatus = state.employeeReplicantStatus?.[employeeId];
  if (existingStatus === 'human' || existingStatus === 'replicant') return null;

  const testCost = VOIGHT_KAMPFF_COST;
  const success = Math.random() * 100 < testSuccessChance(employee);

  const isReplicant = Math.random() < 0.15; // 15% der getesteten Mitarbeiter sind Replicants
  const detected = success && isReplicant;

  const status: 'human' | 'replicant' = isReplicant ? 'replicant' : 'human';

  const newStatus = { ...(state.employeeReplicantStatus || {}), [employeeId]: status };

  let creditsDelta = -testCost;
  let repDelta = 0;
  let log: string;

  if (detected) {
    creditsDelta += 10000; // Kopfgeld für enttarnten Replicant
    repDelta = 5;
    log = `🔴 Voight-Kampff: ${employee.name} ist ein REPLICANT! Kopfgeld +10.000 CR ausgezahlt.`;
  } else if (isReplicant) {
    log = `⚪ Voight-Kampff: ${employee.name} besteht den Test (menschlich).`;
  } else {
    log = `⚪ Voight-Kampff: ${employee.name} ist bestätigt menschlich.`;
  }

  return {
    credits: Math.max(0, (state.credits || 0) + creditsDelta),
    employeeReplicantStatus: newStatus,
    factionReputation: {
      ...(state.factionReputation || {}),
      tyrell: Math.min(100, (state.factionReputation?.tyrell || 50) + repDelta),
    },
    logs: [
      `[Turn ${state.turn}] ${log}`,
      ...state.logs.slice(0, 14),
    ],
  };
}

/** Gibt alle noch nicht getesteten Mitarbeiter zurück. */
export function getUntestedEmployees(
  employees: Employee[] | undefined | null,
  replicantStatus: Record<string, 'human' | 'replicant' | 'unknown'>,
): Employee[] {
  const list = employees || [];
  return list.filter((e) => !replicantStatus?.[e.id]);
}

/** Gibt alle entdeckten Replicants zurück. */
export function getDetectedReplicants(
  employees: Employee[] | undefined | null,
  replicantStatus: Record<string, 'human' | 'replicant' | 'unknown'>,
): Employee[] {
  const list = employees || [];
  return list.filter((e) => replicantStatus?.[e.id] === 'replicant');
}