import { useMemo, useState, useEffect } from 'react';
import {
  PRODUCTION_GOODS,
  PRODUCTION_DEFAULT_REPLICANTS,
  PRODUCTION_DEFAULT_SECTORS,
  REPLICANT_WAGE,
  SECTOR_COST,
  QUARTER_MONTHS,
  processYearEnd,
} from '../../data/gameData';
import { GameState, ProductionGood } from '../../types/game';
import { sound } from '../../utils/soundEngine';

export interface UseProductionProps {
  gameState: GameState;
  updateState: (updater: (prev: GameState) => Partial<GameState>) => void;
  currentColonyId: string | null;
  COLONIES: any[];
  officeIdx: number;
}

export const useProduction = ({
  gameState,
  updateState,
  currentColonyId,
  COLONIES,
  officeIdx,
}: UseProductionProps) => {
  const { credits, cargo, turn, year, production, productionPrices } = gameState;
  const [selectedGoodId, setSelectedGoodId] = useState<string>('korn');
  const [sellTargetColony, setSellTargetColony] = useState<string | null>(null);
  const [sellAmount, setSellAmount] = useState<number>(1);

  const settings = useMemo(() => {
    const out: Record<string, { replicants: number; sectors: number; price: number }> = {};
    PRODUCTION_GOODS.forEach((good: ProductionGood) => {
      const cur = (production || {})[good.id];
      out[good.id] = {
        replicants:
          cur && cur.replicants !== undefined ? cur.replicants : (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id],
        sectors: cur && cur.sectors !== undefined ? cur.sectors : (PRODUCTION_DEFAULT_SECTORS as any)[good.id],
        price:
          productionPrices && productionPrices[good.id] !== undefined
            ? productionPrices[good.id]
            : good.basePrice,
      };
    });
    return out;
  }, [production, productionPrices]);

  const selected = PRODUCTION_GOODS.find((good: ProductionGood) => good.id === selectedGoodId);
  const cfg = settings[selectedGoodId];
  const [localReplicants, setLocalReplicants] = useState<number>(cfg?.replicants || 0);
  const [localSektoren, setLocalSektoren] = useState<number>(cfg?.sectors || 0);

  useEffect(() => {
    setLocalReplicants(cfg?.replicants || 0);
    setLocalSektoren(cfg?.sectors || 0);
  }, [selectedGoodId, cfg]);
  const currentColony = COLONIES.find((c: any) => c.id === currentColonyId);

  const officeBonusMap: Record<number, number> = { 0: 1.00, 1: 1.05, 2: 1.10, 3: 1.15, 4: 1.20 };
  const officeBonus = officeBonusMap[officeIdx] ?? 1.00;

  const calculateProduction = (
    good: ProductionGood,
    replicants: number,
    sectors: number,
    colonyBonus: number = 1.0,
    officeBonus: number = 1.0,
  ): { utilization: number; producedUnits: number; producedUnitsRaw: number; operatingCost: number; wageCost: number; sectorCost: number } => {
    const idealRatio = good.idealRatio ?? 10;
    const maxCapacity = sectors * idealRatio;
    const effectiveWorkers = Math.min(replicants, maxCapacity);
    const utilization = maxCapacity > 0 ? Math.round((effectiveWorkers / maxCapacity) * 100) : 0;
    const producedUnitsRaw = Math.floor(effectiveWorkers * good.baseRate);
    const producedUnits = Math.floor(producedUnitsRaw * colonyBonus * officeBonus);
    const wageCost = replicants * REPLICANT_WAGE;
    const sectorCost = sectors * SECTOR_COST;
    const operatingCost = wageCost + sectorCost;
    return { utilization, producedUnits, producedUnitsRaw, operatingCost, wageCost, sectorCost };
  };

  const colonyBonus = selected && currentColony ? (currentColony.mainProduction || []).includes(selected.icon) ? 1.25 : 1.0 : 1.0;

  const { utilization, producedUnits, producedUnitsRaw, operatingCost, wageCost, sectorCost } = calculateProduction(
    selected!,
    cfg.replicants,
    cfg.sectors,
    colonyBonus,
    officeBonus,
  );

  const month = ((turn - 1) % 12) + 1;
  const quarter = Math.ceil(month / 3);

  const activeProductionCount = Object.values(production || {}).filter(
    (p: any) => (p.replicants || 0) > 0 || (p.sectors || 0) > 0,
  ).length;
  const productionLimitReached = activeProductionCount >= 2;

  const cargoUsed = Object.values(cargo || {}).reduce((a: number, b: number) => a + b, 0);
  const cargoCap = gameState.cargoCap || 50;
  const cargoFree = Math.max(0, cargoCap - cargoUsed);

  const allRows = useMemo(() => {
    return PRODUCTION_GOODS.map((good: ProductionGood) => {
      const cur = (production || {})[good.id];
      const repl = cur?.replicants !== undefined ? cur.replicants : (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id] || 0;
      const sec = cur?.sectors !== undefined ? cur.sectors : (PRODUCTION_DEFAULT_SECTORS as any)[good.id] || 0;
      return { repl, sec, idealRatio: good.idealRatio ?? 10 };
    });
  }, [production]);

  const totalSektoren = allRows.reduce((a, b) => a + b.sec, 0);
  const totalReplikanten = allRows.reduce((a, b) => a + b.repl, 0);

  const totalOptimalSektoren = allRows.reduce((a, { repl, idealRatio }) => a + Math.ceil(repl / idealRatio), 0);
  const totalOptimalReplikanten = allRows.reduce((a, { sec, idealRatio }) => a + sec * idealRatio, 0);
  const updateProductionSettings = (id: string, patch: Partial<{ replicants: number; sectors: number }>) => {
    updateState((prev: GameState) => {
      const nextProduction = { ...(prev.production || {}) };
      nextProduction[id] = { ...(nextProduction[id] || {}), ...patch };
      return { ...prev, production: nextProduction };
    });
  };

  const handleNextTurn = () => {
    updateState((prev: GameState) => {
      const nextTurn = prev.turn + QUARTER_MONTHS;
      const crossedYear = Math.floor((prev.turn - 1) / 12) !== Math.floor((nextTurn - 1) / 12);
      const nextProduction = { ...(prev.production || {}) };
      const nextPrices = { ...(prev.productionPrices || {}) };
      let nextCredits = prev.credits;
      const nextCargo = { ...prev.cargo };
      let totalCosts = 0;
      const summary: string[] = [];
      let producedAny = false;

      if (!crossedYear) {
        PRODUCTION_GOODS.forEach((good: ProductionGood) => {
          const cur =
            nextProduction[good.id] || {
              replicants: (PRODUCTION_DEFAULT_REPLICANTS as any)[good.id],
              sectors: (PRODUCTION_DEFAULT_SECTORS as any)[good.id],
            };
          const maxCapacity = cur.sectors * (good.idealRatio ?? 10);
          const effectiveWorkers = Math.min(cur.replicants, maxCapacity);
          const unitsRaw = Math.floor(effectiveWorkers * good.baseRate);

          const goodColonyBonus = currentColony
            ? (currentColony.mainProduction || []).includes(good.icon)
              ? 1.25
              : 1.0
            : 1.0;
          const goodOfficeBonus = officeBonusMap[officeIdx] ?? 1.00;

          const units = Math.floor(unitsRaw * goodColonyBonus * goodOfficeBonus);
          const cost = cur.replicants * REPLICANT_WAGE + cur.sectors * SECTOR_COST;
          totalCosts += cost;
          if (units > 0) {
            producedAny = true;
            const used = Object.values(nextCargo).reduce((a: number, b: number) => a + b, 0);
            const space = Math.max(0, prev.cargoCap - used);
            const add = Math.min(units, space);
            nextCargo[good.id] = (nextCargo[good.id] || 0) + add;
            summary.push(`+${add} ${good.name}`);
          }
          const delta = Math.floor(Math.random() * 5) - 2;
          nextPrices[good.id] = Math.max(3, (nextPrices[good.id] || good.basePrice) + delta);
        });
      }

      if (nextCredits < totalCosts) {
        const err = `Betriebskosten von ${totalCosts.toLocaleString('de-DE')} CR nicht deckbar – Produktion ausgesetzt.`;
        sound.playError();
        return {
          ...prev,
          logs: [`[Monat ${prev.turn}] ${err}`, ...prev.logs.slice(0, 14)],
        };
      }
      nextCredits -= totalCosts;
      let next = {
        ...prev,
        credits: nextCredits,
        cargo: nextCargo,
        production: nextProduction,
        productionPrices: nextPrices,
        turn: nextTurn,
      };
      let msg = `Quartal abgeschlossen: ${producedAny ? summary.join(', ') : 'Keine Produktion'} | Betriebskosten: –${totalCosts.toLocaleString('de-DE')} CR.`;
      if (crossedYear) {
        next = processYearEnd(next);
        msg += ' Neues Jahr angebrochen.';
      }
      next = {
        ...next,
        logs: [`[Monat ${prev.turn}] ${msg}`, ...next.logs.slice(0, 14)],
      };
      sound.playSuccess();
      return next;
    });
  };

  const facilityMap: Record<string, { singular: string; plural: string; worker: string; workerPlural: string }> = {
    korn: { singular: 'Agro-Dome', plural: 'Agro-Domes', worker: 'Agro-Techniker', workerPlural: 'Agro-Techniker' },
    garn: { singular: 'Synthese-Linie', plural: 'Synthese-Linien', worker: 'Polymer-Techniker', workerPlural: 'Polymer-Techniker' },
    fleisch: { singular: 'Bioreaktor', plural: 'Bioreaktoren', worker: 'Proteintechniker', workerPlural: 'Proteintechniker' },
    chem: { singular: 'Raffinerie', plural: 'Raffinerien', worker: 'Chemie-Ingenieur', workerPlural: 'Chemie-Ingenieure' },
    chips: { singular: 'Reinraum', plural: 'Reinräume', worker: 'Halbleiter-Techniker', workerPlural: 'Halbleiter-Techniker' },
    kyber: { singular: 'Neural-Labor', plural: 'Neural-Labore', worker: 'Kybernetiker', workerPlural: 'Kybernetiker' },
  };
  const facility = facilityMap[selected?.id || 'korn'] ?? { singular: 'Modul', plural: 'Module', worker: 'Einheit', workerPlural: 'Einheiten' };

  return {
    credits,
    cargo,
    turn,
    year,
    production,
    productionPrices,
    selectedGoodId,
    setSelectedGoodId,
    sellTargetColony,
    setSellTargetColony,
    sellAmount,
    setSellAmount,
    settings,
    selected,
    cfg,
    localReplicants,
    setLocalReplicants,
    localSektoren,
    setLocalSektoren,
    calculateProduction,
    currentColony,
    officeBonus,
    utilization,
    producedUnits,
    producedUnitsRaw,
    operatingCost,
    wageCost,
    sectorCost,
    month,
    quarter,
    activeProductionCount,
    productionLimitReached,
    cargoUsed,
    cargoCap,
    cargoFree,
    allRows,
    totalSektoren,
    totalReplikanten,
    totalOptimalSektoren,
    totalOptimalReplikanten,
    updateProductionSettings,
    handleNextTurn,
    facility,
  };
};