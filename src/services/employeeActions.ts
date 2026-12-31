import type { GameState, EmployeeRole } from '../types/state';
import { COLONIES } from '../data/gameData';
import { EMPLOYEE_TEMPLATES, getRandomEmployee } from '../data/employees';

/* ------------------------------------------------------------------ */
/*  Syndikat: Mitarbeiter einstellen / entlassen                      */
/* ------------------------------------------------------------------ */

/** Mitarbeiter einstellen. Prüft Slots, Kosten und doppelte Rollen. */
export const hireEmployeeAction = (
  state: GameState,
  role: EmployeeRole,
): Partial<GameState> | null => {
  if (state.employees.length >= (state.employeeSlots || 2)) return null;
  if (state.credits < EMPLOYEE_TEMPLATES[role as keyof typeof EMPLOYEE_TEMPLATES].hireCost) return null;

  const employee = getRandomEmployee(role, state.turn);

  return {
    credits: state.credits - employee.hireCost,
    employees: [...state.employees, employee],
    logs: [
      `[Monat ${state.turn}] ${employee.name} (${role}) eingestellt für ${employee.hireCost.toLocaleString('de-DE')} CR.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

/** Mitarbeiter entlassen. Lohn endet sofort. */
export const fireEmployeeAction = (
  state: GameState,
  employeeId: string,
): Partial<GameState> | null => {
  const idx = state.employees.findIndex((e) => e.id === employeeId);
  if (idx === -1) return null;

  const removed = state.employees[idx];
  return {
    employees: state.employees.filter((e) => e.id !== employeeId),
    logs: [
      `[Monat ${state.turn}] ${removed.name} (${removed.role}) entlassen.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

/** Mitarbeitergehälter pro Turn abziehen (wird in wait() aufgerufen). */
export const payEmployeeWagesAction = (state: GameState): Partial<GameState> => {
  const totalWages = (state.employees || []).reduce((sum, e) => sum + e.wagePerTurn, 0);
  if (totalWages <= 0) return {};

  const nextCredits = Math.max(0, (state.credits || 0) - totalWages);
  const logs: string[] = [];
  if (totalWages > 0) {
    logs.push(
      `[Monat ${state.turn}] Löhne an ${(state.employees || []).length} Mitarbeiter: -${totalWages.toLocaleString('de-DE')} CR.`,
    );
  }

  return {
    credits: nextCredits,
    logs: [...logs, ...state.logs.slice(0, 14)],
  };
};

/* ------------------------------------------------------------------ */
/*  Syndikat: Niederlassungen                                         */
/* ------------------------------------------------------------------ */

/** Niederlassung in einer Kolonie eröffnen. Kosten basierend auf Kolonie. */
export const openBranchOfficeAction = (
  state: GameState,
  colonyId: string,
): Partial<GameState> | null => {
  const colony = COLONIES.find((c) => c.id === colonyId);
  if (!colony) return null;
  if (state.branchOffices?.[colonyId]) return null;
  if (state.credits < colony.buyCost) return null;

  return {
    credits: state.credits - colony.buyCost,
    branchOffices: {
      ...state.branchOffices,
      [colonyId]: { turnOpened: state.turn, level: 1 },
    },
    ownedColonies: [...state.ownedColonies, colonyId],
    logs: [
      `[Monat ${state.turn}] Niederlassung in ${colony.name} eröffnet (${colony.buyCost.toLocaleString('de-DE')} CR).`,
      ...state.logs.slice(0, 14),
    ],
  };
};

/** Niederstufen einer bestehenden Niederlassung. */
export const upgradeBranchOfficeAction = (
  state: GameState,
  colonyId: string,
): Partial<GameState> | null => {
  const branch = state.branchOffices?.[colonyId];
  if (!branch) return null;
  if (branch.level >= 3) return null;

  const colony = COLONIES.find((c) => c.id === colonyId);
  if (!colony) return null;
  const cost = 20000 * branch.level;
  if (state.credits < cost) return null;

  return {
    credits: state.credits - cost,
    branchOffices: {
      ...state.branchOffices,
      [colonyId]: { ...branch, level: branch.level + 1 },
    },
    logs: [
      `[Monat ${state.turn}] Niederlassung in ${colony.name} auf Stufe ${branch.level + 1} erweitert (-${cost.toLocaleString('de-DE')} CR).`,
      ...state.logs.slice(0, 14),
    ],
  };
};