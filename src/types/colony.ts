export interface Colony {
  id: string;
  name: string;
  x: number;
  y: number;
  risk: string;
  desc: string;
  modifiers: Record<string, number>;
  connections: string[];
  population: number;
  wealth: number;
  taxRate: string;
  wageLevel: string;
  disaster: string;
  mainProduction: string[];
  desiredGoods: string[];
  buyCost: number;
}