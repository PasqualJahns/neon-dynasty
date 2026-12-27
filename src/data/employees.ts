import type { Employee, EmployeeRole } from '../types/state';

/* ------------------------------------------------------------------ */
/*  Syndikat: Mitarbeiter-Vorlagen                                    */
/* ------------------------------------------------------------------ */

export const EMPLOYEE_TEMPLATES: Record<EmployeeRole, Omit<Employee, 'id' | 'name' | 'hiredAt'>> = {
  trader: {
    role: 'trader',
    hireCost: 15000,
    wagePerTurn: 200,
    discretion: 30,
    combat: 20,
    trade: 80,
    tech: 20,
  },
  spy: {
    role: 'spy',
    hireCost: 25000,
    wagePerTurn: 350,
    discretion: 80,
    combat: 30,
    trade: 30,
    tech: 40,
  },
  smuggler: {
    role: 'smuggler',
    hireCost: 20000,
    wagePerTurn: 300,
    discretion: 60,
    combat: 40,
    trade: 50,
    tech: 30,
  },
  bodyguard: {
    role: 'bodyguard',
    hireCost: 18000,
    wagePerTurn: 250,
    discretion: 20,
    combat: 85,
    trade: 20,
    tech: 10,
  },
  technician: {
    role: 'technician',
    hireCost: 22000,
    wagePerTurn: 280,
    discretion: 40,
    combat: 25,
    trade: 30,
    tech: 85,
  },
};

export const EMPLOYEE_NAMES: Record<EmployeeRole, string[]> = {
  trader: ['Marcus Solven', 'Elara Voss', 'Jax Renn', 'Kira Mend', 'Taro Shin'],
  spy: ['Silas Quill', 'Mira Nox', 'Dex Vale', 'Lyra Caine', 'Rook Jax'],
  smuggler: ['Boone Rack', 'Sasha Vane', 'Duke Moll', 'Fay Rook', 'Jett Kranz'],
  bodyguard: ['Grom Ulf', 'Brina Kros', 'Thorvax', 'Kira Blunt', 'Ulf Grim'],
  technician: ['Cog Nine', 'Wrench Lee', 'Spark Rey', 'Byte Zix', 'Volt Kay'],
};

export const getRandomEmployee = (role: EmployeeRole, hiredAt: number): Employee => {
  const template = EMPLOYEE_TEMPLATES[role];
  const names = EMPLOYEE_NAMES[role];
  const name = names[Math.floor(Math.random() * names.length)];
  return {
    id: `${role}_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    name,
    ...template,
    hiredAt,
  };
};

/* Gehalts-Bonus pro Mitarbeiter-Rolle für Handelspreise */
export const getTradeBonus = (employees: Employee[]): number => {
  const traders = employees.filter((e) => e.role === 'trader');
  if (traders.length === 0) return 0;
  const avgTrade = traders.reduce((sum, e) => sum + e.trade, 0) / traders.length;
  return Math.round((avgTrade - 50) * 0.002); // ±1% pro 50 Punkte über/unter 50
};

/* Discretion-Bonus reduziert Heat bei Schwarzmarkt-Aktionen */
export const getDiscretionBonus = (employees: Employee[]): number => {
  const totalDiscretion = employees.reduce((sum, e) => sum + e.discretion, 0);
  return Math.floor(totalDiscretion * 0.005); // -1 Heat pro 200 Discretion-Punkte
};

/* Combat-Bonus schützt bei Razzien */
export const getCombatBonus = (employees: Employee[]): number => {
  const bodyguards = employees.filter((e) => e.role === 'bodyguard');
  if (bodyguards.length === 0) return 0;
  const avgCombat = bodyguards.reduce((sum, e) => sum + e.combat, 0) / bodyguards.length;
  return Math.round(avgCombat * 0.01); // % Chance, Razzia zu verhindern
};

/* Tech-Bonus reduziert Fabrik-Unterhalt */
export const getTechBonus = (employees: Employee[]): number => {
  const techs = employees.filter((e) => e.role === 'technician');
  if (techs.length === 0) return 0;
  const avgTech = techs.reduce((sum, e) => sum + e.tech, 0) / techs.length;
  return Math.floor(avgTech * 0.002); // -1% Unterhalt pro 100 Tech-Punkte
};

/* Gesamtlöhne aller Mitarbeiter pro Turn */
export const getTotalWages = (employees: Employee[]): number => {
  return employees.reduce((sum, e) => sum + e.wagePerTurn, 0);
};