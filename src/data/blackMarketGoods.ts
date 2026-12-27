/* ------------------------------------------------------------------ */
/*  Black Market – Illegale Waren (separate Liste, kein normaler Markt) */
/* ------------------------------------------------------------------ */

export interface BlackMarketGood {
  id: string;
  name: string;
  basePrice: number;
  category: string;
  /** Basiswahrscheinlichkeit (0–1) bei jedem Kauf/Verkauf entdeckt zu werden */
  risk: number;
  /** Beschreibung des Risikos */
  riskDesc: string;
}

export const BLACK_MARKET_GOODS: BlackMarketGood[] = [
  {
    id: 'replicants',
    name: 'Replikanten (illegal)',
    basePrice: 8000,
    category: 'Bio-Tech',
    risk: 0.35,
    riskDesc: 'Hohe Polizeipräsenz bei Transport',
  },
  {
    id: 'bioTech',
    name: 'Geschmuggelte Bio-Tech',
    basePrice: 12000,
    category: 'Hightech',
    risk: 0.25,
    riskDesc: 'Zollfahndung scannt Frachträume',
  },
  {
    id: 'blackChips',
    name: 'Schwarze Chips (KI-Kerne)',
    basePrice: 25000,
    category: 'Illegal Tech',
    risk: 0.45,
    riskDesc: 'Konzern-Sicherheit fahndet aktiv',
  },
  {
    id: 'weapons',
    name: 'Schweres Waffenarsenal',
    basePrice: 18000,
    category: 'Waffen',
    risk: 0.4,
    riskDesc: 'Militärpatrouillen kontrollieren Docks',
  },
  {
    id: 'forbiddenData',
    name: 'Gestohlene Konzern-Daten',
    basePrice: 40000,
    category: 'Information',
    risk: 0.5,
    riskDesc: 'ConSec überwacht Datenströme',
  },
];

export const getBlackMarketPrice = (
  good: BlackMarketGood,
  suspicion: number,
): number => {
  // Je höher die Suspicion, desto teurer die Ware (Risikoaufschlag)
  const suspicionMultiplier = 1 + suspicion * 0.02;
  return Math.round(good.basePrice * suspicionMultiplier);
};

/* ------------------------------------------------------------------ */
/*  Black Market – Front-Tarnung & Exposure                           */
/* ------------------------------------------------------------------ */

/**
 * Konfiguration der Tarn-Identität des Schwarzmarkts.
 * Im Gebäude-Menü wird nur der frontName angezeigt; der echte Name
 * wird erst beim Betreten der BlackMarket-Komponente enthüllt.
 */
export interface BlackMarketFront {
  id: 'blackmarket';
  /** Tarnname, der im Gebäude-Menü angezeigt wird */
  frontName: string;
  /** Kategorie des Tarnbetriebs */
  frontCategory: string;
  /** Echter Name, der erst beim Betreten enthüllt wird */
  realName: string;
}

export const BLACK_MARKET_FRONT: BlackMarketFront = {
  id: 'blackmarket',
  frontName: 'Altstoffhandel Kowalski',
  frontCategory: 'Gebrauchtwarenhandel',
  realName: 'Schwarzer Markt',
};

/** Exposure-Erhöhung pro Kauf/Verkauf am Schwarzmarkt */
export const BLACK_MARKET_EXPOSURE_PER_TRADE = 4;
/** Schwellenwert ab dem der Markt von der Polizei geräumt wird */
export const BLACK_MARKET_EXPOSURE_THRESHOLD = 40;
/** Anzahl Turns, für die der Markt nach einer Razzia geschlossen bleibt */
export const BLACK_MARKET_CLOSED_TURNS = 5;