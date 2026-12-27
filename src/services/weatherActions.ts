import type { GameState } from '../types/state';

/* ------------------------------------------------------------------ */
/*  Blade Runner: Wetter-System                                       */
/* ------------------------------------------------------------------ */

export type WeatherType = 'clear' | 'acidRain' | 'smog' | 'darkness';

const WEATHER_NAMES: Record<WeatherType, string> = {
  clear: 'Klar',
  acidRain: 'Saurer Regen',
  smog: 'Smog',
  darkness: 'Dunkelheit',
};

const WEATHER_EFFECTS: Record<WeatherType, { travelRisk: number; heatChange: number; desc: string }> = {
  clear: { travelRisk: 0, heatChange: 0, desc: 'Keine Auswirkungen.' },
  acidRain: { travelRisk: 15, heatChange: -1, desc: 'Schäden an Fahrzeugen, erhöhtes Reiserisiko.' },
  smog: { travelRisk: 10, heatChange: -2, desc: 'Reduzierte Sichtbarkeit, niedrigerer Heat.' },
  darkness: { travelRisk: 20, heatChange: -3, desc: 'Hohe Tarnung für illegale Aktionen, erhöhtes Reiserisiko.' },
};

export function getWeatherName(type: WeatherType): string {
  return WEATHER_NAMES[type];
}

export function getWeatherEffects(type: WeatherType) {
  return WEATHER_EFFECTS[type];
}

/** Generiert neues Wetter basierend auf aktuellem State */
export function generateWeather(state: GameState): Partial<GameState> | null {
  const weights: Record<WeatherType, number> = {
    clear: 50,
    acidRain: 20,
    smog: 20,
    darkness: 10,
  };

  const roll = Math.random() * 100;
  let cumulative = 0;
  let selected: WeatherType = 'clear';

  for (const [type, weight] of Object.entries(weights)) {
    cumulative += weight;
    if (roll < cumulative) {
      selected = type as WeatherType;
      break;
    }
  }

  // Wetter dauert 3-7 Turns
  const turns = 3 + Math.floor(Math.random() * 5);

  const effects = WEATHER_EFFECTS[selected];
  const logs = [
    `🌦️ Wetterumschwung: ${getWeatherName(selected)} für ${turns} Turns. ${effects.desc}`,
    ...state.logs.slice(0, 14),
  ];

  return {
    weather: selected,
    weatherTurns: turns,
    heat: Math.max(0, (state.heat || 0) + effects.heatChange),
    logs,
  };
}

/** Verringert Wetter-Turns um 1, generiert neues Wetter bei 0 */
export function tickWeather(state: GameState): Partial<GameState> {
  if ((state.weatherTurns || 0) > 0) {
    return { weatherTurns: state.weatherTurns - 1 };
  }
  return generateWeather(state) ?? {};
}

/** Berechnet Reiserisiko basierend auf Wetter und Spinner-Stealth */
export function getTravelRisk(state: GameState): number {
  const effects = getWeatherEffects(state.weather as WeatherType);
  const stealthReduction = (state.spinnerUpgrades?.stealth || 0) * 0.5;
  return Math.max(0, effects.travelRisk - stealthReduction);
}