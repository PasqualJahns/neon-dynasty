export type StockId = 'tyrell' | 'wallace' | 'underworld' | 'citizen';

export interface Stock {
  id: StockId;
  name: string;
  description: string;
  basePrice: number;
  volatility: number; // 0.01 = 1% pro Turn
  faction: 'tyrell' | 'wallace' | 'underworld' | 'police' | 'citizens';
}

export const STOCKS: Stock[] = [
  {
    id: 'tyrell',
    name: 'Tyrell Corporation',
    description: 'Bioengineering und Replicant-Produktion.',
    basePrice: 100,
    volatility: 0.04,
    faction: 'tyrell',
  },
  {
    id: 'wallace',
    name: 'Wallace Corp',
    description: 'Neuere Replicant-Generation, Weltraumkolonisation.',
    basePrice: 120,
    volatility: 0.05,
    faction: 'wallace',
  },
  {
    id: 'underworld',
    name: 'Underworld Syndicate',
    description: 'Illegale Waren, Schwarzmarkt, verdeckte Operationen.',
    basePrice: 40,
    volatility: 0.10,
    faction: 'underworld',
  },
  {
    id: 'citizen',
    name: 'Citizen Trust',
    description: 'Zivilbank und Konsumgüter, stabiler Wert.',
    basePrice: 80,
    volatility: 0.02,
    faction: 'citizens',
  },
];

export const getStockById = (id: StockId): Stock | undefined => {
  return STOCKS.find((s) => s.id === id);
};