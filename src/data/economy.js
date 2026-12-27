export const DEPOT_COST = 8000;
export const DEPOT_UPGRADE_COST = 5000;
export const DEPOT_BASE_CAPACITY = 25;
export const DEPOT_CAPACITY_PER_LEVEL = 25;

export const YEAR_END_MONTH = 12;
export const START_YEAR = 2147;
export const CREW_WAGE_YEARLY = 1000;
export const FACTORY_MAINTENANCE_YEARLY = 2500;
export const CEO_MAX_AGE = 75;

export const AI_RIVALS = [
  { id: 'vance', name: 'Vance Syndicate', credits: 50000, location: 'mars', reputation: 65 },
  { id: 'kestrel', name: 'Kestrel Bio-Corp', credits: 65000, location: 'elysium', reputation: 72 },
  { id: 'mori', name: 'Mori Heavy Ind.', credits: 45000, location: 'kronos', reputation: 58 },
];

export const NOIR_EVENTS = [
  {
    id: 'pirates',
    title: 'Piraten-Hinterhalt im Asteroidenschatten',
    text: 'Bewaffnete Plünderer blockieren den Hyperraum-Korridor und fordern Wegzoll.',
    choices: [
      { label: 'Schutzgeld zahlen (-2.500 CR)', creditDelta: -2500, repDelta: 0, log: 'Du hast die Piraten bezahlt und passierst unbehelligt.' },
      { label: 'Durchbruch wagen (50% Risiko)', risk: true, winCredits: 1500, loseCredits: -6000, logWin: 'Flucht geglückt! Du konntest sogar Treibstoff bergen.', logLose: 'Treffer am Frachtraum! Reparaturen kosten 6.000 CR.' },
    ],
  },
  {
    id: 'raid',
    title: 'Razzia der Bio-Polizei',
    text: 'Ein Einsatzkommando durchsucht dein Schiff nach unregistrierter Tech.',
    choices: [
      { label: 'Beamten bestechen (-3.000 CR)', creditDelta: -3000, repDelta: -2, log: 'Credits wechseln den Besitzer. Die Akte verschwindet.' },
      { label: 'Offizielle Prüfung zulassen', creditDelta: -1000, repDelta: 5, log: 'Strafzoll wegen Papierkram (-1.000 CR), aber dein Ruf steigt.' },
    ],
  },
  {
    id: 'smuggler',
    title: 'Geheimnisvoller Informant in der Neon-Bar',
    text: 'Ein Kurier bietet gestohlene Konzern-Daten zum Spottpreis an.',
    choices: [
      { label: 'Daten kaufen (-4.000 CR)', risk: true, winCredits: 11000, loseCredits: -4000, logWin: 'Jackpot! Der Weiterverkauf bringt 11.000 CR Gewinn.', logLose: 'Die Daten waren verschlüsselt und wertlos.' },
      { label: 'Angebot ignorieren', creditDelta: 0, repDelta: 1, log: 'Du gehst kein Risiko ein.' },
    ],
  },
];

export const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    title: 'Willkommen, CEO',
    text: 'Du bist neu im interstellaren Handel. Dein Ziel: Baue ein Handelsimperium auf und werde Oberster Konzern-Gouverneur.\n\nDie Tabs unten führen dich zu Sternenkarte, Handel, Fabriken, Dynasty, Ämtern und Bank. Dein aktueller Standort ist Earth (L.A.).',
    hint: 'Schau dir zuerst die Sternenkarte an.',
  },
  {
    id: 'travel',
    title: 'Reisen zwischen Kolonien',
    text: 'Klicke auf der Sternenkarte auf einen verbundenen (cyan) Marker, um zu reisen. Jeder Flug kostet Treibstoff und erhöht den Monat.\n\nDein erstes Ziel: **Luna** – ein sicherer Umschlagplatz im Erdorbit.',
    hint: 'Fliege zu Luna.',
    check: (state) => state.locationId === 'luna',
  },
  {
    id: 'buy',
    title: 'Waren kaufen',
    text: 'Auf der Handelsbörse siehst du Preise und verfügbare Waren. Klicke „+1 Kaufen“, um Fracht an Bord zu nehmen.\n\nKaufe auf Luna **He-3 Treibstoff** – er ist dort günstig und auf anderen Kolonien wertvoller.',
    hint: 'Kaufe 1x He-3 auf Luna.',
    check: (state) => state.locationId === 'luna' && (state.cargo.he3 || 0) > 0,
  },
  {
    id: 'sell',
    title: 'Waren verkaufen',
    text: 'Verkaufe Waren dort, wo der Preis höher ist. Beachte: Deine eigenen Verkäufe drücken den lokalen Preis (Marktsättigung).\n\nFliege zu einer anderen Kolonie und verkaufe dein He-3 mit Gewinn.',
    hint: 'Verkaufe He-3 auf einer anderen Kolonie.',
    check: (state) => state.locationId !== 'luna',
  },
  {
    id: 'factory',
    title: 'Produktionsanlage bauen',
    text: 'Baue Fabriken auf Kolonien, um Waren selbst zu produzieren. Eine Fabrik kostet 12.000 CR und produziert automatisch bei deiner Ankunft.\n\nBaue auf der aktuellen Kolonie eine **Synth-Bio** oder **Synth-Worker** Fabrik.',
    hint: 'Baue eine Fabrik.',
    check: (state) => Object.keys(state.factories || {}).length > 0,
  },
  {
    id: 'depot',
    title: 'Lagerhaus & Depot',
    text: 'Lagere Waren auf Kolonien zwischen, statt alles im Schiff zu transportieren. Ein Depot kostet 8.000 CR und bietet 25 Lagerplätze pro Stufe.\n\nBaue ein Depot auf der aktuellen Kolonie und lagere etwas ein.',
    hint: 'Baue ein Depot oder lagere eine Ware ein.',
    check: (state) => (state.depotLevels?.[state.locationId] || 0) > 0 || Object.keys(state.depots?.[state.locationId] || {}).length > 0,
  },
  {
    id: 'done',
    title: 'Du bist bereit!',
    text: 'Du kennst nun alle Grundlagen: Reisen, Handel mit dynamischen Preisen, Fabriken und Depots.\n\nViel Erfolg beim Aufbau deiner Neon-Dynastie im All!',
    hint: '',
    final: true,
  },
];