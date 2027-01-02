interface GameState {
  turn: number;
  logs: string[];
  locationId: string;
}

interface Props {
  gameState: GameState;
  updateState: (updater: any) => void;
}

const handleBuildModule = (gameState: GameState, updateState: (updater: any) => void) => {
  const { locationId } = gameState;
  updateState((prev) => ({
    logs: [
      `[Monat ${prev.turn]} Wohnmodul auf ${locationId] gebaut`,
    ],
  }));
};