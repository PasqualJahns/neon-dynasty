import { NoirEvent } from '../types/game';

export const NOIR_EVENTS: NoirEvent[] = [
  {
    id: 'pirates',
    title: 'Piraten-Hinterhalt im Asteroidenschatten',
    text: 'Bewaffnete PlÃ¼nderer blockieren den Hyperraum-Korridor und fordern Wegzoll.',
    choices: [
      { label: 'Schutzgeld zahlen (-2.500 CR)', creditDelta: -2500, repDelta: 0, log: 'Du hast die Piraten bezahlt und passierst unbehelligt.' },
      { label: 'Durchbruch wagen (50% Risiko)', risk: true, winCredits: 1500, loseCredits: -6000, logWin: 'Flucht geglÃ¼ckt! Du konntest sogar Treibstoff bergen.', logLose: 'Treffer am Frachtraum! Reparaturen kosten 6.000 CR.' },
    ],
  },
  {
    id: 'raid',
    title: 'Razzia der Bio-Polizei',
    text: 'Ein Einsatzkommando durchsucht dein Schiff nach unregistrierter Tech.',
    choices: [
      { label: 'Beamten bestechen (-3.000 CR)', creditDelta: -3000, repDelta: -2, log: 'Credits wechseln den Besitzer. Die Akte verschwindet.' },
      { label: 'Offizielle PrÃ¼fung zulassen', creditDelta: -1000, repDelta: 5, log: 'Strafzoll wegen Papierkram (-1.000 CR), aber dein Ruf steigt.' },
    ],
  },
  {
    id: 'smuggler',
    title: 'Geheimnisvoller Informant in der Neon-Bar',
    text: 'Ein Kurier bietet gestohlene Konzern-Daten zum Spottpreis an.',
    choices: [
      { label: 'Daten kaufen (-4.000 CR)', risk: true, winCredits: 11000, loseCredits: -4000, logWin: 'Jackpot! Der Weiterverkauf bringt 11.000 CR Gewinn.', logLose: 'Die Daten waren verschlÃ¼sselt und wertlos.' },
      { label: 'Angebot ignorieren', creditDelta: 0, repDelta: 1, log: 'Du gehst kein Risiko ein.' },
    ],
  },
  {
    id: 'transport_raid',
    title: 'Überfall während des Transports',
    text: 'Dein Schiff wurde unterwegs von Räubern überfallen!',
    choices: [
      {
        label: 'Kämpfen (ca. 50% Erfolg)',
        risk: true,
        winCredits: 0,
        loseCredits: -500,
        logWin: 'Du hast die Räuber abgewehrt. Die Ladung ist sicher.',
        logLose: 'Die Räuber haben einen Teil deiner Ladung gestohlen.',
      },
      {
        label: 'Fließen (ca. 70% Erfolg)',
        risk: true,
        winCredits: -200,
        loseCredits: -500,
        logWin: 'Du bist entkommen, aber Treibstoff wurde verbraucht.',
        logLose: 'Die Flucht ist gescheitert. Deine Ladung wurde geplündert.',
      },
      {
        label: 'Schutzgeld zahlen (-1.000 CR)',
        creditDelta: -1000,
        log: 'Die Räuber lassen dich ziehen. Die Ladung bleibt unangetastet.',
      },
    ],
  },
];