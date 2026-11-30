// Central Game Engine for Apex Horizon: Overdrive
// Coordinates 3D PlayCanvas rendering, vehicle physics, AI racing, world biomes, camera, audio, and UI state

import {
  Application,
  createGraphicsDevice,
  DEVICETYPE_WEBGPU,
  DEVICETYPE_WEBGL2,
  FILLMODE_FILL_WINDOW,
  RESOLUTION_AUTO,
  type GraphicsDevice,
} from "playcanvas";

import { TrackSpline } from "../world/TrackSpline";
import { CameraManager } from "../camera/CameraManager";
import { InputManager } from "./InputManager";
import { WorldManager } from "../world/WorldManager";
import { VehicleManager } from "../vehicles/VehicleManager";
import { RaceManager, type RaceTelemetry } from "../racing/RaceManager";
import { RACE_EVENTS, type RaceEventDefinition } from "../racing/RaceEvents";
import {
  VEHICLE_ROSTER,
  type CarModelDefinition,
  type VehicleCustomization,
  type VehiclePerformanceUpgrades,
} from "../vehicles/VehicleRoster";
import { audio } from "../audio/SoundEngine";
import type { PhysicsTelemetry } from "../physics/VehiclePhysics";

export type GameViewMode = "MENU" | "GARAGE" | "RACING" | "PAUSED" | "RESULTS";

export interface GameTelemetrySnapshot {
  viewMode: GameViewMode;
  physics: PhysicsTelemetry;
  race: RaceTelemetry;
  fps: number;
  cameraMode: string;
  opponentPositions: Array<{ x: number; z: number; isPlayer: boolean; name: string }>;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private graphicsDevice: GraphicsDevice | null = null;
  private app: Application | null = null;

  public readonly camera = new CameraManager();
  public readonly input = new InputManager();
  public readonly world = new WorldManager();
  public readonly vehicle = new VehicleManager();
  public readonly race = new RaceManager();

  private viewMode: GameViewMode = "MENU";
  private activeEvent: RaceEventDefinition = RACE_EVENTS[0];
  private activeCar: CarModelDefinition = VEHICLE_ROSTER[0];
  private activeCustom: VehicleCustomization = {
    color: VEHICLE_ROSTER[0].defaultColor,
    finish: VEHICLE_ROSTER[0].defaultFinish,
    rimColor: "#cccccc",
    caliperColor: "#ff0044",
    spoilerType: "gt-wing",
    neonUnderglow: true,
    neonColor: VEHICLE_ROSTER[0].accentColor,
  };

  private isRunning = false;
  private isInitialized = false;
  private isDestroyed = false;
  private animFrameId: number | null = null;
  private lastTime = performance.now();
  private fps = 60;
  private frameCount = 0;
  private lastFpsCalc = performance.now();

  public onRaceFinish?: (telemetry: RaceTelemetry) => void;
  public onPauseStateChange?: (isPaused: boolean) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  public async initialize(): Promise<void> {
    // Guard against zero-dimension canvas before graphics device creation
    const initialWidth = Math.max(1, window.innerWidth || this.canvas.clientWidth || 800);
    const initialHeight = Math.max(1, window.innerHeight || this.canvas.clientHeight || 600);
    this.canvas.width = initialWidth;
    this.canvas.height = initialHeight;

    // 1. Initialize WebGL2 / WebGPU Graphics Device
    this.graphicsDevice = await createGraphicsDevice(this.canvas, {
      deviceTypes: [DEVICETYPE_WEBGL2, DEVICETYPE_WEBGPU],
      antialias: true,
      depth: true,
      stencil: true,
      powerPreference: "high-performance",
    });

    if (this.graphicsDevice) {
      this.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    }

    this.app = new Application(this.canvas, {
      graphicsDevice: this.graphicsDevice ?? undefined,
    });

    this.app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
    this.app.setCanvasResolution(RESOLUTION_AUTO);
    this.handleResize();

    // 2. Initialize Subsystems
    this.camera.initialize(this.app);
    this.input.initialize();
    this.world.initialize(this.app);
    this.vehicle.initialize(this.app, this.activeCar, this.activeCustom);

    // Set camera to follow vehicle
    this.camera.setTarget(this.vehicle.root);

    // Hook inputs
    this.input.onCameraToggle = () => {
      if (this.viewMode === "RACING") {
        this.camera.cycleNextView();
      }
    };

    this.input.onPauseToggle = () => {
      if (this.viewMode === "RACING") {
        this.togglePause();
      }
    };

    this.input.onResetCar = () => {
      if (this.viewMode === "RACING" && this.race.spline) {
        // Reset onto track at current checkpoint
        const cp = this.race.spline.checkpoints[this.race.nextCheckpointIndex % this.race.spline.checkpoints.length];
        if (cp) {
          const heading = Math.atan2(cp.tangentX, cp.tangentZ);
          this.vehicle.setPosition(cp.x, cp.y + 0.5, cp.z, heading);
        }
      }
    };

    // Resize handling
    window.addEventListener("resize", this.handleResize);

    // Start directly in active driving mode
    this.startRace(RACE_EVENTS[0], this.activeCar, this.activeCustom);

    if (this.isDestroyed) {
      this.destroy();
      return;
    }

    // Start engine render loop
    this.app.start();
    this.isRunning = true;
    this.isInitialized = true;
    this.lastTime = performance.now();
    this.loop();
  }

  private readonly handleResize = (): void => {
    if (this.app) {
      const w = Math.max(1, window.innerWidth || this.canvas.clientWidth || 800);
      const h = Math.max(1, window.innerHeight || this.canvas.clientHeight || 600);
      this.app.resizeCanvas(w, h);
    }
  };

  // -------------------------------------------------------------
  // VIEW MODE SWITCHING
  // -------------------------------------------------------------
  public setupMenuShowcase(): void {
    this.viewMode = "MENU";
    audio.stopMusic();

    // Setup scenic festival environment for opening menu
    const menuSpline = new TrackSpline(RACE_EVENTS[0].trackWaypoints, true);
    this.world.setupEnvironment(RACE_EVENTS[0], menuSpline);
    this.camera.setMode("GARAGE_ORBIT");
    this.camera.setOrbitDistance(7.2);
    this.vehicle.setPosition(0, 0.55, 0, 0);
  }

  public enterGarage(carDef: CarModelDefinition, custom?: VehicleCustomization, upgrades?: VehiclePerformanceUpgrades): void {
    this.viewMode = "GARAGE";
    this.activeCar = carDef;
    if (custom) this.activeCustom = custom;

    this.vehicle.setCar(carDef, this.activeCustom, upgrades);
    this.vehicle.setPosition(0, 0.55, 0, 0);

    this.camera.setMode("GARAGE_ORBIT");
    this.camera.setOrbitDistance(6.5);
  }

  public updateCarPaint(color: string, finish: VehicleCustomization["finish"]): void {
    this.activeCustom.color = color;
    this.activeCustom.finish = finish;
    this.vehicle.updatePaint(color, finish);
  }

  public updateCarUpgrades(upgrades: VehiclePerformanceUpgrades): void {
    this.vehicle.setCar(this.activeCar, this.activeCustom, upgrades);
  }

  public startRace(event: RaceEventDefinition, carDef: CarModelDefinition, custom?: VehicleCustomization, upgrades?: VehiclePerformanceUpgrades): void {
    audio.init();
    audio.resume();

    this.viewMode = "RACING";
    this.activeEvent = event;
    this.activeCar = carDef;
    if (custom) this.activeCustom = custom;

    // 1. Setup Vehicle
    this.vehicle.setCar(carDef, this.activeCustom, upgrades);

    // 2. Initialize Race Manager & Track
    this.race.initialize(this.app!, event, this.vehicle);

    // 3. Build 3D World along the event track spline
    this.world.setupEnvironment(event, this.race.spline);

    // 4. Configure Camera
    this.camera.setTarget(this.vehicle.root);
    this.camera.setMode("CHASE");
  }

  public togglePause(): void {
    if (this.viewMode === "RACING") {
      this.viewMode = "PAUSED";
      this.race.state = "PAUSED";
      this.onPauseStateChange?.(true);
    } else if (this.viewMode === "PAUSED") {
      this.viewMode = "RACING";
      this.race.state = "RACING";
      this.onPauseStateChange?.(false);
    }
  }

  public restartRace(): void {
    if (this.activeEvent) {
      this.startRace(this.activeEvent, this.activeCar, this.activeCustom);
    }
  }

  // -------------------------------------------------------------
  // MAIN ENGINE LOOP
  // -------------------------------------------------------------
  private loop = (): void => {
    if (!this.isRunning) return;

    const now = performance.now();
    const dt = Math.max(0.001, Math.min(0.05, (now - this.lastTime) / 1000));
    this.lastTime = now;

    // FPS counter
    this.frameCount++;
    if (now - this.lastFpsCalc >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsCalc = now;
    }

    // 1. Input Update
    this.input.update();
    const inputState = this.input.getState();

    // 2. Active Mode Updates
    if (this.viewMode === "RACING") {
      // Vehicle Simulation
      this.vehicle.update(dt, inputState);

      // Race & AI Simulation
      this.race.update(dt);

      const phys = this.vehicle.getPhysics();
      const speedKmh = Math.abs(phys.speed * 3.6);

      // Interactive World Stunts (Ramps, Boost Pads, Speed Traps, Props)
      this.world.update(dt, this.vehicle.getPosition(), speedKmh, this.vehicle);

      // Camera
      this.camera.update(dt, speedKmh, phys.isNitroActive, phys.isDrifting, phys.driftAngleDeg);

      // Audio feedback
      audio.updateEngine(phys.rpm, inputState.throttle ? 1 : 0, phys.isNitroActive);
      audio.updateTireSqueal(phys.slipIntensity);
      audio.updateNitro(phys.isNitroActive);

      // Race finish check
      if (this.race.state === "FINISHED") {
        this.viewMode = "RESULTS";
        this.onRaceFinish?.(this.race.getTelemetry());
      }
    } else if (this.viewMode === "GARAGE" || this.viewMode === "MENU") {
      // Slow turntable camera
      this.camera.update(dt, 0, false, false, 0);
      audio.updateEngine(900, 0, false);
      audio.updateTireSqueal(0);
      audio.updateNitro(false);
    }

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  // -------------------------------------------------------------
  // TELEMETRY SNAPSHOT FOR REACT UI
  // -------------------------------------------------------------
  public getTelemetry(): GameTelemetrySnapshot {
    const input = this.input.getState();
    const steer = input.steeringLeft ? -1 : (input.steeringRight ? 1 : 0);
    const throttle = input.throttle ? 1 : 0;
    const brake = input.brake ? 1 : 0;

    return {
      viewMode: this.viewMode,
      physics: this.vehicle.getTelemetry(steer, throttle, brake),
      race: this.race.getTelemetry(),
      fps: this.fps,
      cameraMode: this.camera.getMode(),
      opponentPositions: this.race.getOpponentPositions(),
    };
  }

  public getViewMode(): GameViewMode {
    return this.viewMode;
  }

  public destroy(): void {
    this.isDestroyed = true;
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    window.removeEventListener("resize", this.handleResize);

    if (this.input) this.input.destroy();
    if (this.isInitialized) {
      if (this.race) this.race.destroy();
      if (this.world) this.world.destroy();
    }
    audio.stopMusic();

    if (this.app) {
      this.app.destroy();
      this.app = null;
    }
  }
}
