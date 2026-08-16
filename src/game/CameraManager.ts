import {
  Application,
  Color,
  Entity,
  Vec3,
} from "playcanvas";

import { GAME_CONFIG } from "../config/gameConfig";

export type CameraMode =
  | "chase"
  | "hood"
  | "cockpit"
  | "cinematic";

export class CameraManager {
  private readonly cameraEntity =
    new Entity("GameCamera");

  private readonly desiredPosition =
    new Vec3();

  private readonly lookAtPosition =
    new Vec3();

  private readonly currentPosition =
    new Vec3();

  private mode: CameraMode =
    "chase";

  private initialized =
    false;

  // ------------------------------------------------------------
  // INITIALIZE
  // ------------------------------------------------------------

  initialize(
    app: Application,
  ): void {
    if (this.initialized) {
      return;
    }

    this.cameraEntity.addComponent(
      "camera",
      {
        fov:
          GAME_CONFIG.camera.fov,

        nearClip:
          GAME_CONFIG.camera.nearClip,

        farClip:
          GAME_CONFIG.camera.farClip,

        clearColor:
          new Color(
            GAME_CONFIG.rendering
              .clearColor[0],

            GAME_CONFIG.rendering
              .clearColor[1],

            GAME_CONFIG.rendering
              .clearColor[2],

            GAME_CONFIG.rendering
              .clearColor[3],
          ),
      },
    );

    app.root.addChild(
      this.cameraEntity,
    );

    this.cameraEntity.setPosition(
      0,
      GAME_CONFIG.camera.chaseHeight,
      GAME_CONFIG.camera.chaseDistance,
    );

    this.currentPosition.copy(
      this.cameraEntity.getPosition(),
    );

    this.initialized = true;
  }

  // ------------------------------------------------------------
  // UPDATE
  // ------------------------------------------------------------

  update(
    dt: number,
    targetPosition: Vec3,
    forward: Vec3,
  ): void {
    if (!this.initialized) {
      return;
    }

    switch (this.mode) {
      case "chase":
        this.updateChase(
          dt,
          targetPosition,
          forward,
        );
        break;

      case "hood":
        this.updateHood(
          dt,
          targetPosition,
          forward,
        );
        break;

      case "cockpit":
        this.updateCockpit(
          dt,
          targetPosition,
          forward,
        );
        break;

      case "cinematic":
        this.updateCinematic(
          dt,
          targetPosition,
          forward,
        );
        break;
    }
  }

  // ------------------------------------------------------------
  // CHASE CAMERA
  // ------------------------------------------------------------

  private updateChase(
    dt: number,
    targetPosition: Vec3,
    forward: Vec3,
  ): void {
    const distance =
      GAME_CONFIG.camera.chaseDistance;

    const height =
      GAME_CONFIG.camera.chaseHeight;

    /*
     * Position the camera behind and above
     * the vehicle.
     */
    this.desiredPosition.set(
      targetPosition.x -
        forward.x * distance,

      targetPosition.y +
        height,

      targetPosition.z -
        forward.z * distance,
    );

    /*
     * Smooth camera movement.
     */
    const interpolation =
      1 -
      Math.exp(
        -GAME_CONFIG.camera
          .followSharpness *
          Math.max(dt, 0.001),
      );

    this.currentPosition.lerp(
      this.currentPosition,
      this.desiredPosition,
      interpolation,
    );

    this.cameraEntity.setPosition(
      this.currentPosition,
    );

    /*
     * Look slightly ahead of the vehicle.
     */
    this.lookAtPosition.set(
      targetPosition.x +
        forward.x * 3.0,

      targetPosition.y +
        GAME_CONFIG.camera
          .lookAtHeight,

      targetPosition.z +
        forward.z * 3.0,
    );

    this.cameraEntity.lookAt(
      this.lookAtPosition,
    );
  }

  // ------------------------------------------------------------
  // HOOD CAMERA
  // ------------------------------------------------------------

  private updateHood(
    dt: number,
    targetPosition: Vec3,
    forward: Vec3,
  ): void {
    const interpolation =
      1 -
      Math.exp(
        -14 *
          Math.max(dt, 0.001),
      );

    /*
     * Low forward-mounted camera.
     */
    this.desiredPosition.set(
      targetPosition.x +
        forward.x * 1.25,

      targetPosition.y + 1.05,

      targetPosition.z +
        forward.z * 1.25,
    );

    this.currentPosition.lerp(
      this.currentPosition,
      this.desiredPosition,
      interpolation,
    );

    this.cameraEntity.setPosition(
      this.currentPosition,
    );

    this.lookAtPosition.set(
      targetPosition.x +
        forward.x * 18,

      targetPosition.y + 1.0,

      targetPosition.z +
        forward.z * 18,
    );

    this.cameraEntity.lookAt(
      this.lookAtPosition,
    );
  }

  // ------------------------------------------------------------
  // COCKPIT CAMERA
  // ------------------------------------------------------------

  private updateCockpit(
    dt: number,
    targetPosition: Vec3,
    forward: Vec3,
  ): void {
    const interpolation =
      1 -
      Math.exp(
        -16 *
          Math.max(dt, 0.001),
      );

    /*
     * Approximate driver-eye position.
     */
    this.desiredPosition.set(
      targetPosition.x +
        forward.x * 0.35,

      targetPosition.y + 1.45,

      targetPosition.z +
        forward.z * 0.35,
    );

    this.currentPosition.lerp(
      this.currentPosition,
      this.desiredPosition,
      interpolation,
    );

    this.cameraEntity.setPosition(
      this.currentPosition,
    );

    this.lookAtPosition.set(
      targetPosition.x +
        forward.x * 30,

      targetPosition.y + 1.35,

      targetPosition.z +
        forward.z * 30,
    );

    this.cameraEntity.lookAt(
      this.lookAtPosition,
    );
  }

  // ------------------------------------------------------------
  // CINEMATIC CAMERA
  // ------------------------------------------------------------

  private updateCinematic(
    dt: number,
    targetPosition: Vec3,
    forward: Vec3,
  ): void {
    /*
     * Wider, lower chase angle.
     *
     * It remains attached to the vehicle rather
     * than becoming a detached spectator camera.
     */
    const distance =
      GAME_CONFIG.camera.chaseDistance *
      1.55;

    const height =
      GAME_CONFIG.camera.chaseHeight *
      0.78;

    this.desiredPosition.set(
      targetPosition.x -
        forward.x * distance,

      targetPosition.y +
        height,

      targetPosition.z -
        forward.z * distance,
    );

    const interpolation =
      1 -
      Math.exp(
        -5 *
          Math.max(dt, 0.001),
      );

    this.currentPosition.lerp(
      this.currentPosition,
      this.desiredPosition,
      interpolation,
    );

    this.cameraEntity.setPosition(
      this.currentPosition,
    );

    this.lookAtPosition.set(
      targetPosition.x +
        forward.x * 5,

      targetPosition.y + 0.8,

      targetPosition.z +
        forward.z * 5,
    );

    this.cameraEntity.lookAt(
      this.lookAtPosition,
    );
  }

  // ------------------------------------------------------------
  // CAMERA CYCLING
  // ------------------------------------------------------------

  cycleMode(): void {
    const modes: CameraMode[] = [
      "chase",
      "hood",
      "cockpit",
      "cinematic",
    ];

    const currentIndex =
      modes.indexOf(this.mode);

    const nextIndex =
      (currentIndex + 1) %
      modes.length;

    this.mode =
      modes[nextIndex];
  }

  // ------------------------------------------------------------
  // GETTERS
  // ------------------------------------------------------------

  getMode(): CameraMode {
    return this.mode;
  }

  getPosition(): Vec3 {
    return this.cameraEntity.getPosition();
  }

  getEntity(): Entity {
    return this.cameraEntity;
  }

  // ------------------------------------------------------------
  // DESTROY
  // ------------------------------------------------------------

  destroy(): void {
    this.cameraEntity.destroy();

    this.initialized =
      false;
  }
}