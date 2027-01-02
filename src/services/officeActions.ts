import { OFFICE_VICTORY_LEVEL } from '../data/constants';
import type { GameState } from '../types/state';
import type { Office } from '../types/game';

/**
 * Kauft das nächste Konzern-Amt (Wahlkampf) und löst bei Büro-Stufe 4 den Sieg aus.
 *
 * @returns Neuer State oder `null`, wenn die Credits nicht ausreichen.
 */
export function buyOfficeAction(prev: GameState, office: Office): GameState | null {
  if (prev.credits < office.cost) return null;
  const isVictory = office.id === OFFICE_VICTORY_LEVEL;
  return {
    ...prev,
    credits: prev.credits - office.cost,
    officeIdx: office.id,
    victory: isVictory,
    victoryAtTurn: isVictory ? prev.turn : prev.victoryAtTurn,
    logs: [
      '[Monat ' + prev.turn + '] Beförderung zum ' + office.title + '!',
      ...prev.logs.slice(0, 14),
    ],
  };
}
