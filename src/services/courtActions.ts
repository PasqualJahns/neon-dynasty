/* ------------------------------------------------------------------ */
/*  Gerichtsverhandlung (Fugger 2 Logik)                              */
/* ------------------------------------------------------------------ */

/** Kosten für einen billigen Anwalt */
export const LAWYER_CHEAP_COST = 3000;
/** Kosten für einen teuren Anwalt */
export const LAWYER_EXPENSIVE_COST = 10000;
/** Kosten für einen Spitzen-Anwalt */
export const LAWYER_PRESTIGE_COST = 25000;

/** Erfolgs-Bonus pro Anwalt-Typ (zu Basis-Erfolgswahrscheinlichkeit addiert) */
const LAWYER_BONUS: Record<string, number> = {
  none: 0,
  cheap: 0.15,
  expensive: 0.35,
  prestige: 0.55,
};

/** Basis-Erfolgswahrscheinlichkeit pro Schwere (ohne Anwalt) */
const BASE_SUCCESS_BY_SEVERITY: Record<string, number> = {
  low: 0.6,
  medium: 0.35,
  high: 0.15,
};

/**
 * Startet einen Gerichtsprozess gegen den Spieler.
 * Wird z. B. durch Schwarzmärkte, Razzien oder Missionen ausgelöst.
 */
export function startCourtCase(
  state: { turn: number; credits: number; heat: number; reputation: number; factionReputation: Record<string, number> },
  severity: 'low' | 'medium' | 'high',
): Partial<{
  courtCaseActive: boolean;
  courtCaseUntilTurn: number;
  courtCaseSeverity: 'low' | 'medium' | 'high';
  courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  courtCasePhase: 'idle' | 'negotiation' | 'verdict';
  heat: number;
  logs: string[];
}> | null {
  const heatDelta = severity === 'high' ? 15 : severity === 'medium' ? 8 : 3;
  const untilTurn = (state.turn || 1) + 2;

  return {
    courtCaseActive: true,
    courtCaseUntilTurn: untilTurn,
    courtCasePhase: 'idle',
    courtCaseSeverity: severity,
    courtCaseLawyer: 'none',
    courtCaseVerdict: 'none',
    heat: Math.min(100, (state.heat || 0) + heatDelta),
    logs: [
      `[Turn ${state.turn}] Gerichtliche Vorladung erhalten (${severity}). Termin in 2 Turns.`,
    ],
  };
}

/**
 * Engagiert einen Anwalt für den laufenden Prozess.
 * Anwalt-Typen: 'cheap', 'expensive', 'prestige'.
 */
export function hireLawyer(
  state: { credits: number; courtCaseActive: boolean; courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige' },
  lawyerType: 'cheap' | 'expensive' | 'prestige',
): Partial<{
  credits: number;
  courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  logs: string[];
}> | null {
  if (!state.courtCaseActive) return null;
  if (state.courtCaseLawyer !== 'none') return null;

  const cost = lawyerType === 'cheap' ? LAWYER_CHEAP_COST : lawyerType === 'expensive' ? LAWYER_EXPENSIVE_COST : LAWYER_PRESTIGE_COST;
  if ((state.credits || 0) < cost) return null;

  const typeLabels: Record<string, string> = {
    cheap: 'Billiger Anwalt',
    expensive: 'Teurer Anwalt',
    prestige: 'Spitzen-Anwalt',
  };

  return {
    credits: (state.credits || 0) - cost,
    courtCaseLawyer: lawyerType,
    logs: [`${typeLabels[lawyerType]} engagiert (-${cost.toLocaleString('de-DE')} CR).`],
  };
}

/**
 * Fällt das Urteil basierend auf Anwalt, Schwere, Heat und Reputation.
 * Gibt den neuen State-Teil zurück und setzt courtCaseActive auf false.
 */
export function deliverVerdict(
  state: {
    turn: number;
    credits: number;
    age: number;
    reputation: number;
    heat: number;
    courtCaseActive: boolean;
    courtCaseUntilTurn: number;
    courtCaseSeverity: 'low' | 'medium' | 'high';
    courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
    courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
    factionReputation: Record<string, number>;
  },
  roll: number = Math.random(),
): Partial<{
  credits: number;
  age: number;
  reputation: number;
  heat: number;
  courtCaseActive: boolean;
  courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  logs: string[];
}> | null {
  if (!state.courtCaseActive) return null;
  if (state.courtCaseVerdict !== 'none') return null;

  const severity = state.courtCaseSeverity;
  const lawyer = state.courtCaseLawyer;
  const lawyerBonus = LAWYER_BONUS[lawyer];
  const baseSuccess = BASE_SUCCESS_BY_SEVERITY[severity];

  const heatPenalty = (state.heat || 0) / 1000;
  const repBonus = ((state.reputation || 50) - 50) / 1000;
  const policeRep = state.factionReputation?.police ?? 50;
  const policeBonus = (policeRep - 50) / 2000;

  const successChance = Math.min(0.95, Math.max(0.05, baseSuccess + lawyerBonus - heatPenalty + repBonus + policeBonus));
  const success = roll < successChance;

  const fineBySeverity: Record<string, number> = { low: 2500, medium: 7500, high: 15000 };
  const jailBySeverity: Record<string, number> = { low: 1, medium: 3, high: 6 };

  const update: Partial<{
    credits: number;
    age: number;
    reputation: number;
    heat: number;
    courtCaseActive: boolean;
    courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
    courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
    logs: string[];
  }> = {
    courtCaseActive: false,
    courtCaseLawyer: 'none',
    logs: [],
  };

  if (success) {
    update.courtCaseVerdict = 'acquitted';
    update.reputation = Math.min(100, (state.reputation || 0) + 5);
    update.logs = [
      `Urteil: Freispruch. Die Anklage wurde fallengelassen. Ruf +5.`,
    ];
    return update;
  }

  const jailChance = severity === 'high' ? 0.5 : severity === 'medium' ? 0.25 : 0.1;
  const goToJail = roll < successChance + jailChance * 0.5 && severity !== 'low';

  if (goToJail) {
    const jailTurns = jailBySeverity[severity];
    update.courtCaseVerdict = 'jailed';
    update.age = (state.age || 32) + jailTurns * 0.25;
    update.reputation = Math.max(-100, (state.reputation || 0) - 15);
    update.heat = Math.min(100, (state.heat || 0) + 10);
    update.logs = [
      `Urteil: ${jailTurns === 1 ? '1 Turn' : jailTurns + ' Turns'} Haft. Alter +${(jailTurns * 0.25).toFixed(2)} Jahre. Ruf -15. Heat +10.`,
    ];
    return update;
  }

  const fine = fineBySeverity[severity];
  const payable = Math.min((state.credits || 0), fine);
  update.courtCaseVerdict = 'fined';
  update.credits = (state.credits || 0) - payable;
  update.reputation = Math.max(-100, (state.reputation || 0) - 5);
  update.logs = [
    `Urteil: Geldstrafe ${payable.toLocaleString('de-DE')} CR. Ruf -5.`,
  ];
  return update;
}

/**
 * Startet die interaktive Verhandlungsphase vor Gericht.
 * Der Spieler durchläuft bis zu 3 Runden mit Entscheidungen, die das Urteil beeinflussen.
 */
export function beginCourtNegotiation(
  state: { courtCaseActive: boolean; courtCasePhase: 'idle' | 'negotiation' | 'verdict'; courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed' },
): Partial<{
  courtCasePhase: 'idle' | 'negotiation' | 'verdict';
  courtCaseRound: number;
  courtCaseInfluence: number;
  courtCaseNegotiationLog: string[];
  logs: string[];
}> | null {
  if (!state.courtCaseActive) return null;
  if (state.courtCasePhase !== 'idle') return null;
  if (state.courtCaseVerdict !== 'none') return null;

  return {
    courtCasePhase: 'negotiation',
    courtCaseRound: 0,
    courtCaseInfluence: 0,
    courtCaseNegotiationLog: [],
    logs: [
      'Verhandlung begonnen. Wähle in jeder Runde dein Verhalten.',
    ],
  };
}
/**
 * Verhandlungsentscheidung treffen. Beeinflusst den Ausgang des Urteils.
 * choice: 'friendly' | 'aggressive' | 'bribe' | 'silent' | 'emotional'
 */
export function negotiateCourtCase(
  state: {
    courtCasePhase: 'idle' | 'negotiation' | 'verdict';
    courtCaseRound: number;
    courtCaseInfluence: number;
    courtCaseNegotiationLog: string[];
    courtCaseSeverity: 'low' | 'medium' | 'high';
    courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
    heat: number;
    reputation: number;
    credits: number;
  },
  choice: 'friendly' | 'aggressive' | 'bribe' | 'silent' | 'emotional',
): Partial<{
  courtCaseRound: number;
  courtCaseInfluence: number;
  courtCaseNegotiationLog: string[];
  heat: number;
  credits: number;
  reputation: number;
  logs: string[];
}> | null {
  if (state.courtCasePhase !== 'negotiation') return null;
  if (state.courtCaseRound >= 3) return null;

  const round = state.courtCaseRound + 1;
  let influenceDelta = 0;
  let heatDelta = 0;
  let creditsDelta = 0;
  let reputationDelta = 0;
  let logText = '';

  switch (choice) {
    case 'friendly':
      influenceDelta = 10;
      heatDelta = -2;
      logText = 'Du trittst höflich und respektvoll auf.';
      break;
    case 'aggressive':
      influenceDelta = -15;
      heatDelta = 5;
      logText = 'Du wirst laut und aggressiv.';
      break;
    case 'bribe':
      creditsDelta = -5000;
      influenceDelta = 5;
      heatDelta = 8;
      logText = 'Du versuchst, den Richter zu bestechen.';
      break;
    case 'silent':
      influenceDelta = -5;
      heatDelta = 0;
      logText = 'Du schweiglich bleibst.';
      break;
    case 'emotional':
      influenceDelta = state.courtCaseSeverity === 'low' ? 8 : -5;
      heatDelta = -3;
      logText = state.courtCaseSeverity === 'low'
        ? 'Du zeigst Reue und Emotion.'
        : 'Deine emotionale Darstellung wirkt unangebracht.';
      break;
  }

  const newInfluence = Math.min(100, Math.max(-100, (state.courtCaseInfluence || 0) + influenceDelta));
  const newLog = [
    ...(state.courtCaseNegotiationLog || []),
    `Runde ${round}: ${logText}`,
  ];

  return {
    courtCaseRound: round,
    courtCaseInfluence: newInfluence,
    courtCaseNegotiationLog: newLog,
    heat: Math.min(100, Math.max(0, (state.heat || 0) + heatDelta)),
    credits: (state.credits || 0) + creditsDelta,
    reputation: Math.min(100, Math.max(-100, (state.reputation || 0) + reputationDelta)),
    logs: [`[Verhandlung Runde ${round}] ${logText}`],
  };
}

/**
 * Fällt das endgültige Urteil basierend auf angesammeltem Einfluss, Anwalt, Schwere und Heat.
 * Beendet die Verhandlungsphase.
 */
export function concludeCourtNegotiation(
  state: {
    turn: number;
    credits: number;
    age: number;
    reputation: number;
    heat: number;
    courtCaseActive: boolean;
    courtCasePhase: 'idle' | 'negotiation' | 'verdict';
    courtCaseRound: number;
    courtCaseInfluence: number;
    courtCaseSeverity: 'low' | 'medium' | 'high';
    courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
    courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
    factionReputation: Record<string, number>;
  },
  roll: number = Math.random(),
): Partial<{
  credits: number;
  age: number;
  reputation: number;
  heat: number;
  courtCaseActive: boolean;
  courtCasePhase: 'idle' | 'negotiation' | 'verdict';
  courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
  logs: string[];
}> | null {
  if (state.courtCasePhase !== 'negotiation') return null;
  if (state.courtCaseVerdict !== 'none') return null;

  const severity = state.courtCaseSeverity;
  const lawyerBonus = LAWYER_BONUS[state.courtCaseLawyer];
  const baseSuccess = BASE_SUCCESS_BY_SEVERITY[severity];

  const influenceBonus = state.courtCaseInfluence / 500;
  const heatPenalty = (state.heat || 0) / 1000;
  const policeRep = state.factionReputation?.police ?? 50;
  const policeBonus = (policeRep - 50) / 2000;

  const successChance = Math.min(0.95, Math.max(0.05, baseSuccess + lawyerBonus + influenceBonus - heatPenalty + policeBonus));
  const success = roll < successChance;

  const fineBySeverity: Record<string, number> = { low: 2500, medium: 7500, high: 15000 };
  const jailBySeverity: Record<string, number> = { low: 1, medium: 3, high: 6 };

  const update: Partial<{
    credits: number;
    age: number;
    reputation: number;
    heat: number;
    courtCaseActive: boolean;
    courtCasePhase: 'idle' | 'negotiation' | 'verdict';
    courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
    courtCaseLawyer: 'none' | 'cheap' | 'expensive' | 'prestige';
    logs: string[];
  }> = {
    courtCaseActive: false,
    courtCasePhase: 'idle',
    courtCaseLawyer: 'none',
    logs: [],
  };

  if (success) {
    update.courtCaseVerdict = 'acquitted';
    update.reputation = Math.min(100, (state.reputation || 0) + 5);
    update.logs = [
      `Urteil: Freispruch. Die Anklage wurde fallengelassen. Ruf +5.`,
    ];
    return update;
  }

  const jailChance = severity === 'high' ? 0.5 : severity === 'medium' ? 0.25 : 0.1;
  const goToJail = roll < successChance + jailChance * 0.5 && severity !== 'low';

  if (goToJail) {
    const jailTurns = jailBySeverity[severity];
    update.courtCaseVerdict = 'jailed';
    update.age = (state.age || 32) + jailTurns * 0.25;
    update.reputation = Math.max(-100, (state.reputation || 0) - 15);
    update.heat = Math.min(100, (state.heat || 0) + 10);
    update.logs = [
      `Urteil: ${jailTurns === 1 ? '1 Turn' : jailTurns + ' Turns'} Haft. Alter +${(jailTurns * 0.25).toFixed(2)} Jahre. Ruf -15. Heat +10.`,
    ];
    return update;
  }

  const fine = fineBySeverity[severity];
  const payable = Math.min((state.credits || 0), fine);
  update.courtCaseVerdict = 'fined';
  update.credits = (state.credits || 0) - payable;
  update.reputation = Math.max(-100, (state.reputation || 0) - 5);
  update.logs = [
    `Urteil: Geldstrafe ${payable.toLocaleString('de-DE')} CR. Ruf -5.`,
  ];
  return update;
}

/**
 * Spieler gesteht vor Gericht. Mildere Strafe als bei Verurteilung nach Prozess.
 */
export function pleadGuilty(
  state: {
    turn: number;
    credits: number;
    reputation: number;
    heat: number;
    courtCaseActive: boolean;
    courtCaseSeverity: 'low' | 'medium' | 'high';
    courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  },
): Partial<{
  credits: number;
  reputation: number;
  heat: number;
  courtCaseActive: boolean;
  courtCaseVerdict: 'none' | 'acquitted' | 'fined' | 'jailed';
  logs: string[];
}> | null {
  if (!state.courtCaseActive) return null;
  if (state.courtCaseVerdict !== 'none') return null;

  const fineBySeverity: Record<string, number> = { low: 1500, medium: 4000, high: 8000 };
  const fine = fineBySeverity[state.courtCaseSeverity];
  const payable = Math.min((state.credits || 0), fine);

  return {
    credits: (state.credits || 0) - payable,
    reputation: Math.max(-100, (state.reputation || 0) - 10),
    heat: Math.min(100, (state.heat || 0) + 5),
    courtCaseActive: false,
    courtCaseVerdict: 'fined',
    logs: [
      `Gestehen: Geldstrafe ${payable.toLocaleString('de-DE')} CR. Ruf -10. Heat +5.`,
    ],
  };
}