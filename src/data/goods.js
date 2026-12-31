export const GOODS = [
  { id: 'he3', name: 'He-3 Treibstoff', basePrice: 120, category: 'Rohstoff', marketSensitivity: 0.04 },
  { id: 'ore', name: 'Seltene Erden', basePrice: 180, category: 'Rohstoff', marketSensitivity: 0.03 },
  { id: 'synthBio', name: 'Synth-Bio Nahrung', basePrice: 320, category: 'Veredelt', recipe: { he3: 1, ore: 1 }, marketSensitivity: 0.05 },
  { id: 'synthWorkers', name: 'Synth-Workers', basePrice: 650, category: 'Hightech', recipe: { ore: 2, synthBio: 1 }, marketSensitivity: 0.06 },
];

export const COLONIES = [
  {
    id: 'earth',
    name: 'Earth (L.A.)',
    x: 17,
    y: 59,
    risk: 'low',
    desc: 'Überbevölkertes Konzernzentrum mit hohem Bedarf an Nahrung und Arbeitskräften.',
    modifiers: { he3: 1.3, ore: 1.4, synthBio: 1.5, synthWorkers: 1.4 },
    connections: ['luna', 'mars'],
    population: 24500000,
    wealth: 10,
    taxRate: '22%',
    wageLevel: 'hoch',
    disaster: 'Keine',
    mainProduction: ['🏭', '💊', '📡'],
    desiredGoods: ['🍞', '🥩', '👷'],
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
    mainProduction: ['⛏', '🚀', '🔋'],
    desiredGoods: ['🌾', '💧', '🍇'],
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
    mainProduction: ['🏭', '⚙', '🚂'],
    desiredGoods: ['🌾', '🥩', '💧'],
    buyCost: 35000,
  },
  {
    id: 'kronos',
    name: 'Kronos-7',
    x: 39,
    y: 31,
    risk: 'medium',
    desc: 'Asteroidenbergbau mit günstigen Erzen und Helium-3.',
    modifiers: { he3: 0.7, ore: 0.7, synthBio: 1.4, synthWorkers: 1.3 },
    connections: ['nexus', 'vulcanis'],
    population: 350000,
    wealth: 6,
    taxRate: '10%',
    wageLevel: 'niedrig',
    disaster: 'Keine',
    mainProduction: ['⛏', '💎', '🔋'],
    desiredGoods: ['🍞', '🥩', '👷'],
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
    mainProduction: ['🚢', '📦', '💱'],
    desiredGoods: ['🍷', '⚔', '👑'],
    buyCost: 45000,
  },
  {
    id: 'vulcanis',
    name: 'Vulcanis',
    x: 61,
    y: 25,
    risk: 'high',
    desc: 'Umkämpfte Grenzkolonie mit enormer Nachfrage nach Synth-Workers.',
    modifiers: { he3: 1.2, ore: 0.85, synthBio: 1.3, synthWorkers: 1.6 },
    connections: ['kronos', 'nexus', 'orion'],
    population: 450000,
    wealth: 5,
    taxRate: '8%',
    wageLevel: 'niedrig',
    disaster: 'Unruhen',
    mainProduction: ['⚔', '🔧', '🛡'],
    desiredGoods: ['🍞', '💧', '👷'],
    buyCost: 40000,
  },
  {
    id: 'elysium',
    name: 'Elysium-4',
    x: 69,
    y: 63,
    risk: 'low',
    desc: 'Agrar- und Kuppelkolonie mit günstiger Synth-Bio-Produktion.',
    modifiers: { he3: 1.2, ore: 1.25, synthBio: 0.7, synthWorkers: 1.1 },
    connections: ['mars', 'nexus', 'orion'],
    population: 1200000,
    wealth: 6,
    taxRate: '10%',
    wageLevel: 'normal',
    disaster: 'Keine',
    mainProduction: ['🌾', '🍇', '🥩'],
    desiredGoods: ['⚔', '📡', '💎'],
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
    disaster: 'Sandstürme',
    mainProduction: ['💎', '🌠', '🚪'],
    desiredGoods: ['🍞', '💧', '👷'],
    buyCost: 55000,
  },
];
export const TRADE_TIERS = {
  I: { name: 'Handelszertifikat I', label: 'Grundwaren', color: 'text-slate-300' },
  II: { name: 'Handelszertifikat II', label: 'Mittelstufe', color: 'text-amber-300' },
  III: { name: 'Handelszertifikat III', label: 'Luxus- & Rüstungsgüter', color: 'text-rose-300' },
};

export const TRADE_GOODS = [
  { id: 'korn', name: 'Korn', tier: 'I', category: 'Grundnahrung', basePrice: 6, marketSensitivity: 0.06 },
  { id: 'fisch', name: 'Fisch', tier: 'I', category: 'Grundnahrung', basePrice: 8, marketSensitivity: 0.05 },
  { id: 'bier', name: 'Bier', tier: 'I', category: 'Genussmittel', basePrice: 10, marketSensitivity: 0.05 },
  { id: 'wolle', name: 'Wolle', tier: 'I', category: 'Rohstoff', basePrice: 12, marketSensitivity: 0.04 },
  { id: 'holz', name: 'Holz', tier: 'I', category: 'Rohstoff', basePrice: 14, marketSensitivity: 0.04 },
  { id: 'rind', name: 'Rind (Fleisch)', tier: 'II', category: 'Nahrung', basePrice: 20, marketSensitivity: 0.05 },
  { id: 'erz', name: 'Erz', tier: 'II', category: 'Rohstoff', basePrice: 25, marketSensitivity: 0.05 },
  { id: 'wein', name: 'Wein', tier: 'II', category: 'Genussmittel', basePrice: 30, marketSensitivity: 0.05 },
  { id: 'fell', name: 'Fell', tier: 'II', category: 'Rohstoff', basePrice: 35, marketSensitivity: 0.04 },
  { id: 'glas', name: 'Glas', tier: 'II', category: 'Handwerk', basePrice: 40, marketSensitivity: 0.04 },
  { id: 'salz', name: 'Salz', tier: 'III', category: 'Luxusgut', basePrice: 50, marketSensitivity: 0.04 },
  { id: 'tuch', name: 'Tuch', tier: 'III', category: 'Luxusgut', basePrice: 60, marketSensitivity: 0.04 },
  { id: 'silber', name: 'Silber', tier: 'III', category: 'Edelmetall', basePrice: 80, marketSensitivity: 0.03 },
  { id: 'pfeffer', name: 'Pfeffer', tier: 'III', category: 'Gewürz', basePrice: 100, marketSensitivity: 0.03 },
  { id: 'waffen', name: 'Waffen', tier: 'III', category: 'Rüstungsgut', basePrice: 150, marketSensitivity: 0.02 },
];
export const PRODUCTION_GOODS = [
  { id: 'korn', name: 'Synth-Korn', icon: '\ud83e\udce6', basePrice: 6, baseRate: 0.8, idealRatio: 8 },
  { id: 'garn', name: 'Polymer-Garn', icon: '\ud83e\udc9a', basePrice: 7, baseRate: 0.7, idealRatio: 7 },
  { id: 'fleisch', name: 'Synth-Fleisch', icon: '\ud83e\udd69', basePrice: 12, baseRate: 0.5, idealRatio: 5 },
  { id: 'chem', name: 'Chem-Kanister', icon: '\ud83e\udc9a', basePrice: 13, baseRate: 0.45, idealRatio: 4 },
  { id: 'chips', name: 'Mikrochips', icon: '\ud83d\udcbb', basePrice: 19, baseRate: 0.35, idealRatio: 3 },
  { id: 'kyber', name: 'Kybernetik', icon: '\ud83e\uddbd', basePrice: 23, baseRate: 0.25, idealRatio: 2 },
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
  earth: {
    available: ['korn', 'bier', 'wein', 'tuch', 'silber', 'pfeffer'],
    mainProducts: { I: 'bier', II: 'wein', III: 'silber' },
    desired: ['waffen', 'salz', 'pfeffer'],
  },
  mars: {
    available: ['wolle', 'erz', 'rind', 'glas', 'tuch', 'waffen'],
    mainProducts: { I: 'wolle', II: 'erz', III: 'waffen' },
    desired: ['korn', 'bier', 'fisch'],
  },
  kronos: {
    available: ['wolle', 'erz', 'salz', 'rind', 'fell', 'glas'],
    mainProducts: { I: 'wolle', II: 'erz', III: 'salz' },
    desired: ['korn', 'bier', 'wein'],
  },
  vulcanis: {
    available: ['rind', 'erz', 'silber', 'salz', 'waffen', 'fell'],
    mainProducts: { I: 'rind', II: 'erz', III: 'silber' },
    desired: ['korn', 'holz', 'tuch'],
  },
  luna: {
    available: ['fisch', 'bier', 'wein', 'fell', 'glas', 'pfeffer'],
    mainProducts: { I: 'fisch', II: 'wein', III: 'pfeffer' },
    desired: ['korn', 'erz', 'waffen'],
  },
  nexus: {
    available: ['fisch', 'wein', 'fell', 'glas', 'tuch', 'pfeffer'],
    mainProducts: { I: 'fisch', II: 'glas', III: 'tuch' },
    desired: ['salz', 'silber', 'waffen'],
  },
  elysium: {
    available: ['korn', 'holz', 'bier', 'wolle', 'tuch', 'waffen'],
    mainProducts: { I: 'korn', II: 'wolle', III: 'tuch' },
    desired: ['erz', 'silber', 'pfeffer'],
  },
  orion: {
    available: ['korn', 'holz', 'bier', 'erz', 'waffen', 'fell'],
    mainProducts: { I: 'holz', II: 'erz', III: 'waffen' },
    desired: ['wein', 'tuch', 'pfeffer'],
  },
};
export const getAvailableGoods = (colonyId) => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId];
  return dist ? dist.available : [];
};

export const getMainProduct = (colonyId, tier) => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId];
  return dist ? dist.mainProducts?.[tier] : null;
};

export const getDesiredGoods = (colonyId) => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId];
  return dist ? dist.desired : [];
};

export const isMainProduct = (colonyId, goodId) => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId];
  if (!dist) return false;
  return Object.values(dist.mainProducts || {}).includes(goodId);
};

export const isDesiredGood = (colonyId, goodId) => {
  const dist = COLONY_GOODS_DISTRIBUTION[colonyId];
  return dist ? (dist.desired || []).includes(goodId) : false;
};