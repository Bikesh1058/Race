// Input Manager for Apex Horizon: Overdrive
// Captures keyboard, touch, and UI controls for vehicle movement, nitro, handbrake, and camera
// Supports direct W, S, A, D, Arrow keys, uppercase, lowercase, and keycodes

export interface InputState {
  throttle: boolean;
  brake: boolean;
  steeringLeft: boolean;
  steeringRight: boolean;
  handbrake: boolean;
  nitro: boolean;
  cameraToggle: boolean;
  pause: boolean;
  reset: boolean;
}

export class InputManager {
  private readonly keys = new Set<string>();
  private readonly virtualState: Partial<InputState> = {};

  private state: InputState = {
    throttle: false,
    brake: false,
    steeringLeft: false,
    steeringRight: false,
    handbrake: false,
    nitro: false,
    cameraToggle: false,
    pause: false,
    reset: false,
  };

  private prevCameraKey = false;
  private prevPauseKey = false;
  private prevResetKey = false;

  public onCameraToggle?: () => void;
  public onPauseToggle?: () => void;
  public onResetCar?: () => void;

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    // Prevent scrolling when pressing drive keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code) || ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
    if (e.code) this.keys.add(e.code);
    if (e.key) {
      this.keys.add(e.key);
      this.keys.add(e.key.toLowerCase());
      this.keys.add(e.key.toUpperCase());
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent): void => {
    if (e.code) this.keys.delete(e.code);
    if (e.key) {
      this.keys.delete(e.key);
      this.keys.delete(e.key.toLowerCase());
      this.keys.delete(e.key.toUpperCase());
    }
  };

  private readonly handleBlur = (): void => {
    this.keys.clear();
  };

  public initialize(): void {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  public update(): void {
    // W - UP: Throttle Forward (WASD, Arrow Keys, AZERTY Z)
    this.state.throttle =
      !!this.virtualState.throttle ||
      this.isPressed("KeyW") ||
      this.isPressed("w") ||
      this.isPressed("W") ||
      this.isPressed("ArrowUp") ||
      this.isPressed("Up") ||
      this.isPressed("KeyZ") ||
      this.isPressed("z") ||
      this.isPressed("Z");

    // S - DOWN: Brake / Reverse Backward
    this.state.brake =
      !!this.virtualState.brake ||
      this.isPressed("KeyS") ||
      this.isPressed("s") ||
      this.isPressed("S") ||
      this.isPressed("ArrowDown") ||
      this.isPressed("Down");

    // A - LEFT: Steer Left (WASD, Arrow Keys, AZERTY Q)
    this.state.steeringLeft =
      !!this.virtualState.steeringLeft ||
      this.isPressed("KeyA") ||
      this.isPressed("a") ||
      this.isPressed("A") ||
      this.isPressed("ArrowLeft") ||
      this.isPressed("Left") ||
      this.isPressed("KeyQ") ||
      this.isPressed("q") ||
      this.isPressed("Q");

    // D - RIGHT: Steer Right
    this.state.steeringRight =
      !!this.virtualState.steeringRight ||
      this.isPressed("KeyD") ||
      this.isPressed("d") ||
      this.isPressed("D") ||
      this.isPressed("ArrowRight") ||
      this.isPressed("Right");

    // Handbrake: Space
    this.state.handbrake =
      !!this.virtualState.handbrake ||
      this.isPressed("Space") ||
      this.isPressed(" ");

    // Nitro: Shift or N
    this.state.nitro =
      !!this.virtualState.nitro ||
      this.isPressed("ShiftLeft") ||
      this.isPressed("ShiftRight") ||
      this.isPressed("Shift") ||
      this.isPressed("KeyN") ||
      this.isPressed("n") ||
      this.isPressed("N");

    // Camera Switch: C
    const camPressed = !!this.virtualState.cameraToggle || this.isPressed("KeyC") || this.isPressed("c") || this.isPressed("C");
    if (camPressed && !this.prevCameraKey) {
      this.onCameraToggle?.();
    }
    this.prevCameraKey = camPressed;

    // Pause: Escape or P
    const pausePressed = !!this.virtualState.pause || this.isPressed("Escape") || this.isPressed("KeyP") || this.isPressed("p");
    if (pausePressed && !this.prevPauseKey) {
      this.onPauseToggle?.();
    }
    this.prevPauseKey = pausePressed;

    // Reset car: R
    const resetPressed = !!this.virtualState.reset || this.isPressed("KeyR") || this.isPressed("r");
    if (resetPressed && !this.prevResetKey) {
      this.onResetCar?.();
    }
    this.prevResetKey = resetPressed;
  }

  private isPressed(code: string): boolean {
    return this.keys.has(code);
  }

  public getState(): InputState {
    return { ...this.state };
  }

  // Virtual buttons for mobile / on-screen touch and HUD buttons
  public setVirtualInput(key: keyof InputState, value: boolean): void {
    this.virtualState[key] = value;
  }

  public destroy(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    this.keys.clear();
  }
}
