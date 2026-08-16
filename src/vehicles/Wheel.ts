export interface WheelState {
  steering: number;
  angularVelocity: number;
  suspensionCompression: number;
}

export class Wheel {
  private steering = 0;

  setSteering(value: number): void {
    this.steering = Math.max(-1, Math.min(1, value));
  }

  getState(): WheelState {
    return {
      steering: this.steering,
      angularVelocity: 0,
      suspensionCompression: 0,
    };
  }
}