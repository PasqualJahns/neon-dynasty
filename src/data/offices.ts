import { Office } from '../types/game';

export const OFFICES: Office[] = [
  { id: 0, title: 'Freier Frachtpilot', cost: 0, perk: 'Keine Boni' },
  { id: 1, title: 'Sektor-Inspektor', cost: 15000, perk: '-10% Zoll & Hafensteuern' },
  { id: 2, title: 'Zoll-Kommissar', cost: 45000, perk: '+15% Handelsspanne' },
  { id: 3, title: 'Direktor der Bio-Polizei', cost: 120000, perk: 'ImmunitÃ¤t gegen Razzien' },
  { id: 4, title: 'Oberster Konzern-Gouverneur', cost: 300000, perk: 'System-Monopol & Sieg' },
];