import { GameState, TutorialStep } from '../types/game';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Willkommen, CEO',
    text: 'Du bist neu im interstellaren Handel. Dein Ziel: Baue ein Handelsimperium auf und werde Oberster Konzern-Gouverneur.\n\nDie Tabs unten fÃ¼hren dich zu Sternenkarte, Handel, Fabriken, Dynasty, Ã„mtern und Bank. Dein aktueller Standort ist Earth (L.A.).',
    hint: 'Schau dir zuerst die Sternenkarte an.',
  },
  {
    id: 'travel',
    title: 'Reisen zwischen Kolonien',
    text: 'Klicke auf der Sternenkarte auf einen verbundenen (cyan) Marker, um zu reisen. Jeder Flug kostet Treibstoff und erhÃ¶ht den Monat.\n\nDein erstes Ziel: **Luna** â€“ ein sicherer Umschlagplatz im Erdorbit.',
    hint: 'Fliege zu Luna.',
    check: (state: GameState) => state.locationId === 'luna',
  },
  {
    id: 'buy',
    title: 'Waren kaufen',
    text: 'Auf der HandelsbÃ¶rse siehst du Preise und verfÃ¼gbare Waren. Klicke â€ž+1 Kaufenâ€œ, um Fracht an Bord zu nehmen.\n\nKaufe auf Luna **He-3 Treibstoff** â€“ er ist dort gÃ¼nstig und auf anderen Kolonien wertvoller.',
    hint: 'Kaufe 1x He-3 auf Luna.',
    check: (state: GameState) => state.locationId === 'luna' && (state.cargo.he3 || 0) > 0,
  },
  {
    id: 'sell',
    title: 'Waren verkaufen',
    text: 'Verkaufe Waren dort, wo der Preis hÃ¶her ist. Beachte: Deine eigenen VerkÃ¤ufe drÃ¼cken den lokalen Preis (MarktsÃ¤ttigung).\n\nFliege zu einer anderen Kolonie und verkaufe dein He-3 mit Gewinn.',
    hint: 'Verkaufe He-3 auf einer anderen Kolonie.',
    check: (state: GameState) => state.locationId !== 'luna',
  },
  {
    id: 'factory',
    title: 'Produktionsanlage bauen',
    text: 'Baue Fabriken auf Kolonien, um Waren selbst zu produzieren. Eine Fabrik kostet 12.000 CR und produziert automatisch bei deiner Ankunft.\n\nBaue auf der aktuellen Kolonie eine **Synth-Bio** oder **Synth-Worker** Fabrik.',
    hint: 'Baue eine Fabrik.',
    check: (state: GameState) => Object.keys(state.factories || {}).length > 0,
  },
  {
    id: 'depot',
    title: 'Lagerhaus & Depot',
    text: 'Lagere Waren auf Kolonien zwischen, statt alles im Schiff zu transportieren. Ein Depot kostet 8.000 CR und bietet 25 LagerplÃ¤tze pro Stufe.\n\nBaue ein Depot auf der aktuellen Kolonie und lagere etwas ein.',
    hint: 'Baue ein Depot oder lagere eine Ware ein.',
    check: (state: GameState) => (state.depotLevels?.[state.locationId] || 0) > 0 || Object.keys(state.depots?.[state.locationId] || {}).length > 0,
  },
  {
    id: 'done',
    title: 'Du bist bereit!',
    text: 'Du kennst nun alle Grundlagen: Reisen, Handel mit dynamischen Preisen, Fabriken und Depots.\n\nViel Erfolg beim Aufbau deiner Neon-Dynastie im All!',
    hint: '',
    final: true,
  },
];