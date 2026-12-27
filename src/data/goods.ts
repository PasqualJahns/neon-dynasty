import { Good, TradeGood, ProductionGood } from '../types/game';

// ============================================================
// Waren / Goods
// ============================================================

export const GOODS: Good[] = [
  { id: 'he3', name: 'He-3 Treibstoff', basePrice: 120, category: 'Rohstoff', marketSensitivity: 0.04 },
  { id: 'ore', name: 'Seltene Erden', basePrice: 180, category: 'Rohstoff', marketSensitivity: 0.03 },
  { id: 'synthBio', name: 'Synth-Bio Nahrung', basePrice: 320, category: 'Veredelt', recipe: { he3: 1, ore: 1 }, marketSensitivity: 0.05 },
  { id: 'synthWorkers', name: 'Synth-Workers', basePrice: 650, category: 'Hightech', recipe: { ore: 2, synthBio: 1 }, marketSensitivity: 0.06 },
];

// ============================================================
// Fugger-Stil Warenverteilung (Handelszertifikate)
// ============================================================

export const TRADE_TIERS = {
  I: { name: 'Handelszertifikat I', label: 'Grundwaren', color: 'text-slate-300' },
  II: { name: 'Handelszertifikat II', label: 'Mittelstufe', color: 'text-amber-300' },
  III: { name: 'Handelszertifikat III', label: 'Luxus- & RÃ¼stungsgÃ¼ter', color: 'text-rose-300' },
};

export const TRADE_GOODS: TradeGood[] = [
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
  { id: 'pfeffer', name: 'Pfeffer', tier: 'III', category: 'GewÃ¼rz', basePrice: 100, marketSensitivity: 0.03 },
  { id: 'waffen', name: 'Waffen', tier: 'III', category: 'RÃ¼stungsgut', basePrice: 150, marketSensitivity: 0.02 },
];

export const PRODUCTION_GOODS: ProductionGood[] = [
  { id: 'korn', name: 'Synth-Korn', icon: 'ðŸŒ¾', basePrice: 6, baseRate: 0.8, idealRatio: 8 },
  { id: 'garn', name: 'Polymer-Garn', icon: 'ðŸ§µ', basePrice: 7, baseRate: 0.7, idealRatio: 7 },
  { id: 'fleisch', name: 'Synth-Fleisch', icon: 'ðŸ¥©', basePrice: 12, baseRate: 0.5, idealRatio: 5 },
  { id: 'chem', name: 'Chem-Kanister', icon: 'ðŸ§ª', basePrice: 13, baseRate: 0.45, idealRatio: 4 },
  { id: 'chips', name: 'Mikrochips', icon: 'ðŸ’¾', basePrice: 19, baseRate: 0.35, idealRatio: 3 },
  { id: 'kyber', name: 'Kybernetik', icon: 'ðŸ¦¾', basePrice: 23, baseRate: 0.25, idealRatio: 2 },
];