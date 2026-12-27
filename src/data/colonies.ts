import { Colony } from '../types/game';

// ============================================================
// Kolonien
// ============================================================

export const COLONIES: Colony[] = [
  {
    id: 'earth',
    name: 'Earth (L.A.)',
    x: 17,
    y: 59,
    risk: 'low',
    desc: 'ÃœberbevÃ¶lkertes Konzernzentrum mit hohem Bedarf an Nahrung und ArbeitskrÃ¤ften.',
    modifiers: { he3: 1.3, ore: 1.4, synthBio: 1.5, synthWorkers: 1.4 },
    connections: ['luna', 'mars'],
    population: 24500000,
    wealth: 10,
    taxRate: '22%',
    wageLevel: 'hoch',
    disaster: 'Keine',
    mainProduction: ['ðŸ­', 'ðŸ’Š', 'ðŸ“¡'],
    desiredGoods: ['ðŸž', 'ðŸ¥©', 'ðŸ‘·'],
    buyCost: 50000,
  },
  {
    id: 'luna',
    name: 'Luna',
    x: 28,
    y: 48,
    risk: 'low',
    desc: 'Sicherer Umschlagplatz im Erdorbit.',
    modifiers: { he3: 0.9, ore: 1.0, synthBio: 1.1, synthWorkers: 1.1 },
    connections: ['earth', 'mars', 'nexus'],
    population: 500000,
    wealth: 7,
    taxRate: '12%',
    wageLevel: 'normal',
    disaster: 'Keine',
    mainProduction: ['â›', 'ðŸš€', 'ðŸ”‹'],
    desiredGoods: ['ðŸŒ¾', 'ðŸ’§', 'ðŸ‡'],
    buyCost: 25000,
  },
  {
    id: 'mars',
    name: 'Mars',
    x: 39,
    y: 72,
    risk: 'medium',
    desc: 'Industrielles Herz der Kolonien.',
    modifiers: { he3: 1.1, ore: 0.8, synthBio: 1.2, synthWorkers: 0.9 },
    connections: ['earth', 'luna', 'nexus', 'elysium'],
    population: 2100000,
    wealth: 8,
    taxRate: '15%',
    wageLevel: 'normal',
    disaster: 'Keine',
    mainProduction: ['ðŸ­', 'âš™', 'ðŸš‚'],
    desiredGoods: ['ðŸŒ¾', 'ðŸ¥©', 'ðŸ’§'],
    buyCost: 35000,
  },
  {
    id: 'kronos',
    name: 'Kronos-7',
    x: 39,
    y: 31,
    risk: 'medium',
    desc: 'Asteroidenbergbau mit gÃ¼nstigen Erzen und Helium-3.',
    modifiers: { he3: 0.7, ore: 0.7, synthBio: 1.4, synthWorkers: 1.3 },
    connections: ['nexus', 'vulcanis'],
    population: 350000,
    wealth: 6,
    taxRate: '10%',
    wageLevel: 'niedrig',
    disaster: 'Keine',
    mainProduction: ['â›', 'ðŸ’Ž', 'ðŸ”‹'],
    desiredGoods: ['ðŸž', 'ðŸ¥©', 'ðŸ‘·'],
    buyCost: 30000,
  },
  {
    id: 'nexus',
    name: 'Nexus Prime',
    x: 53,
    y: 47,
    risk: 'medium',
    desc: 'Zentraler Raumhafen und Handelsdrehkreuz.',
    modifiers: { he3: 1.0, ore: 1.0, synthBio: 1.0, synthWorkers: 1.0 },
    connections: ['luna', 'mars', 'kronos', 'vulcanis', 'elysium', 'orion'],
    population: 8000000,
    wealth: 9,
    taxRate: '18%',
    wageLevel: 'hoch',
    disaster: 'Keine',
    mainProduction: ['ðŸš¢', 'ðŸ“¦', 'ðŸ’±'],
    desiredGoods: ['ðŸ·', 'âš”', 'ðŸ‘‘'],
    buyCost: 45000,
  },
  {
    id: 'vulcanis',
    name: 'Vulcanis',
    x: 61,
    y: 25,
    risk: 'high',
    desc: 'UmkÃ¤mpfte Grenzkolonie mit enormer Nachfrage nach Synth-Workers.',
    modifiers: { he3: 1.2, ore: 0.85, synthBio: 1.3, synthWorkers: 1.6 },
    connections: ['kronos', 'nexus', 'orion'],
    population: 450000,
    wealth: 5,
    taxRate: '8%',
    wageLevel: 'niedrig',
    disaster: 'Unruhen',
    mainProduction: ['âš”', 'ðŸ”§', 'ðŸ›¡'],
    desiredGoods: ['ðŸž', 'ðŸ’§', 'ðŸ‘·'],
    buyCost: 40000,
  },
  {
    id: 'elysium',
    name: 'Elysium-4',
    x: 69,
    y: 63,
    risk: 'low',
    desc: 'Agrar- und Kuppelkolonie mit gÃ¼nstiger Synth-Bio-Produktion.',
    modifiers: { he3: 1.2, ore: 1.25, synthBio: 0.7, synthWorkers: 1.1 },
    connections: ['mars', 'nexus', 'orion'],
    population: 1200000,
    wealth: 6,
    taxRate: '10%',
    wageLevel: 'normal',
    disaster: 'Keine',
    mainProduction: ['ðŸŒ¾', 'ðŸ‡', 'ðŸ¥©'],
    desiredGoods: ['âš”', 'ðŸ“¡', 'ðŸ’Ž'],
    buyCost: 33520,
  },
  {
    id: 'orion',
    name: 'Orion Rift',
    x: 81,
    y: 38,
    risk: 'high',
    desc: 'Ferner Sprungtor-Sektor mit extremen Gewinnspannen.',
    modifiers: { he3: 0.65, ore: 1.5, synthBio: 1.6, synthWorkers: 1.75 },
    connections: ['vulcanis', 'nexus', 'elysium'],
    population: 180000,
    wealth: 4,
    taxRate: '5%',
    wageLevel: 'sehr niedrig',
    disaster: 'SandstÃ¼rme',
    mainProduction: ['ðŸ’Ž', 'ðŸŒ ', 'ðŸšª'],
    desiredGoods: ['ðŸž', 'ðŸ’§', 'ðŸ‘·'],
    buyCost: 55000,
  },
];

export const COLONY_REGIONS = {
  earth: 'furstenbrueck',
  mars: 'berge',
  kronos: 'berge',
  vulcanis: 'berge',
  luna: 'kueste',
  nexus: 'kueste',
  elysium: 'ebene',
  orion: 'ebene',
};

export const COLONY_GOODS_DISTRIBUTION = {
  earth: { available: ['korn', 'bier', 'wein', 'tuch', 'silber', 'pfeffer'], mainProducts: { I: 'bier', II: 'wein', III: 'silber' }, desired: ['waffen', 'salz', 'pfeffer'] },
  mars: { available: ['wolle', 'erz', 'rind', 'glas', 'tuch', 'waffen'], mainProducts: { I: 'wolle', II: 'erz', III: 'waffen' }, desired: ['korn', 'bier', 'fisch'] },
  kronos: { available: ['wolle', 'erz', 'salz', 'rind', 'fell', 'glas'], mainProducts: { I: 'wolle', II: 'erz', III: 'salz' }, desired: ['korn', 'bier', 'wein'] },
  vulcanis: { available: ['rind', 'erz', 'silber', 'salz', 'waffen', 'fell'], mainProducts: { I: 'rind', II: 'erz', III: 'silber' }, desired: ['korn', 'holz', 'tuch'] },
  luna: { available: ['fisch', 'bier', 'wein', 'fell', 'glas', 'pfeffer'], mainProducts: { I: 'fisch', II: 'wein', III: 'pfeffer' }, desired: ['korn', 'erz', 'waffen'] },
  nexus: { available: ['fisch', 'wein', 'fell', 'glas', 'tuch', 'pfeffer'], mainProducts: { I: 'fisch', II: 'glas', III: 'tuch' }, desired: ['salz', 'silber', 'waffen'] },
  elysium: { available: ['korn', 'holz', 'bier', 'wolle', 'tuch', 'waffen'], mainProducts: { I: 'korn', II: 'wolle', III: 'tuch' }, desired: ['erz', 'silber', 'pfeffer'] },
  orion: { available: ['korn', 'holz', 'bier', 'erz', 'waffen', 'fell'], mainProducts: { I: 'holz', II: 'erz', III: 'waffen' }, desired: ['wein', 'tuch', 'pfeffer'] },
};

export const getAvailableGoods = (colonyId: string): string[] => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId as keyof typeof COLONY_GOODS_DISTRIBUTION];
  return dist ? dist.available : [];
};

export const getMainProduct = (colonyId: string, tier: string): string | null => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId as keyof typeof COLONY_GOODS_DISTRIBUTION];
  return dist ? (dist.mainProducts as Record<string, string>)[tier] || null : null;
};

export const getDesiredGoods = (colonyId: string): string[] => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId as keyof typeof COLONY_GOODS_DISTRIBUTION];
  return dist ? dist.desired : [];
};

export const isMainProduct = (colonyId: string, goodId: string): boolean => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId as keyof typeof COLONY_GOODS_DISTRIBUTION];
  if (!dist) return false;
  return Object.values(dist.mainProducts).includes(goodId);
};

export const isDesiredGood = (colonyId: string, goodId: string): boolean => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId as keyof typeof COLONY_GOODS_DISTRIBUTION];
  return dist ? (dist.desired || []).includes(goodId) : false;
};
