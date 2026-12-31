// ============================================================
// Offworld-Colonies (Phase 6)
// Zweiter Spielbereich jenseits des Sonnen-Systems
// ============================================================

export interface OffworldColony {
  id: string;
  name: string;
  desc: string;
  risk: 'low' | 'medium' | 'high';
  modifiers: Record<string, number>;
  connections: string[];
  population: number;
  wealth: number;
  taxRate: string;
  wageLevel: string;
  mainProduction: string[];
  desiredGoods: string[];
  buyCost: number;
  /** Sprungtor-Kosten in CR für Hinreise von Earth */
  jumpGateCost: number;
}

export const OFFWORLD_COLONIES: OffworldColony[] = [
  {
    id: 'titan',
    name: 'Titan',
    desc: 'Methan-Seen und kryovulkanische Aktivität. Hauptlieferant für flüssigen He-3.',
    risk: 'medium',
    modifiers: { he3: 0.6, ore: 1.3, synthBio: 1.6, synthWorkers: 1.2 },
    connections: ['ganymed', 'kallisto'],
    population: 850000,
    wealth: 7,
    taxRate: '14%',
    wageLevel: 'normal',
    mainProduction: ['He-3', 'Kryo-Technik', 'Brennstoffzellen'],
    desiredGoods: ['Synth-Bio', 'Synth-Workers', 'Medikamente'],
    buyCost: 60000,
    jumpGateCost: 15000,
  },
  {
    id: 'ganymed',
    name: 'Ganymed',
    desc: 'Größter Mond des Jupiter-Systems. Industrieller Komplex für Schwerlast-Schiffe.',
    risk: 'medium',
    modifiers: { he3: 0.9, ore: 0.7, synthBio: 1.4, synthWorkers: 1.5 },
    connections: ['titan', 'kallisto'],
    population: 1200000,
    wealth: 8,
    taxRate: '12%',
    wageLevel: 'hoch',
    mainProduction: ['Schiffsteile', 'Antriebssysteme', 'Metallurgie'],
    desiredGoods: ['He-3', 'Synth-Bio', 'Luxusgüter'],
    buyCost: 70000,
    jumpGateCost: 18000,
  },
  {
    id: 'kallisto',
    name: 'Kallisto',
    desc: 'Außenposten am Rand des Jupiter-Systems. Untergrund-Hochburg und Schmuggler-Hafen.',
    risk: 'high',
    modifiers: { he3: 1.1, ore: 0.9, synthBio: 1.1, synthWorkers: 1.3 },
    connections: ['titan', 'ganymed'],
    population: 300000,
    wealth: 5,
    taxRate: '6%',
    wageLevel: 'niedrig',
    mainProduction: ['Schwarzmarkt-Waren', 'Geschmiedete Pässe', 'Illegale Implantate'],
    desiredGoods: ['Waffen', 'Synth-Workers', 'He-3'],
    buyCost: 55000,
    jumpGateCost: 22000,
  },
];

export const OFFWORLD_REGIONS = {
  titan: 'eiswelt',
  ganymed: 'industriell',
  kallisto: 'untergrund',
};

export const getOffworldColony = (id: string): OffworldColony | undefined => {
  return OFFWORLD_COLONIES.find((c) => c.id === id);
};

export const isOffworldColony = (colonyId: string): boolean => {
  return OFFWORLD_COLONIES.some((c) => c.id === colonyId);
};