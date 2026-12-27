export interface Good {
  id: string;
  name: string;
  basePrice: number;
  category: string;
  marketSensitivity: number;
  tier?: 'I' | 'II' | 'III';
  recipe?: Record<string, number>;
}

export interface ProductionGood {
  id: string;
  name: string;
  icon: string;
  basePrice: number;
  baseRate: number;
  idealRatio: number;
}

export interface TradeGood {
  id: string;
  name: string;
  tier: 'I' | 'II' | 'III';
  category: string;
  basePrice: number;
  marketSensitivity: number;
}