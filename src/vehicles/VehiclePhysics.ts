import type { VehicleConfig } from "./VehicleConfig";

export interface VehiclePhysicsState {
  speed: number;
  steering: number;
  throttle: number;
  brake: number;
  handbrake: boolean;
}

export class VehiclePhysics {
  private readonly config: VehicleConfig;

  private state: VehiclePhysicsState = {
    speed: 0,
    steering: 0,
    throttle: 0,
    brake: 0,
    handbrake: false,
  };

  constructor(config: VehicleConfig) {
    this.config = config;
  }

  update(
    dt: number,
    throttle: number,
    brake: number,
    steering: number,
    handbrake: boolean,
  ): void {
    const safeDt = Math.max(
      dt,
      0,
    );

    this.state.throttle =
      Math.max(0, Math.min(1, throttle));

    this.state.brake =
      Math.max(0, Math.min(1, brake));

    this.state.steering =
      Math.max(-1, Math.min(1, steering));

    this.state.handbrake =
      handbrake;

    const acceleration =
      this.state.throttle *
      this.getAcceleration();

    const braking =
      this.state.brake *
      this.getBraking();

    this.state.speed +=
      (acceleration - braking) *
      safeDt;

    if (
      this.state.throttle === 0 &&
      this.state.brake === 0
    ) {
      this.state.speed *=
        Math.pow(0.985, safeDt * 60);
    }

    this.state.speed =
      Math.max(
        0,
        Math.min(
          this.state.speed,
          this.getTopSpeed(),
        ),
      );
  }

  private getAcceleration(): number {
    const config =
      this.config as VehicleConfig & {
        acceleration?: number;
      };

    return config.acceleration ?? 8;
  }

  private getBraking(): number {
    const config =
      this.config as VehicleConfig & {
        braking?: number;
      };

    return config.braking ?? 18;
  }

  private getTopSpeed(): number {
    const config =
      this.config as VehicleConfig & {
        topSpeed?: number;
      };

    return config.topSpeed ?? 80;
  }

  getState(): VehiclePhysicsState {
    return {
      ...this.state,
    };
  }

  getSpeed(): number {
    return this.state.speed;
  }

  reset(): void {
    this.state = {
      speed: 0,
      steering: 0,
      throttle: 0,
      brake: 0,
      handbrake: false,
    };
  }
}