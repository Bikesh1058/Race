import type { Application } from "playcanvas";
import { Vec3 } from "playcanvas";

import { Renderer } from "./Renderer";
import {
  CameraManager,
  type CameraMode,
} from "./CameraManager";
import { InputManager } from "./InputManager";
import { SceneManager } from "./SceneManager";
import { TimeManager } from "./TimeManager";
import { WeatherManager } from "./WeatherManager";
import { WorldManager } from "./WorldManager";
import { VehicleManager } from "../vehicles/VehicleManager";

export interface GameTelemetry {
  fps: number;
  frameTime: number;

  renderer: string;
  gpu: string;

  cameraMode: CameraMode;

  cameraPosition: {
    x: number;
    y: number;
    z: number;
  };

  objectCount: number;
  chunkCount: number;

  speedKmh: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  steering: number;
  handbrake: boolean;
  nitro: number;
}

export class GameManager {
  private readonly application: Application;
  private readonly renderer: Renderer;

  private readonly camera: CameraManager;
  private readonly input: InputManager;
  private readonly scene: SceneManager;
  private readonly time: TimeManager;
  private readonly weather: WeatherManager;
  private readonly world: WorldManager;
  private readonly vehicle: VehicleManager;

  private readonly targetPosition = new Vec3();

  private running = false;

  private animationFrameId:
    number | null = null;

  private lastFrameTime = performance.now();

  private fps = 0;
  private frameTime = 0;

  constructor(
    application: Application,
    renderer: Renderer,
  ) {
    this.application = application;
    this.renderer = renderer;

    this.camera = new CameraManager();
    this.input = new InputManager();
    this.scene = new SceneManager();

    this.time = new TimeManager(10, false);
    this.weather = new WeatherManager("clear");

    this.world = new WorldManager();
    this.vehicle = new VehicleManager();
  }

  // ------------------------------------------------------------
  // INITIALIZATION
  // ------------------------------------------------------------

  initialize(): void {
    /*
     * Rendering / scene.
     */
    this.scene.initialize(
      this.application,
    );

    /*
     * Input.
     */
    this.input.initialize();

    /*
     * Environment systems.
     */
    this.time.setRunning(false);
    this.weather.setState("clear");

    /*
     * World must exist before the vehicle because the vehicle
     * uses the road information supplied by WorldManager.
     */
    this.world.initialize(
      this.application,
    );

    /*
     * Player vehicle.
     */
    this.vehicle.initialize(
      this.application,
      this.world,
    );

    /*
     * Initial camera target is now the actual vehicle rather
     * than the static world anchor.
     */
    this.targetPosition.copy(
      this.vehicle.getPosition(),
    );

    /*
     * Camera.
     */
    this.camera.initialize(
      this.application,
    );

    /*
     * Put the camera into the correct initial position
     * immediately.
     */
    this.camera.update(
      0.016,
      this.targetPosition,
      this.vehicle.getForward(),
    );
  }

  // ------------------------------------------------------------
  // GAME LOOP
  // ------------------------------------------------------------

  start(): void {
    if (this.running) {
      return;
    }

    this.running = true;

    this.lastFrameTime =
      performance.now();

    this.animationFrameId =
      requestAnimationFrame(
        this.frame,
      );
  }

  private readonly frame = (
    timestamp: number,
  ): void => {
    if (!this.running) {
      return;
    }

    const deltaSeconds =
      Math.min(
        Math.max(
          (timestamp -
            this.lastFrameTime) /
            1000,
          0,
        ),
        0.1,
      );

    this.lastFrameTime =
      timestamp;

    this.frameTime =
      deltaSeconds * 1000;

    if (deltaSeconds > 0) {
      this.fps =
        1 / deltaSeconds;
    }

    this.update(deltaSeconds);

    this.animationFrameId =
      requestAnimationFrame(
        this.frame,
      );
  };

  private update(
    dt: number,
  ): void {
    /*
     * ---------------------------------------------------------
     * INPUT
     * ---------------------------------------------------------
     */

    this.input.update();

    /*
     * Camera cycling is edge-triggered so holding C doesn't
     * rapidly cycle through every camera.
     */
    if (
      this.input.consumeCameraPress()
    ) {
      this.camera.cycleMode();
    }

    /*
     * ---------------------------------------------------------
     * ENVIRONMENT
     * ---------------------------------------------------------
     */

    this.time.update(dt);
    this.weather.update();

    /*
     * ---------------------------------------------------------
     * PLAYER VEHICLE
     * ---------------------------------------------------------
     */

    this.vehicle.update(
      dt,
      this.input.getState(),
      this.world,
    );

    /*
     * ---------------------------------------------------------
     * CAMERA TARGET
     * ---------------------------------------------------------
     *
     * The camera follows the actual moving vehicle.
     */

    this.targetPosition.copy(
      this.vehicle.getPosition(),
    );

    this.camera.update(
      dt,
      this.targetPosition,
      this.vehicle.getForward(),
    );

    /*
     * ---------------------------------------------------------
     * WORLD STREAMING
     * ---------------------------------------------------------
     */

    const cameraPosition =
      this.camera.getPosition();

    this.world.update(
      dt,
      {
        x: cameraPosition.x,
        z: cameraPosition.z,
      },
    );
  }

  // ------------------------------------------------------------
  // CAMERA
  // ------------------------------------------------------------

  cycleCamera(): void {
    this.camera.cycleMode();
  }

  // ------------------------------------------------------------
  // TELEMETRY
  // ------------------------------------------------------------

  getTelemetry(): GameTelemetry {
    const cameraPosition =
      this.camera.getPosition();

    const rendererInfo =
      this.renderer.getRendererInfo();

    const vehicleTelemetry =
      this.vehicle.getTelemetry();

    return {
      fps: this.fps,

      frameTime:
        this.frameTime,

      renderer:
        rendererInfo.renderer,

      gpu:
        rendererInfo.deviceType,

      cameraMode:
        this.camera.getMode(),

      cameraPosition: {
        x: cameraPosition.x,
        y: cameraPosition.y,
        z: cameraPosition.z,
      },

      objectCount:
        this.world.getObjectCount(),

      chunkCount:
        this.world.getChunkCount(),

      speedKmh:
        vehicleTelemetry.speedKmh,

      rpm:
        vehicleTelemetry.rpm,

      gear:
        vehicleTelemetry.gear,

      throttle:
        vehicleTelemetry.throttle,

      brake:
        vehicleTelemetry.brake,

      steering:
        vehicleTelemetry.steering,

      handbrake:
        vehicleTelemetry.handbrake,

      nitro:
        vehicleTelemetry.nitro,
    };
  }

  // ------------------------------------------------------------
  // ACCESSORS
  // ------------------------------------------------------------

  getApplication(): Application {
    return this.application;
  }

  getRenderer(): Renderer {
    return this.renderer;
  }

  getCamera(): CameraManager {
    return this.camera;
  }

  getWorld(): WorldManager {
    return this.world;
  }

  getVehicle(): VehicleManager {
    return this.vehicle;
  }

  getInput(): InputManager {
    return this.input;
  }

  getTime(): TimeManager {
    return this.time;
  }

  getWeather(): WeatherManager {
    return this.weather;
  }

  // ------------------------------------------------------------
  // STOP
  // ------------------------------------------------------------

  stop(): void {
    if (!this.running) {
      return;
    }

    this.running = false;

    if (
      this.animationFrameId !== null
    ) {
      cancelAnimationFrame(
        this.animationFrameId,
      );

      this.animationFrameId =
        null;
    }
  }

  // ------------------------------------------------------------
  // DESTROY
  // ------------------------------------------------------------

  destroy(): void {
    this.stop();

    this.input.destroy();

    this.vehicle.destroy();

    this.camera.destroy();

    this.world.destroy();

    this.weather.destroy();

    this.time.destroy();

    /*
     * Renderer owns the PlayCanvas
     * Application lifecycle.
     */
    this.renderer.destroy();
  }
}