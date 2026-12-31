// ============================================================
// Globale Korporations-Events (Phase 6)
// Events zwischen Tyrell, Wallace und Underworld beeinflussen den Markt
// ============================================================

export interface CorporationEvent {
  id: string;
  title: string;
  description: string;
  faction: 'tyrell' | 'wallace' | 'underworld';
  turns: number; // Dauer in Turns
  /** Preis-Modifikator pro Warenkategorie während des Events */
  priceModifier: Record<string, number>;
  /** Heat-Änderung pro Turn während des Events */
  heatPerTurn: number;
  /** Reputation-Änderung pro Faktion */
  reputationDelta: Record<string, number>;
  /** Chance pro Turn dass das Event auftritt (0-1) */
  spawnChance: number;
  /** Benötigte Mindest-Reputation der betreffenden Faktion, um Event zu blockieren */
  blockRepThreshold?: number;
}

/** Aktives Event mit verbleibenden Turns (statt ursprünglicher Dauer) */
export interface ActiveCorporationEvent extends Omit<CorporationEvent, 'turns'> {
  turnsLeft: number;
}

export const CORPORATION_EVENTS: CorporationEvent[] = [
  {
    id: 'tyrell_wallace_war',
    title: 'Korporationskrieg: Tyrell vs. Wallace',
    description: 'Offener Handelskrieg zwischen Tyrell und Wallace. Lieferrouten sind unterbrochen, Preise schwanken stark.',
    faction: 'tyrell',
    turns: 6,
    priceModifier: { he3: 1.4, ore: 1.3, synthBio: 0.8, synthWorkers: 1.5 },
    heatPerTurn: 1,
    reputationDelta: { tyrell: 2, wallace: -2, police: -1 },
    spawnChance: 0.08,
  },
  {
    id: 'replicant_uprising',
    title: 'Replicant-Aufstand',
    description: 'Abtrünnige Replikanten haben eine Fabrikkolonie besetzt. Produktion gestoppt, Heat erhöht.',
    faction: 'underworld',
    turns: 4,
    priceModifier: { he3: 1.2, ore: 1.1, synthBio: 1.3, synthWorkers: 2.0 },
    heatPerTurn: 2,
    reputationDelta: { underworld: 3, police: -3, citizens: -2 },
    spawnChance: 0.05,
    blockRepThreshold: 70,
  },
  {
    id: 'underworld_truce',
    title: 'Untergrund-Waffenstillstand',
    description: 'Die kriminellen Syndikate haben einen Waffenstillstand vereinbart. Schwarzmarkt-Öffnung erleichtert.',
    faction: 'underworld',
    turns: 5,
    priceModifier: { he3: 0.9, ore: 0.9, synthBio: 1.1, synthWorkers: 0.9 },
    heatPerTurn: -1,
    reputationDelta: { underworld: 2, police: -1 },
    spawnChance: 0.06,
  },
];

export const getCorporationEvent = (id: string): CorporationEvent | undefined => {
  return CORPORATION_EVENTS.find((e) => e.id === id);
};

export const shouldSpawnCorporationEvent = (factionReputation: Record<string, number>): boolean => {
  const rep = factionReputation || {};
  for (const event of CORPORATION_EVENTS) {
    const r = rep[event.faction] || 50;
    if (event.blockRepThreshold !== undefined && r >= event.blockRepThreshold) {
      continue; // Hohe Reputation bei der Faktion blockiert das Event
    }
    if (Math.random() < event.spawnChance) {
      return true;
    }
  }
  return false;
};

export const spawnRandomCorporationEvent = (factionReputation: Record<string, number>): CorporationEvent | null => {
  const rep = factionReputation || {};
  const candidates = CORPORATION_EVENTS.filter((event) => {
    const r = rep[event.faction] || 50;
    if (event.blockRepThreshold !== undefined && r >= event.blockRepThreshold) {
      return false;
    }
    return Math.random() < event.spawnChance;
  });

  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
};