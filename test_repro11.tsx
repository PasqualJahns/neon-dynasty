interface GameState {
  turn: number;
  logs: string[];
  locationId: string;
}

const { locationId } = { turn: 1, logs: [], locationId: 'test' } as unknown as GameState;
const prev = { turn: 1, logs: [] } as unknown as GameState;

const result = {
  logs: [
    `[Monat ${prev.turn]} Wohnmodul auf ${locationId] gebaut`,
  ],
};