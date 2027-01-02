import React, { useState } from 'react';

interface GameState {
  credits: number;
  crew: number;
  turn: number;
  logs: string[];
  locationId: string;
  habitations: any[];
}

interface Props {
  gameState: GameState;
  updateState: (updater: any) => void;
  setActiveBuilding: (id: string | null) => void;
}

const HAB_MODULE_COST = 15000;

export function TestMenu({ gameState, updateState, setActiveBuilding }: Props) {
  const { credits, crew, habitations, locationId } = gameState;

  const handleBuildModule = () => {
    updateState((prev) => ({
      credits: prev.credits - HAB_MODULE_COST,
      habitations: prev.habitations.map((h: any) =>
        h.colonyId === locationId
          ? { ...h, modules: (h.modules || 0) + 1 }
          : h
      ),
      logs: [
        `[Monat ${prev.turn]} Wohnmodul auf ${locationId} gebaut`,
        ...prev.logs.slice(0, 14),
      ],
    }));
  };

  return <div>{credits}</div>;
}