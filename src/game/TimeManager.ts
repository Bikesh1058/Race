export class TimeManager {
  private hour: number;
  private running: boolean;

  constructor(
    initialHour: number,
    running = false,
  ) {
    this.hour =
      ((initialHour % 24) + 24) % 24;

    this.running = running;
  }

  update(dt: number): void {
    if (!this.running) {
      return;
    }

    /*
     * One real second represents a small
     * fraction of an in-game hour.
     */
    this.hour += dt * 0.02;

    if (this.hour >= 24) {
      this.hour -= 24;
    }
  }

  setHour(hour: number): void {
    this.hour =
      ((hour % 24) + 24) % 24;
  }

  getHour(): number {
    return this.hour;
  }

  setRunning(
    running: boolean,
  ): void {
    this.running = running;
  }

  isRunning(): boolean {
    return this.running;
  }

  destroy(): void {
    this.running = false;
  }
}