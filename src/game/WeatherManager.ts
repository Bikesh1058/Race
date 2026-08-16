export type WeatherState =
  | "clear"
  | "cloudy"
  | "rain"
  | "heavy-rain"
  | "fog"
  | "storm";

export class WeatherManager {
  private state: WeatherState;

  constructor(
    initialState: WeatherState,
  ) {
    this.state = initialState;
  }

  update(): void {
    /*
     * Milestone 1:
     * weather simulation is intentionally not
     * implemented yet.
     *
     * This method exists so the game loop has
     * a stable weather-system interface.
     */
  }

  setState(
    state: WeatherState,
  ): void {
    this.state = state;
  }

  getState(): WeatherState {
    return this.state;
  }

  destroy(): void {
    /*
     * Reserved for future weather resources.
     */
  }
}