import type { GameState } from '../types/game';
import {
  BLACK_MARKET_GOODS,
  getBlackMarketPrice,
  BLACK_MARKET_FRONT,
  BLACK_MARKET_EXPOSURE_PER_TRADE,
  BLACK_MARKET_EXPOSURE_THRESHOLD,
  BLACK_MARKET_CLOSED_TURNS,
} from '../data/blackMarketGoods';

/* ------------------------------------------------------------------ */
/*  Black Market – Kauf & Verkauf mit Entdeckungsrisiko               */
/* ------------------------------------------------------------------ */

export const buyBlackMarketAction = (
  state: GameState,
  goodId: string,
  amount: number = 1,
): Partial<GameState> | null => {
  const good = BLACK_MARKET_GOODS.find((g) => g.id === goodId);
  if (!good) return null;

  const price = getBlackMarketPrice(good, state.suspicion);
  const totalCost = price * amount;

  if ((state.credits || 0) < totalCost) return null;

  // Entdeckungs-Check: Basis-Risiko + Suspicion-Einfluss
  const detectionChance = Math.min(0.9, good.risk + state.suspicion * 0.005);
  const detected = Math.random() < detectionChance;

  const update: Partial<GameState> = {
    credits: (state.credits || 0) - totalCost,
    cargo: {
      ...state.cargo,
      [goodId]: ((state.cargo?.[goodId] || 0) + amount),
    },
    suspicion: state.suspicion + (detected ? 5 : 0),
    blackMarketExposure: (state.blackMarketExposure || 0) + BLACK_MARKET_EXPOSURE_PER_TRADE,
    logs: [
      detected
        ? `⚠️ Razzia! ${amount}x ${good.name} beschlagnahmt. ${Math.round(totalCost * 0.5)} CR Strafe.`
        : `🗄️ ${amount}x ${good.name} auf dem Schwarzmarkt gekauft (${totalCost.toLocaleString('de-DE')} CR).`,
      ...(state.logs || []).slice(0, 14),
    ],
  };

  if (detected) {
    // Konfiszierung: Hälfte der gekauften Menge verloren, Strafe
    const seized = Math.ceil(amount / 2);
    update.cargo![goodId] = Math.max(0, ((state.cargo?.[goodId] || 0) + amount) - seized);
    update.credits = (state.credits || 0) - totalCost - Math.round(totalCost * 0.5);
    update.logs![0] = `🚨 ENTDECKT! ${seized}x ${good.name} konfisziert. ${Math.round(totalCost * 0.5)} CR Strafe.`;
  }

  // Exposure-Schwellenwert: Markt wird vorübergehend von der Polizei geräumt
  const exposure = update.blackMarketExposure || 0;
  const closedUntil = state.blackMarketClosedUntil || 0;
  if (exposure >= BLACK_MARKET_EXPOSURE_THRESHOLD && state.turn > closedUntil) {
    update.blackMarketExposure = 0;
    update.blackMarketClosedUntil = state.turn + BLACK_MARKET_CLOSED_TURNS;
    update.logs = [
      `🚨 POLIZEI-RAZZIA! ${BLACK_MARKET_FRONT.frontName} wurde geräumt. Geschlossen für ${BLACK_MARKET_CLOSED_TURNS} Turns.`,
      ...(update.logs || []).slice(0, 14),
    ];
  }

  return update;
};

export const sellBlackMarketAction = (
  state: GameState,
  goodId: string,
  amount: number = 1,
): Partial<GameState> | null => {
  const good = BLACK_MARKET_GOODS.find((g) => g.id === goodId);
  if (!good) return null;

  const owned = state.cargo?.[goodId] || 0;
  if (owned < amount) return null;

  const price = getBlackMarketPrice(good, state.suspicion);
  const totalRevenue = price * amount;

  // Entdeckungs-Check beim Verkauf (etwas höheres Risiko)
  const detectionChance = Math.min(0.95, good.risk + 0.1 + state.suspicion * 0.005);
  const detected = Math.random() < detectionChance;

  const update: Partial<GameState> = {
    credits: (state.credits || 0) + totalRevenue,
    cargo: {
      ...state.cargo,
      [goodId]: owned - amount,
    },
    suspicion: state.suspicion + (detected ? 8 : 2),
    blackMarketExposure: (state.blackMarketExposure || 0) + BLACK_MARKET_EXPOSURE_PER_TRADE,
    logs: [
      detected
        ? `🚨 VERHAFTUNG! Verkauf von ${amount}x ${good.name} aufgedeckt. ${Math.round(totalRevenue * 0.3)} CR einbehalten.`
        : `💰 ${amount}x ${good.name} auf dem Schwarzmarkt verkauft (${totalRevenue.toLocaleString('de-DE')} CR).`,
      ...(state.logs || []).slice(0, 14),
    ],
  };

  if (detected) {
    update.credits = (state.credits || 0) + totalRevenue - Math.round(totalRevenue * 0.3);
    update.logs![0] = `🚨 ENTDECKT! ${Math.round(totalRevenue * 0.3)} CR des Verkaufserlöss eingezogen.`;
  }

  // Exposure-Schwellenwert: Markt wird vorübergehend von der Polizei geräumt
  const exposure = update.blackMarketExposure || 0;
  const closedUntil = state.blackMarketClosedUntil || 0;
  if (exposure >= BLACK_MARKET_EXPOSURE_THRESHOLD && state.turn > closedUntil) {
    update.blackMarketExposure = 0;
    update.blackMarketClosedUntil = state.turn + BLACK_MARKET_CLOSED_TURNS;
    update.logs = [
      `🚨 POLIZEI-RAZZIA! ${BLACK_MARKET_FRONT.frontName} wurde geräumt. Geschlossen für ${BLACK_MARKET_CLOSED_TURNS} Turns.`,
      ...(update.logs || []).slice(0, 14),
    ];
  }

  return update;
};