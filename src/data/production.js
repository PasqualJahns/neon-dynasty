export const PRODUCTION_GOODS = [
  { id: 'korn', name: 'Synth-Korn', icon: '🌾', basePrice: 6, baseRate: 0.8, idealRatio: 8 },
  { id: 'garn', name: 'Polymer-Garn', icon: '🧵', basePrice: 7, baseRate: 0.7, idealRatio: 7 },
  { id: 'fleisch', name: 'Synth-Fleisch', icon: '🥩', basePrice: 12, baseRate: 0.5, idealRatio: 5 },
  { id: 'chem', name: 'Chem-Kanister', icon: '🧪', basePrice: 13, baseRate: 0.45, idealRatio: 4 },
  { id: 'chips', name: 'Mikrochips', icon: '💾', basePrice: 19, baseRate: 0.35, idealRatio: 3 },
  { id: 'kyber', name: 'Kybernetik', icon: '🦾', basePrice: 23, baseRate: 0.25, idealRatio: 2 },
];

export const PRODUCTION_DEFAULT_REPLICANTS = {
  korn: 40,
  garn: 20,
  fleisch: 15,
  chem: 0,
  chips: 0,
  kyber: 0,
};

export const PRODUCTION_DEFAULT_SECTORS = {
  korn: 5,
  garn: 3,
  fleisch: 2,
  chem: 1,
  chips: 1,
  kyber: 1,
};

export const MAX_REPLICANTS = 200;
export const MAX_SECTORS = 99;
export const REPLICANT_WAGE = 12;
export const SECTOR_COST = 45;
export const QUARTER_MONTHS = 3;

export const OFFICES = [
  { id: 0, title: 'Freier Frachtpilot', cost: 0, perk: 'Keine Boni' },
  { id: 1, title: 'Sektor-Inspektor', cost: 15000, perk: '-10% Zoll & Hafensteuern' },
  { id: 2, title: 'Zoll-Kommissar', cost: 45000, perk: '+15% Handelsspanne' },
  { id: 3, title: 'Direktor der Bio-Polizei', cost: 120000, perk: 'Immunität gegen Razzien' },
  { id: 4, title: 'Oberster Konzern-Gouverneur', cost: 300000, perk: 'System-Monopol & Sieg' },
];