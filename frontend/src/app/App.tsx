// Root Application Shell for Apex Horizon: Overdrive
// Seamless state management connecting 3D PlayCanvas GameEngine to React AAA UI/UX

import { useState, useEffect, useRef, useCallback } from "react";
import { GameEngine, type GameTelemetrySnapshot } from "../game/engine/GameEngine";
import { MainMenu } from "../ui/MainMenu";
import { GarageView } from "../ui/GarageView";
import { EventSelector } from "../ui/EventSelector";
import { RacingHUD } from "../ui/RacingHUD";
import { PauseMenu } from "../ui/PauseMenu";
import { RaceResultsModal } from "../ui/RaceResultsModal";
import { SettingsModal } from "../ui/SettingsModal";
import { LoadingScreen } from "../ui/LoadingScreen";
import {
  VEHICLE_ROSTER,
  type CarModelDefinition,
  type VehicleCustomization,
  type VehiclePerformanceUpgrades,
} from "../game/vehicles/VehicleRoster";
import { RACE_EVENTS, type RaceEventDefinition } from "../game/racing/RaceEvents";
import { progression } from "../data/progression";
import type { RaceTelemetry } from "../game/racing/RaceManager";

export type ScreenState = "MENU" | "GARAGE" | "EVENTS" | "RACING" | "PAUSED" | "RESULTS";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [screen, setScreen] = useState<ScreenState>("RACING");
  const [showSettings, setShowSettings] = useState(false);
  const [useMph, setUseMph] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState({ progress: 10, status: "Initializing WebGPU device" });
  const [error, setError] = useState<string | null>(null);

  // Live telemetry for HUD
  const [telemetry, setTelemetry] = useState<GameTelemetrySnapshot | null>(null);

  // Results data
  const [resultsData, setResultsData] = useState<{
    telemetry: RaceTelemetry;
    creditsEarned: number;
    xpEarned: number;
    newLevel?: number;
  } | null>(null);

  // Active selected car
  const [activeCar, setActiveCar] = useState<CarModelDefinition>(() => {
    const savedId = progression.getData().selectedCarId;
    return VEHICLE_ROSTER.find((c) => c.id === savedId) ?? VEHICLE_ROSTER[0];
  });

  // Active race event
  const [, setSelectedEvent] = useState<RaceEventDefinition>(RACE_EVENTS[0]);

  // Touch screen controls detection
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      setIsTouchDevice(true);
    }
  }, []);

  // 1. INITIALIZE GAME ENGINE
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isCancelled = false;
    const engine = new GameEngine(canvas);
    engineRef.current = engine;

    setLoadProgress({ progress: 25, status: "Building 3D shaders & assets" });

    // Race finish hook
    engine.onRaceFinish = (raceTelem) => {
      // Calculate earnings based on position
      const isWinner = raceTelem.playerPosition === 1;
      const isPodium = raceTelem.playerPosition <= 3;
      const baseCr = 18000;
      const baseExp = 3200;

      const posMult = isWinner ? 1.5 : isPodium ? 1.2 : 0.8;
      const earnedCr = Math.round(baseCr * posMult);
      const earnedXp = Math.round(baseExp * posMult);

      const { leveledUp, newLevel } = progression.addRewards(earnedCr, earnedXp);

      // Record personal bests
      progression.recordEventResult(
        raceTelem.eventTitle,
        raceTelem.raceTimeSeconds,
        raceTelem.bestLapSeconds,
        raceTelem.playerPosition
      );

      setResultsData({
        telemetry: raceTelem,
        creditsEarned: earnedCr,
        xpEarned: earnedXp,
        newLevel: leveledUp ? newLevel : undefined,
      });

      setScreen("RESULTS");
    };

    // Pause hook
    engine.onPauseStateChange = (paused) => {
      if (paused) {
        setScreen("PAUSED");
      } else {
        setScreen("RACING");
      }
    };

    engine
      .initialize()
      .then(() => {
        if (isCancelled) return;
        setLoadProgress({ progress: 100, status: "Ready to Race" });
        setIsLoaded(true);
      })
      .catch((err) => {
        console.error("GameEngine initialization failed:", err);
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Unable to initialize WebGPU/WebGL2 racing device");
        }
      });

    return () => {
      isCancelled = true;
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // 2. TELEMETRY POLLING LOOP
  useEffect(() => {
    let animId: number;
    const poll = () => {
      if (engineRef.current && isLoaded) {
        const telem = engineRef.current.getTelemetry();
        if (telem) {
          setTelemetry(telem);
        }
      }
      animId = requestAnimationFrame(poll);
    };
    animId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(animId);
  }, [isLoaded]);

  // 3. NAVIGATION HANDLERS
  const handleQuickPlay = useCallback(() => {
    if (!engineRef.current) return;
    const custom = progression.getCarCustomization(activeCar.id);
    const upgrades = progression.getCarUpgrades(activeCar.id);
    engineRef.current.startRace(RACE_EVENTS[0], activeCar, custom, upgrades);
    setSelectedEvent(RACE_EVENTS[0]);
    setScreen("RACING");
  }, [activeCar]);

  const handleOpenGarage = useCallback(() => {
    if (!engineRef.current) return;
    const custom = progression.getCarCustomization(activeCar.id);
    const upgrades = progression.getCarUpgrades(activeCar.id);
    engineRef.current.enterGarage(activeCar, custom, upgrades);
    setScreen("GARAGE");
  }, [activeCar]);

  const handleOpenEvents = useCallback(() => {
    setScreen("EVENTS");
  }, []);

  const handleOpenFreeRoam = useCallback(() => {
    if (!engineRef.current) return;
    const custom = progression.getCarCustomization(activeCar.id);
    const upgrades = progression.getCarUpgrades(activeCar.id);
    const freeRoamEvent = RACE_EVENTS.find((e) => e.category === "Free Roam") ?? RACE_EVENTS[0];
    engineRef.current.startRace(freeRoamEvent, activeCar, custom, upgrades);
    setSelectedEvent(freeRoamEvent);
    setScreen("RACING");
  }, [activeCar]);

  const handleSelectCarInGarage = useCallback((car: CarModelDefinition) => {
    setActiveCar(car);
    if (!engineRef.current) return;
    const custom = progression.getCarCustomization(car.id);
    const upgrades = progression.getCarUpgrades(car.id);
    engineRef.current.enterGarage(car, custom, upgrades);
  }, []);

  const handleUpdatePaintInGarage = useCallback((color: string, finish: VehicleCustomization["finish"]) => {
    if (!engineRef.current) return;
    engineRef.current.updateCarPaint(color, finish);
  }, []);

  const handleUpdateUpgradesInGarage = useCallback((upgrades: VehiclePerformanceUpgrades) => {
    if (!engineRef.current) return;
    engineRef.current.updateCarUpgrades(upgrades);
  }, []);

  const handleSelectEventAndStart = useCallback(
    (event: RaceEventDefinition) => {
      if (!engineRef.current) return;
      setSelectedEvent(event);
      const custom = progression.getCarCustomization(activeCar.id);
      const upgrades = progression.getCarUpgrades(activeCar.id);
      engineRef.current.startRace(event, activeCar, custom, upgrades);
      setScreen("RACING");
    },
    [activeCar]
  );

  const handleResumeRace = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.togglePause();
    setScreen("RACING");
  }, []);

  const handleRestartRace = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.restartRace();
    setScreen("RACING");
  }, []);

  const handleReturnToMenu = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.setupMenuShowcase();
    setScreen("MENU");
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#060709]">
      {/* 3D WebGPU / WebGL2 Canvas Viewport */}
      <canvas
        ref={canvasRef}
        id="game-canvas"
        className="absolute inset-0 w-full h-full block outline-none"
        style={{ width: "100%", height: "100%", minWidth: "100vw", minHeight: "100vh" }}
        tabIndex={0}
      />

      {/* Loading Screen */}
      {!isLoaded && (
        <LoadingScreen
          progress={loadProgress.progress}
          status={loadProgress.status}
          error={error}
        />
      )}

      {/* Main Menu */}
      {isLoaded && screen === "MENU" && (
        <MainMenu
          onQuickPlay={handleQuickPlay}
          onOpenGarage={handleOpenGarage}
          onOpenEvents={handleOpenEvents}
          onOpenFreeRoam={handleOpenFreeRoam}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Garage View */}
      {isLoaded && screen === "GARAGE" && (
        <GarageView
          initialCarId={activeCar.id}
          onSelectCar={handleSelectCarInGarage}
          onUpdatePaint={handleUpdatePaintInGarage}
          onUpdateUpgrades={handleUpdateUpgradesInGarage}
          onStartEventSelect={() => setScreen("EVENTS")}
          onBackToMenu={handleReturnToMenu}
        />
      )}

      {/* Event Selection Screen */}
      {isLoaded && screen === "EVENTS" && (
        <EventSelector
          onSelectEvent={handleSelectEventAndStart}
          onBack={() => setScreen("MENU")}
        />
      )}

      {/* In-Game Racing HUD */}
      {isLoaded && (screen === "RACING" || screen === "PAUSED") && telemetry && (
        <RacingHUD
          telemetry={telemetry}
          onPause={() => {
            if (engineRef.current) {
              engineRef.current.togglePause();
            }
          }}
          onCameraToggle={() => {
            if (engineRef.current) {
              engineRef.current.camera.cycleNextView();
            }
          }}
          onMenu={() => setScreen("MENU")}
          onVirtualInput={(key, val) => {
            engineRef.current?.input.setVirtualInput(key, val);
          }}
          useMph={useMph}
        />
      )}

      {/* Touch Screen Virtual Controls (if mobile/touch device) */}
      {isLoaded && screen === "RACING" && isTouchDevice && (
        <div className="absolute inset-x-4 bottom-4 flex justify-between pointer-events-auto z-40 select-none">
          {/* Steer Left / Right */}
          <div className="flex gap-2">
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("steeringLeft", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("steeringLeft", false)}
              className="w-16 h-16 rounded-2xl bg-white/20 active:bg-cyan-500/50 backdrop-blur-md flex items-center justify-center text-white text-2xl font-bold"
            >
              ◀
            </button>
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("steeringRight", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("steeringRight", false)}
              className="w-16 h-16 rounded-2xl bg-white/20 active:bg-cyan-500/50 backdrop-blur-md flex items-center justify-center text-white text-2xl font-bold"
            >
              ▶
            </button>
          </div>

          {/* Throttle, Brake, Nitro, Handbrake */}
          <div className="flex gap-2">
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("handbrake", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("handbrake", false)}
              className="w-14 h-14 rounded-xl bg-pink-600/40 active:bg-pink-500/80 backdrop-blur-md flex items-center justify-center text-white text-xs font-bold"
            >
              DRIFT
            </button>
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("nitro", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("nitro", false)}
              className="w-14 h-14 rounded-xl bg-cyan-600/40 active:bg-cyan-500/80 backdrop-blur-md flex items-center justify-center text-white text-xs font-bold"
            >
              NITRO
            </button>
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("brake", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("brake", false)}
              className="w-16 h-16 rounded-2xl bg-rose-600/40 active:bg-rose-500/80 backdrop-blur-md flex items-center justify-center text-white text-base font-bold"
            >
              BRAKE
            </button>
            <button
              type="button"
              onTouchStart={() => engineRef.current?.input.setVirtualInput("throttle", true)}
              onTouchEnd={() => engineRef.current?.input.setVirtualInput("throttle", false)}
              className="w-16 h-16 rounded-2xl bg-emerald-600/40 active:bg-emerald-500/80 backdrop-blur-md flex items-center justify-center text-white text-base font-bold"
            >
              GAS
            </button>
          </div>
        </div>
      )}

      {/* Pause Menu Modal */}
      {isLoaded && screen === "PAUSED" && (
        <PauseMenu
          onResume={handleResumeRace}
          onRestart={handleRestartRace}
          onEventSelect={() => setScreen("EVENTS")}
          onGarage={() => {
            handleOpenGarage();
          }}
          onSettings={() => setShowSettings(true)}
          onMainMenu={handleReturnToMenu}
        />
      )}

      {/* Race Results Modal */}
      {isLoaded && screen === "RESULTS" && resultsData && (
        <RaceResultsModal
          telemetry={resultsData.telemetry}
          creditsEarned={resultsData.creditsEarned}
          xpEarned={resultsData.xpEarned}
          newLevel={resultsData.newLevel}
          onContinue={handleReturnToMenu}
          onRestart={handleRestartRace}
          onGarage={handleOpenGarage}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          useMph={useMph}
          onToggleSpeedUnit={(val) => setUseMph(val)}
        />
      )}
    </main>
  );
}
