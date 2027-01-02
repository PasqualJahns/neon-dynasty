interface GameState {
  turn: number;
  logs: string[];
  locationId: string;
}

interface Props {
  gameState: GameState;
  updateState: (updater: any) => void;
}

export function TestMenu({ gameState, updateState }: Props) {
  const { locationId } = gameState;

  const handleBuildModule = () => {
    updateState((prev) => ({
      logs: [
        `[Monat ${prev.turn]} Wohnmodul auf ${locationId] gebaut`,
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  return <div />;
}