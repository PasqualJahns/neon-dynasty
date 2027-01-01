import { useState, useEffect } from 'react';
import { useGame } from './context/GameContext';
import { sound } from './utils/soundEngine';
import { Header } from './components/Header';
import { Starmap } from './components/Starmap';
import { ColonyScene } from './components/ColonyScene';
import ColonyInfoMenu from './components/ColonyInfoMenu';
import ProductionMenuShell from './components/ProductionMenuShell';
import SektorenMenu from './components/SektorenMenu';
import DockMenu from './components/DockMenu';
import TownHallMenu from './components/TownHallMenu';
import ExchangeMenu from './components/ExchangeMenu';
import BlackMarket from './components/BlackMarket';
import DepotMenu from './components/DepotMenu';
import BankMenu from './components/BankMenu';
import PoliticsMenu from './components/PoliticsMenu';
import DynastyMenu from './components/DynastyMenu';
import EmployeeMenu from './components/EmployeeMenu';
import VoightKampffMenu from './components/VoightKampffMenu';
import ReplicantHuntMenu from './components/ReplicantHuntMenu';
import { OffworldMenu } from './components/OffworldMenu';
import { CorporationEventMenu } from './components/CorporationEventMenu';
import AdvertisingMenu from './components/AdvertisingMenu';
import WeddingMenu from './components/WeddingMenu';
import CourtMenu from './components/CourtMenu';
import GerichtsTestScene from './components/GerichtsTestScene';
import { EventPanel } from './components/EventPanel';
import { MainMenu } from './components/MainMenu';
import StockMarket from './components/StockMarket';
import MissionMenu from './components/MissionMenu';
import VictoryScreen from './components/VictoryScreen';
import { Good } from './types/game';
import { ToastContainer } from './components/Toast';

export default function App() {
  const {
    gameState,
    colony,
    buy,
    resetGame,
    saveGame,
    loadGame,
    wait,
    waitMultipleTurns,
    activeEvent,
    corporationEvent,
    respondToEvent,
    dispatch,
  } = useGame();

  const [selectedColonyId, setSelectedColonyId] = useState<string | null>(
    gameState.locationId,
  );
  const [activeBuilding, setActiveBuilding] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState('Aktiv');
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(true);
  const [showOffworldMenu, setShowOffworldMenu] = useState(false);
  const [showCorporationEventMenu, setShowCorporationEventMenu] = useState(false);
  const [showGerichtsTest, setShowGerichtsTest] = useState(false);

  const handleSelectColony = (id: string) => {
    setSelectedColonyId(id);
    setActiveBuilding('production');
  };

  const handleBuy = (good: Good, amount: number = 1) => {
    buy(good, amount);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (!nextMuted) sound.playClick();
  };

  const toggleMusic = () => {
    const playing = sound.toggleBGM();
    setIsMusicOn(playing);
    if (playing && isMuted) {
      setIsMuted(false);
      sound.setMuted(false);
    }
  };

  useEffect(() => {
    setLastSaved('Gespeichert');
    setTimeout(() => setLastSaved('Aktiv'), 2000);
  }, [gameState]);

  useEffect(() => {
    if (corporationEvent && !showCorporationEventMenu) {
      setShowCorporationEventMenu(true);
    }
  }, [corporationEvent, showCorporationEventMenu]);


  const isInColony = selectedColonyId !== null;
  const currentColony = colony;

  return (
    <>
      {showMainMenu ? (
        <MainMenu
          onStartNewGame={() => {
            resetGame();
            setShowMainMenu(false);
          }}
          onLoadGame={() => {
            if (loadGame()) {
              setShowMainMenu(false);
            }
          }}
          onQuit={() => {
            window.close();
          }}
        />
      ) : (
        <div
          className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans bg-cover bg-center bg-fixed relative"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(2, 6, 23, 0.86), rgba(2, 6, 23, 0.94)), url('/starmap.jpg')`,
          }}
        >
          <div className="crt-overlay" />
          <div className="vignette" />
          <Header
            gameState={gameState}
            lastSaved={lastSaved}
            isMuted={isMuted}
            isMusicOn={isMusicOn}
            toggleMute={toggleMute}
            toggleMusic={toggleMusic}
            resetGame={resetGame}
            saveGame={saveGame}
            loadGame={loadGame}
            wait={wait}
            waitMultipleTurns={waitMultipleTurns}
            onOpenGerichtsTest={() => setShowGerichtsTest(true)}
          />
          {activeEvent && (
            <EventPanel
              event={activeEvent}
              onRespond={respondToEvent}
              onClose={() => {
                // Event ohne Entscheidung schließen – kein State-Change
                dispatch((prev) => ({ ...prev, activeEvent: null }));
              }}
            />
          )}

          <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-slate-950/80 backdrop-blur-lg border border-cyan-500/30 rounded-xl p-4">
              {!selectedColonyId && (
                <Starmap
                  gameState={gameState}
                  setSelectedColonyId={setSelectedColonyId}
                  handleSelectColony={handleSelectColony}
                />
              )}
              {selectedColonyId && !activeBuilding && (
                <ColonyScene
                  selectedColonyId={selectedColonyId}
                  setSelectedColonyId={setSelectedColonyId}
                  activeBuilding={activeBuilding}
                  setActiveBuilding={setActiveBuilding}
                  currentColony={currentColony}
                  mousePos={{ x: 0, y: 0 }}
                />
              )}
              {isInColony && activeBuilding && (
                <div className="space-y-6">
                  {activeBuilding === 'dock' && (
                    <DockMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'townhall' && (
                    <TownHallMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'exchange' && (
                    <ExchangeMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'depot' && (
                    <DepotMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'blackmarket' && (
                    <BlackMarket setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'bank' && (
                    <BankMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'stockmarket' && (
                    <StockMarket setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'politics' && (
                    <PoliticsMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'dynasty' && (
                    <DynastyMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'employee' && (
                    <EmployeeMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'voightkampff' && (
                    <VoightKampffMenu />
                  )}
                  {activeBuilding === 'replicanthunt' && (
                    <ReplicantHuntMenu />
                  )}
                  {activeBuilding === 'advertising' && (
                    <AdvertisingMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'wedding' && (
                    <WeddingMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'court' && (
                    <CourtMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'missions' && (
                    <MissionMenu setActiveBuilding={setActiveBuilding} />
                  )}
                  {activeBuilding === 'offworld' && (
                    <OffworldMenu onClose={() => setActiveBuilding(null)} />
                  )}
                  {activeBuilding === 'sektoren' && (
                    <SektorenMenu
                      setActiveBuilding={setActiveBuilding}
                      setSelectedColonyId={setSelectedColonyId}
                    />
                  )}
                </div>
              )}
              {activeBuilding === 'production' && (
                <ProductionMenuShell
                  setActiveBuilding={setActiveBuilding}
                  setSelectedColonyId={setSelectedColonyId}
                />
              )}
            </div>

            <div className="lg:col-span-1 bg-slate-950/80 backdrop-blur-lg border border-cyan-500/30 rounded-xl p-6">
              <ColonyInfoMenu
                onBuy={handleBuy}
                onClose={() => setSelectedColonyId(null)}
              />
            </div>
          </main>

          {showCorporationEventMenu && corporationEvent && (
            <CorporationEventMenu
              onClose={() => {
                setShowCorporationEventMenu(false);
                dispatch((prev) => ({ ...prev, corporationEvent: null }));
              }}
            />
          )}

          {showOffworldMenu && (
            <OffworldMenu onClose={() => setShowOffworldMenu(false)} />
          )}
        </div>
      )}

      {gameState.victory && (
        <VictoryScreen
          onRestart={() => {
            resetGame();
            setShowMainMenu(true);
          }}
        />
      )}

      {showGerichtsTest && (
        <GerichtsTestScene onClose={() => setShowGerichtsTest(false)} />
      )}
      <ToastContainer />
    </>
  );
}