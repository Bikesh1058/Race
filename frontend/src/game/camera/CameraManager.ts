// Cinematic Camera System for Apex Horizon
// Dynamic Chase Camera with Speed-based FOV warp, drift counter-rotation, and Garage Orbit

import {
  type Application,
  Entity,
  Vec3,
} from "playcanvas";

export type CameraViewMode = "CHASE" | "HOOD" | "GARAGE_ORBIT" | "CINEMATIC_INTRO";

export class CameraManager {
  public entity!: Entity;
  private targetEntity: Entity | null = null;
  private mode: CameraViewMode = "CHASE";

  // Smoothed camera transform
  private currentPos = new Vec3(0, 3, -8);
  private currentLookAt = new Vec3(0, 1, 0);
  private currentFov = 65;

  // Orbit angle for Garage
  private orbitYaw = 0;
  private orbitPitch = 18;
  private orbitDistance = 7.5;

  // Camera Shake
  private shakeIntensity = 0;

  public initialize(app: Application): void {
    this.entity = new Entity("MainCamera", app);
    app.root.addChild(this.entity);

    this.entity.addComponent("camera", {
      clearColor: [0.03, 0.04, 0.06, 1.0],
      fov: 65,
      nearClip: 0.15,
      farClip: 3500,
    });
  }

  public setTarget(target: Entity): void {
    this.targetEntity = target;
  }

  public setMode(mode: CameraViewMode): void {
    this.mode = mode;
  }

  public getMode(): CameraViewMode {
    return this.mode;
  }

  public cycleNextView(): CameraViewMode {
    if (this.mode === "CHASE") {
      this.mode = "HOOD";
    } else if (this.mode === "HOOD") {
      this.mode = "CHASE";
    }
    return this.mode;
  }

  public triggerShake(intensity = 0.4): void {
    this.shakeIntensity = Math.min(1.0, this.shakeIntensity + intensity);
  }

  public update(
    dt: number,
    speedKmh: number,
    isNitro: boolean,
    isDrifting: boolean,
    driftAngleDeg: number
  ): void {
    if (!this.targetEntity || !this.entity.camera) return;

    const targetPos = this.targetEntity.getPosition();
    const targetEuler = this.targetEntity.getEulerAngles();
    const headingRad = (targetEuler.y * Math.PI) / 180;

    // Decay shake
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.5);
    const shakeOffsetX = (Math.random() * 2 - 1) * this.shakeIntensity * 0.12;
    const shakeOffsetY = (Math.random() * 2 - 1) * this.shakeIntensity * 0.08;

    if (this.mode === "CHASE") {
      // Dynamic FOV: 65 at rest up to 84 at top speed + nitro warp
      const normalizedSpeed = Math.min(1.0, speedKmh / 360);
      const targetFov = 64 + normalizedSpeed * 14 + (isNitro ? 8 : 0);
      this.currentFov += (targetFov - this.currentFov) * Math.min(1.0, 6 * dt);
      this.entity.camera.fov = this.currentFov;

      // Chase distance & height scale slightly with speed
      const chaseDist = 6.8 + normalizedSpeed * 1.6;
      const chaseHeight = 2.4 + normalizedSpeed * 0.4;

      // Drift counter-angle: camera swings outward during drift
      const driftOffsetAngle = isDrifting ? (driftAngleDeg * 0.015 * Math.sign(driftAngleDeg)) : 0;
      const camHeading = headingRad + driftOffsetAngle;

      const idealX = targetPos.x - Math.sin(camHeading) * chaseDist;
      const idealY = targetPos.y + chaseHeight;
      const idealZ = targetPos.z - Math.cos(camHeading) * chaseDist;

      // Smooth camera interpolation (lag behind vehicle for sense of weight)
      const followSharpness = 8.5;
      this.currentPos.x += (idealX - this.currentPos.x) * Math.min(1.0, followSharpness * dt);
      this.currentPos.y += (idealY - this.currentPos.y) * Math.min(1.0, followSharpness * dt);
      this.currentPos.z += (idealZ - this.currentPos.z) * Math.min(1.0, followSharpness * dt);

      this.entity.setPosition(
        this.currentPos.x + shakeOffsetX,
        this.currentPos.y + shakeOffsetY,
        this.currentPos.z
      );

      // Look slightly ahead of the vehicle
      const lookAheadDist = 6.0;
      const targetLookX = targetPos.x + Math.sin(headingRad) * lookAheadDist;
      const targetLookY = targetPos.y + 1.2;
      const targetLookZ = targetPos.z + Math.cos(headingRad) * lookAheadDist;

      this.currentLookAt.x += (targetLookX - this.currentLookAt.x) * Math.min(1.0, 10 * dt);
      this.currentLookAt.y += (targetLookY - this.currentLookAt.y) * Math.min(1.0, 10 * dt);
      this.currentLookAt.z += (targetLookZ - this.currentLookAt.z) * Math.min(1.0, 10 * dt);

      this.entity.lookAt(this.currentLookAt);

    } else if (this.mode === "HOOD") {
      this.entity.camera.fov = 76 + (isNitro ? 8 : 0);

      // Camera placed right on the hood / windshield
      const hoodOffsetDist = 0.8;
      const hoodX = targetPos.x + Math.sin(headingRad) * hoodOffsetDist;
      const hoodY = targetPos.y + 0.95;
      const hoodZ = targetPos.z + Math.cos(headingRad) * hoodOffsetDist;

      this.entity.setPosition(hoodX + shakeOffsetX, hoodY + shakeOffsetY, hoodZ);

      const lookAheadDist = 18.0;
      this.entity.lookAt(
        targetPos.x + Math.sin(headingRad) * lookAheadDist,
        targetPos.y + 0.9,
        targetPos.z + Math.cos(headingRad) * lookAheadDist
      );

    } else if (this.mode === "GARAGE_ORBIT") {
      this.entity.camera.fov = 52;
      this.orbitYaw += 18 * dt; // Slow turntable rotation

      const radYaw = (this.orbitYaw * Math.PI) / 180;
      const radPitch = (this.orbitPitch * Math.PI) / 180;

      const camX = targetPos.x + Math.sin(radYaw) * Math.cos(radPitch) * this.orbitDistance;
      const camY = targetPos.y + Math.sin(radPitch) * this.orbitDistance;
      const camZ = targetPos.z + Math.cos(radYaw) * Math.cos(radPitch) * this.orbitDistance;

      this.entity.setPosition(camX, camY, camZ);
      this.entity.lookAt(targetPos.x, targetPos.y + 0.6, targetPos.z);
    }
  }

  public setOrbitDistance(dist: number): void {
    this.orbitDistance = Math.max(4.5, Math.min(14, dist));
  }

  public rotateOrbit(deltaX: number, deltaY: number): void {
    this.orbitYaw += deltaX * 0.4;
    this.orbitPitch = Math.max(5, Math.min(55, this.orbitPitch - deltaY * 0.3));
  }
}
