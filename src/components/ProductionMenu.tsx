import { useProduction } from './production/useProduction';
import { ProductionGoodGrid } from './production/ProductionGoodGrid';
import { ProductionSettingsPanel } from './production/ProductionSettingsPanel';
import { ProductionFactorsPanel } from './production/ProductionFactorsPanel';
import { RemoteSalePanel } from './production/RemoteSalePanel';
import { sound } from '../utils/soundEngine';
import { ProductionMenuProps } from '../types/game';
import { MAX_REPLICANTS, MAX_SECTORS } from '../data/gameData';

const fmtCredits = (value: number): string => `${value.toLocaleString('de-DE')} CR`;

export default function ProductionMenu({
  gameState,
  updateState,
  handleSellToColony,
  COLONIES,
  setActiveBuilding,
  setSelectedColonyId,
}: ProductionMenuProps) {
  const {
    credits, cargo, year,
    selectedGoodId, setSelectedGoodId,
    sellTargetColony, setSellTargetColony,
    sellAmount, setSellAmount,
    settings, selected, cfg,
    localReplicants, setLocalReplicants,
    localSektoren, setLocalSektoren,
    currentColony, officeBonus,
    utilization, producedUnits, producedUnitsRaw, operatingCost, wageCost, sectorCost,
    quarter,
    activeProductionCount, productionLimitReached,
    cargoCap, cargoFree,
    totalSektoren, totalReplikanten,
    totalOptimalSektoren, totalOptimalReplikanten,
    updateProductionSettings,
    handleNextTurn,
    facility,
  } = useProduction({
    gameState,
    updateState,
    currentColonyId: gameState.locationId,
    COLONIES: COLONIES || [],
    officeIdx: gameState.officeIdx,
  });

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-cyan-500/30 space-y-0">
      <div className="absolute inset-0 bg-[#2a1f10]/10 pointer-events-none" />
      <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/60" />
      <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500/60" />
      <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500/60" />
      <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500/60" />
      <div className="relative z-10 p-3 md:p-4 text-[#3a2e1e] space-y-4">
        <header className="flex flex-wrap justify-between items-center gap-3 mb-3">
          <button
            onClick={() => {
              setActiveBuilding?.(null);
              setSelectedColonyId?.(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
            title="Zurück zur Sternenkarte"
          >
            Zurück zur Sternenkarte
          </button>
          <div className="font-bold text-cyan-400">{fmtCredits(credits)}</div>
          <div className="text-xs font-bold text-slate-500 uppercase">
            Bürger · {(COLONIES as any[])[gameState.officeIdx]?.title || 'ohne Rang'}
          </div>
          <div className="text-xs font-bold text-cyan-400 uppercase">
            {currentColony?.name || 'Unbekannt'} · Q{quarter} A.D. {year}
          </div>
        </header>

        <ProductionGoodGrid
          goods={Object.values(settings).length > 0 ? [
            { id: 'korn', name: 'Synth-Korn', icon: 'ðŸŒ¾', basePrice: 6, baseRate: 0.8, idealRatio: 8 },
            { id: 'garn', name: 'Polymer-Garn', icon: 'ðŸ§µ', basePrice: 7, baseRate: 0.7, idealRatio: 7 },
            { id: 'fleisch', name: 'Synth-Fleisch', icon: 'ðŸ¥©', basePrice: 12, baseRate: 0.5, idealRatio: 5 },
            { id: 'chem', name: 'Chem-Kanister', icon: 'ðŸ§ª', basePrice: 13, baseRate: 0.45, idealRatio: 4 },
            { id: 'chips', name: 'Mikrochips', icon: 'ðŸ’¾', basePrice: 19, baseRate: 0.35, idealRatio: 3 },
            { id: 'kyber', name: 'Kybernetik', icon: 'ðŸ¦¾', basePrice: 23, baseRate: 0.25, idealRatio: 2 },
          ] : []}
          settings={settings}
          cargo={cargo}
          selectedGoodId={selectedGoodId}
          currentColony={currentColony}
          officeBonus={officeBonus}
          onSelect={setSelectedGoodId}
        />

        <ProductionSettingsPanel
          selected={selected}
          localReplicants={localReplicants}
          localSektoren={localSektoren}
          setLocalReplicants={setLocalReplicants}
          setLocalSektoren={setLocalSektoren}
          updateProductionSettings={updateProductionSettings}
          selectedGoodId={selectedGoodId}
          utilization={utilization}
          producedUnits={producedUnits}
          producedUnitsRaw={producedUnitsRaw}
          operatingCost={operatingCost}
          wageCost={wageCost}
          sectorCost={sectorCost}
          MAX_REPLICANTS={MAX_REPLICANTS}
          MAX_SECTORS={MAX_SECTORS}
        />

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ProductionFactorsPanel
            selected={selected}
            cfg={cfg}
            currentColony={currentColony}
            colonyBonus={selected && currentColony ? (currentColony.mainProduction || []).includes(selected.icon) ? 1.25 : 1.0 : 1.0}
            officeBonus={officeBonus}
            cargoFree={cargoFree}
            cargoCap={cargoCap}
            productionLimitReached={productionLimitReached}
            activeProductionCount={activeProductionCount}
            totalSektoren={totalSektoren}
            totalReplikanten={totalReplikanten}
            totalOptimalSektoren={totalOptimalSektoren}
            totalOptimalReplikanten={totalOptimalReplikanten}
            facility={facility}
            utilization={utilization}
          />
          <RemoteSalePanel
            sellTargetColony={sellTargetColony}
            setSellTargetColony={setSellTargetColony}
            sellAmount={sellAmount}
            setSellAmount={setSellAmount}
            selected={selected}
            cargo={cargo}
            selectedGoodId={selectedGoodId}
            COLONIES={COLONIES || []}
            handleSellToColony={handleSellToColony}
            sound={sound}
          />
        </section>

        <button
          onClick={handleNextTurn}
          className="w-full py-3 font-black text-[10px] uppercase tracking-widest rounded shadow transition-all bg-cyan-600/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/30 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] cursor-pointer"
        >
          Nächstes Quartal produzieren
        </button>
      </div>
    </div>
  );
}

