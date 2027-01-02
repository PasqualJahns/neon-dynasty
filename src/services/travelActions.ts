import type { GameState, Colony, NoirEvent } from '../types/game';
import { COLONIES, GOODS, getDepotCapacity, getDepotUsed } from '../data/gameData';
import { getPrice } from './marketActions';
import { NOIR_EVENTS } from '../data/events';
import { processYearEnd } from '../data/state';
import { getWeatherEffects, type WeatherType } from '../services/weatherActions';

export const getCurrentColony = (state: GameState): Colony => {
  return COLONIES.find((c) => c.id === state.locationId) || COLONIES[0];
};

export const getUsedCargo = (cargo: Record<string, number>): number => {
  return Object.values(cargo).reduce((a: number, b: number) => a + b, 0);
};

export const travelAction = (
  state: GameState,
  targetId: string,
): Partial<GameState> | null => {
  const target = COLONIES.find((c) => c.id === targetId);
  const currentColony = getCurrentColony(state);
  if (!target || !currentColony.connections.includes(targetId)) return null;

  const fuelCost = target.risk === 'high' ? 800 : target.risk === 'medium' ? 500 : 300;
  if (state.credits < fuelCost) return null;

  let nextCargo = { ...state.cargo };
  let currentUsed = getUsedCargo(nextCargo);
  const newLogs: string[] = [];

  Object.entries(state.factories).forEach(([colId, prodId]) => {
    const good = GOODS.find((g) => g.id === prodId);
    if (good?.recipe) {
      const canProduce = Object.entries(good.recipe).every(
        ([reqId, qty]) => (nextCargo[reqId] || 0) >= qty,
      );
      if (canProduce && currentUsed < state.cargoCap) {
        Object.entries(good.recipe).forEach(([reqId, qty]) => {
          nextCargo[reqId] = (nextCargo[reqId] || 0) - qty;
          currentUsed -= qty;
        });
        nextCargo[prodId] = (nextCargo[prodId] || 0) + 1;
        currentUsed += 1;
        newLogs.unshift(
          `[Monat ${state.turn + 1}] Fabrik auf ${colId.toUpperCase()} produzierte 1x ${good.name}.`,
        );
      }
    }
  });

  const nextRivals = state.rivals.map((r) => {
    const rCol = COLONIES.find((c) => c.id === r.location) || COLONIES[0];
    const nextLoc = rCol.connections[Math.floor(Math.random() * rCol.connections.length)];
    return { ...r, location: nextLoc, credits: r.credits + Math.floor(Math.random() * 2500) };
  });

  const nextMarket = { ...state.market };
  Object.entries(nextMarket).forEach(([colId, goods]) => {
    nextMarket[colId] = Object.fromEntries(
      Object.entries(goods).map(([goodId, pressure]) => {
        const decay = pressure * 0.15;
        return [goodId, Math.abs(decay) < 0.01 ? 0 : pressure - decay];
      }),
    );
  });

  const riskChance = target.risk === 'high' ? 0.45 : target.risk === 'medium' ? 0.25 : 0.1;
  if (Math.random() >= riskChance) {
    newLogs.unshift(
      `[Monat ${state.turn + 1}] Ankunft auf ${target.name} (-${fuelCost} CR Treibstoff).`,
    );
  }

  // --- Überfall während des Transports (Fugger 2 Logik) ---
  const raidChanceBase = target.risk === 'high' ? 0.30 : target.risk === 'medium' ? 0.15 : 0.05;
  const weatherEffects = getWeatherEffects(state.weather as WeatherType);
  const stealthReduction = (state.spinnerUpgrades?.stealth || 0) * 0.05;
  const raidChance = Math.max(0, raidChanceBase + weatherEffects.travelRisk / 100 - stealthReduction);

  const raidOccurred = Math.random() < raidChance;
  const raidEvent: NoirEvent | null = raidOccurred
    ? {
        ...NOIR_EVENTS.find((e) => e.id === 'transport_raid')!,
        text: `Dein Schiff wurde auf der Route nach ${target.name} von Räubern überfallen!`,
      }
    : null;

  let nextDebt = state.debt > 0 ? state.debt + Math.round(state.debt * 0.05) : 0;
  const nextTurn = state.turn + 1;
  const isYearEnd = nextTurn % 12 === 0;

  let next: GameState = {
    ...state,
    credits: state.credits - fuelCost,
    debt: nextDebt,
    locationId: targetId,
    turn: nextTurn,
    age: state.age + 0.25,
    cargo: nextCargo,
    rivals: nextRivals,
    market: nextMarket,
    activeEvent: raidEvent,
    eventHistory: raidOccurred
      ? [...(state.eventHistory || []), `Überfall unterwegs nach ${target.name}`]
      : state.eventHistory,
    logs: newLogs.concat(state.logs).slice(0, 15),
  };

  if (isYearEnd) {
    next = processYearEnd(next);
  }

  // Zufälliges Noir-Event nach der Reise (~30% Chance, nur wenn kein Überfall)
  if (!raidOccurred && Math.random() < 0.30) {
    const randomEvent = NOIR_EVENTS[Math.floor(Math.random() * NOIR_EVENTS.length)] as NoirEvent;
    next.activeEvent = randomEvent;
    next.eventHistory = [...(next.eventHistory || []), `Event eingetroffen: ${randomEvent.title}`];
  }

  return next;
};

export interface TransportItem {
  goodId: string;
  amount: number;
}

/**
 * Transportiert mehrere Waren gleichzeitig mit einem Schiff zu einer Kolonie.
 * Am Ziel wird die Ware ins eigene Lagerhaus eingelagert, soweit Kapazität vorhanden ist;
 * der Rest wird automatisch zum Zielpreis verkauft. Danach fliegt das Schiff zum Ausgangshafen zurück.
 */
export const transportGoodsBatchAction = (
  state: GameState,
  shipId: string,
  targetColonyId: string,
  items: TransportItem[],
): Partial<GameState> | null => {
  const ship = state.ships.find((s) => s.id === shipId);
  if (!ship || !ship.active) return null;
  if (ship.colonyId !== state.locationId) return null;

  const target = COLONIES.find((c) => c.id === targetColonyId);
  const currentColony = getCurrentColony(state);
  if (!target || !currentColony.connections.includes(targetColonyId)) return null;
  if (items.length === 0) return null;

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  if (totalAmount <= 0 || totalAmount > ship.cargoCap) return null;

  const fuelCost = target.risk === 'high' ? 800 : target.risk === 'medium' ? 500 : 300;
  if (state.credits < fuelCost) return null;

  const nextCargo = { ...state.cargo };
  const nextDepots = { ...state.depots };
  const nextMarket = { ...state.market };
  const depotCap = getDepotCapacity(state.depotLevels[targetColonyId] || 0);
  let depotUsed = getDepotUsed(nextDepots[targetColonyId]);
  const storedNames: string[] = [];
  const soldNames: string[] = [];
  let saleRevenue = 0;

  for (const item of items) {
    if (item.amount <= 0) return null;
    const available = nextCargo[item.goodId] || 0;
    if (available < item.amount) return null;
    const good = GOODS.find((g) => g.id === item.goodId);
    if (!good) return null;
    nextCargo[item.goodId] = available - item.amount;
    if (nextCargo[item.goodId] <= 0) delete nextCargo[item.goodId];

    let toSell = item.amount;
    const depotSpace = depotCap - depotUsed;
    const toStore = Math.min(item.amount, depotSpace);
    if (toStore > 0) {
      const depot = { ...(nextDepots[targetColonyId] || {}) };
      depot[item.goodId] = (depot[item.goodId] || 0) + toStore;
      nextDepots[targetColonyId] = depot;
      depotUsed += toStore;
      toSell -= toStore;
      storedNames.push(`${toStore}x ${good.name}`);
    }
    if (toSell > 0) {
      const pressure = nextMarket[targetColonyId]?.[item.goodId] || 0;
      nextMarket[targetColonyId] = {
        ...nextMarket[targetColonyId],
        [item.goodId]: Math.max(-0.5, pressure - toSell * (good.marketSensitivity || 0)),
      };
      saleRevenue += Math.round(getPrice(state, target, good) * toSell);
      soldNames.push(`${toSell}x ${good.name}`);
    }
  }

  // Rückkehr des Schiffs zum Ausgangshafen; es bleibt dort wieder einsatzbereit.
  const nextShips = state.ships.map((s) =>
    s.id === shipId ? { ...s, colonyId: currentColony.id, active: true } : s,
  );

  const outcomeLog = [
    storedNames.length > 0 ? `Eingelagert: ${storedNames.join(', ')}.` : '',
    soldNames.length > 0
      ? `Automatisch verkauft: ${soldNames.join(', ')} (+${saleRevenue} CR).`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    credits: state.credits - fuelCost + saleRevenue,
    cargo: nextCargo,
    depots: nextDepots,
    market: nextMarket,
    ships: nextShips,
    logs: [
      `[Monat ${state.turn}] Transport nach ${target.name} abgeschlossen. ${outcomeLog} Schiff zurück auf ${currentColony.name}.`,
      ...state.logs.slice(0, 14),
    ],
  };
};

export const transportGoodsAction = (
  state: GameState,
  shipId: string,
  targetColonyId: string,
  goodId: string,
  amount: number,
): Partial<GameState> | null => {
  const ship = state.ships.find((s) => s.id === shipId);
  if (!ship || !ship.active) return null;
  if (ship.colonyId !== state.locationId) return null;

  const target = COLONIES.find((c) => c.id === targetColonyId);
  const currentColony = getCurrentColony(state);
  if (!target || !currentColony.connections.includes(targetColonyId)) return null;

  const available = state.cargo[goodId] || 0;
  if (available < amount || amount <= 0) return null;

  const fuelCost = target.risk === 'high' ? 800 : target.risk === 'medium' ? 500 : 300;
  if (state.credits < fuelCost) return null;

  const good = GOODS.find((g) => g.id === goodId);
  if (!good) return null;

  const nextCargo = { ...state.cargo };
  nextCargo[goodId] = available - amount;
  if (nextCargo[goodId] <= 0) delete nextCargo[goodId];

  const nextShips = state.ships.map((s) =>
    s.id === shipId ? { ...s, colonyId: targetColonyId, active: false } : s,
  );

  return {
    credits: state.credits - fuelCost,
    cargo: nextCargo,
    ships: nextShips,
    logs: [
      `[Monat ${state.turn}] ${amount}x ${good.name} per Schiff nach ${target.name} geschickt.`,
      ...state.logs.slice(0, 14),
    ],
  };
};