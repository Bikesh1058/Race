export interface EngineState {
  throttle: number;
  rpm: number;
  torque: number;
}

export class Engine {
  private throttle = 0;
  private rpm = 900;

  update(throttle: number): void {
    this.throttle = Math.max(
      0,
      Math.min(1, throttle),
    );

    this.rpm = 900 + this.throttle * 6200;
  }

  getState(): EngineState {
    return {
      throttle: this.throttle,
      rpm: this.rpm,
      torque: this.throttle * 450,
    };
  }
}