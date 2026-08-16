export interface InputState {
  throttle: boolean;
  brake: boolean;

  steeringLeft: boolean;
  steeringRight: boolean;

  handbrake: boolean;

  nitro: boolean;

  camera: boolean;

  pause: boolean;
}

export class InputManager {
  private readonly keys =
    new Set<string>();

  private previousCamera = false;

  private state: InputState = {
    throttle: false,
    brake: false,

    steeringLeft: false,
    steeringRight: false,

    handbrake: false,

    nitro: false,

    camera: false,

    pause: false,
  };

  private readonly keyDown = (
    event: KeyboardEvent,
  ): void => {
    this.keys.add(event.code);
  };

  private readonly keyUp = (
    event: KeyboardEvent,
  ): void => {
    this.keys.delete(event.code);
  };

  initialize(): void {
    window.addEventListener(
      "keydown",
      this.keyDown,
    );

    window.addEventListener(
      "keyup",
      this.keyUp,
    );
  }

  update(): void {
    /*
     * Acceleration.
     *
     * W / Arrow Up
     */
    this.state.throttle =
      this.isPressed("KeyW") ||
      this.isPressed("ArrowUp");

    /*
     * Braking / reverse.
     *
     * S / Arrow Down
     */
    this.state.brake =
      this.isPressed("KeyS") ||
      this.isPressed("ArrowDown");

    /*
     * Steering.
     *
     * A / Arrow Left
     */
    this.state.steeringLeft =
      this.isPressed("KeyA") ||
      this.isPressed("ArrowLeft");

    /*
     * D / Arrow Right
     */
    this.state.steeringRight =
      this.isPressed("KeyD") ||
      this.isPressed("ArrowRight");

    /*
     * Handbrake.
     *
     * Space
     */
    this.state.handbrake =
      this.isPressed("Space");

    /*
     * Nitro.
     *
     * Left Shift / Right Shift
     */
    this.state.nitro =
      this.isPressed("ShiftLeft") ||
      this.isPressed("ShiftRight");

    /*
     * Camera.
     *
     * C
     */
    this.state.camera =
      this.isPressed("KeyC");

    /*
     * Pause.
     *
     * Escape
     */
    this.state.pause =
      this.isPressed("Escape");
  }

  private isPressed(
    code: string,
  ): boolean {
    return this.keys.has(code);
  }

  getState(): InputState {
    return {
      ...this.state,
    };
  }

  consumeCameraPress(): boolean {
    const current =
      this.state.camera;

    const pressed =
      current &&
      !this.previousCamera;

    this.previousCamera =
      current;

    return pressed;
  }

  destroy(): void {
    window.removeEventListener(
      "keydown",
      this.keyDown,
    );

    window.removeEventListener(
      "keyup",
      this.keyUp,
    );

    this.keys.clear();

    this.previousCamera = false;

    this.state = {
      throttle: false,
      brake: false,

      steeringLeft: false,
      steeringRight: false,

      handbrake: false,

      nitro: false,

      camera: false,

      pause: false,
    };
  }
}