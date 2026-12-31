import type { GameState, Mission, MissionRequirement, MissionType } from '../types/state';
import { COLONIES } from './colonies';
import { GOODS } from './goods';

const CLIENTS = [
  'Tyrell Corporation',
  'Wallace Corp',
  'Underworld Syndicate',
  'Citizen Trust',
  'Privater Auftraggeber',
];

const MISSION_TEMPLATES: Record<
  MissionType,
  {
    titlePattern: string;
    descriptionPattern: string;
    baseReward: number;
    baseHeatDelta: number;
    basePenaltyCredits?: number;
    basePenaltyReputation?: number;
    basePenaltyHeat?: number;
  }
> = {
  delivery: {
    titlePattern: 'Lieferung nach {colony}',
    descriptionPattern: 'Bringe {amount}x {good} nach {colony}.',
    baseReward: 2500,
    baseHeatDelta: 0,
  },
  smuggling: {
    titlePattern: 'Schmuggelgut nach {colony}',
    descriptionPattern: 'Transporte {amount}x {good} unerkannt nach {colony}.',
    baseReward: 5000,
    baseHeatDelta: 15,
    basePenaltyCredits: 2000,
    basePenaltyReputation: 5,
    basePenaltyHeat: 10,
  },
  espionage: {
    titlePattern: 'Spionage in {colony}',
    descriptionPattern: 'Besorge vertrauliche Informationen in {colony}.',
    baseReward: 4000,
    baseHeatDelta: 10,
    basePenaltyCredits: 1500,
    basePenaltyReputation: 10,
    basePenaltyHeat: 15,
  },
  bounty: {
    titlePattern: 'Kopfgeld: Replicant in {colony}',
    descriptionPattern: 'Jage einen abtrünnigen Replicant in {colony}.',
    baseReward: 8000,
    baseHeatDelta: 5,
    basePenaltyCredits: 3000,
    basePenaltyReputation: 10,
    basePenaltyHeat: 10,
  },
  sabotage: {
    titlePattern: 'Sabotage in {colony}',
    descriptionPattern: 'Schädige die Anlage in {colony}.',
    baseReward: 6000,
    baseHeatDelta: 20,
    basePenaltyCredits: 2500,
    basePenaltyReputation: 15,
    basePenaltyHeat: 20,
  },
};

/** Erzeugt eine einzelne zufällige Mission für den aktuellen Stand. */
export function generateRandomMission(state: GameState): Mission | null {
  const colonyIds = COLONIES.map((c) => c.id).filter((id) => id !== state.locationId);
  if (colonyIds.length === 0) return null;

  const types: MissionType[] = ['delivery', 'smuggling', 'espionage', 'bounty', 'sabotage'];
  const type = types[Math.floor(Math.random() * types.length)];
  const colonyId = colonyIds[Math.floor(Math.random() * colonyIds.length)];
  const colony = COLONIES.find((c) => c.id === colonyId);
  if (!colony) return null;

  const client = CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
  const template = MISSION_TEMPLATES[type];

  const good =
    type === 'delivery' || type === 'smuggling'
      ? GOODS[Math.floor(Math.random() * GOODS.length)]
      : undefined;
  const amount = good ? Math.floor(Math.random() * 5) + 1 : 0;
  const reward = template.baseReward + amount * 500;
  const deadlineTurn = state.turn + Math.floor(Math.random() * 6) + 3;

  const requirements: MissionRequirement = {};
  if (good) {
    requirements.goodId = good.id;
    requirements.amount = amount;
  }
  requirements.colonyId = colonyId;

  const mission: Mission = {
    id: `mission_${state.turn}_${Date.now()}`,
    title: template.titlePattern.replace('{colony}', colony.name).replace('{amount}', String(amount)),
    description:
      template.descriptionPattern.replace('{colony}', colony.name).replace('{amount}', String(amount)),
    type,
    status: 'available',
    client,
    rewardCredits: reward,
    deadlineTurn,
    startTurn: state.turn,
    requirements,
    progress: {},
    failurePenalty: {
      credits: template.basePenaltyCredits,
      reputation: template.basePenaltyReputation,
      heat: template.basePenaltyHeat,
    },
  };

  return mission;
}

/** Erzeugt bis zu `count` neue verfügbare Missionen, ohne bestehende zu duplizieren. */
export function generateMissions(state: GameState, count: number = 3): Partial<GameState> | null {
  const existingIds = new Set(state.missions.map((m) => m.id));
  const newMissions: Mission[] = [];

  for (let i = 0; i < count; i++) {
    const mission = generateRandomMission(state);
    if (!mission) continue;
    if (existingIds.has(mission.id)) continue;
    existingIds.add(mission.id);
    newMissions.push(mission);
  }

  if (newMissions.length === 0) return null;

  return {
    missions: [...state.missions, ...newMissions],
    logs: [
      `[Monat ${state.turn}] ${newMissions.length} neue Mission(en) ausgeschrieben.`,
      ...state.logs.slice(0, 14),
    ],
  };
}