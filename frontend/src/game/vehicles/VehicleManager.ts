// Vehicle Manager for Apex Horizon
// Bridges input, arcade physics, PlayCanvas entity hierarchy, and visual wheel/suspension animations

import {
  type Application,
  Entity,
  Vec3,
} from "playcanvas";

import type { InputState } from "../engine/InputManager";
import { VehiclePhysics, type PhysicsTelemetry } from "../physics/VehiclePhysics";
import {
  VEHICLE_ROSTER,
  type CarModelDefinition,
  type VehicleCustomization,
  calculateUpgradedStats,
  type VehiclePerformanceUpgrades,
} from "./VehicleRoster";
import { VehicleMeshBuilder, type BuiltVehicleParts } from "./VehicleMeshBuilder";

export class VehicleManager {
  private app!: Application;
  public root!: Entity;
  private carDef!: CarModelDefinition;
  private custom!: VehicleCustomization;
  private upgrades: VehiclePerformanceUpgrades = {
    engineStage: 0,
    turboStage: 0,
    tireStage: 0,
    brakesStage: 0,
    nitroStage: 0,
  };

  private physics!: VehiclePhysics;
  private parts: BuiltVehicleParts | null = null;

  private wheelRotation = 0;
  private currentSteerVisual = 0;

  public initialize(
    app: Application,
    carDef: CarModelDefinition = VEHICLE_ROSTER[0],
    custom?: VehicleCustomization
  ): void {
    this.app = app;
    this.root = new Entity("PlayerVehicleRoot", app);
    this.app.root.addChild(this.root);
    this.setCar(carDef, custom);
  }

  public setCar(
    carDef: CarModelDefinition,
    custom?: VehicleCustomization,
    upgrades?: VehiclePerformanceUpgrades
  ): void {
    this.carDef = carDef;
    if (upgrades) {
      this.upgrades = upgrades;
    }
    this.custom = custom ?? {
      color: carDef.defaultColor,
      finish: carDef.defaultFinish,
      rimColor: "#cccccc",
      caliperColor: "#ff0044",
      spoilerType: carDef.chassis.hasSpoiler ? "gt-wing" : "stock",
      neonUnderglow: true,
      neonColor: carDef.accentColor,
    };

    // Clean up old visual mesh
    if (this.parts) {
      this.parts.root.destroy();
      this.parts = null;
    }

    // Build new 3D mesh
    this.parts = VehicleMeshBuilder.buildVehicle(this.app, this.carDef, this.custom);
    this.root.addChild(this.parts.root);

    // Initialize physics with upgraded stats
    const stats = calculateUpgradedStats(this.carDef, this.upgrades);
    if (!this.physics) {
      this.physics = new VehiclePhysics({
        id: carDef.id,
        name: carDef.name,
        tier: carDef.category as any,
        topSpeedKmh: stats.topSpeedKmh,
        acceleration: stats.acceleration,
        handling: stats.handling,
        braking: stats.braking,
        driftCapability: stats.driftCapability,
        nitroBoost: stats.nitroBoost,
        weightKg: stats.weightKg,
      });
    } else {
      this.physics.setStats({
        id: carDef.id,
        name: carDef.name,
        tier: carDef.category as any,
        topSpeedKmh: stats.topSpeedKmh,
        acceleration: stats.acceleration,
        handling: stats.handling,
        braking: stats.braking,
        driftCapability: stats.driftCapability,
        nitroBoost: stats.nitroBoost,
        weightKg: stats.weightKg,
      });
    }
  }

  public updatePaint(color: string, finish: VehicleCustomization["finish"]): void {
    this.custom.color = color;
    this.custom.finish = finish;
    if (this.parts) {
      VehicleMeshBuilder.updatePaintMaterial(this.parts.bodyMaterial, color, finish);
    }
  }

  public update(dt: number, input: InputState, surfaceGrip = 1.0): void {
    if (!this.physics || !this.parts) return;

    // Convert boolean keyboard inputs to analog rates
    const throttle = input.throttle ? 1.0 : 0.0;
    const brake = input.brake ? 1.0 : 0.0;
    let steer = 0.0;
    if (input.steeringLeft) steer -= 1.0;
    if (input.steeringRight) steer += 1.0;

    // Update physics simulation
    this.physics.update(
      dt,
      throttle,
      brake,
      steer,
      input.handbrake,
      input.nitro,
      surfaceGrip
    );

    // Synchronize 3D entity position & rotation
    const rad = this.physics.heading;
    const degY = (rad * 180) / Math.PI;

    this.root.setPosition(this.physics.x, this.physics.y, this.physics.z);
    this.root.setEulerAngles(0, degY, 0);

    // Chassis dynamic body roll and pitch (plus airtime pitch attitude)
    let pitchDeg = (this.physics.pitch * 180) / Math.PI;
    if (this.physics.isAirborne) {
      pitchDeg -= Math.min(12, this.physics.verticalVelocity * 0.7);
    }
    const rollDeg = (this.physics.roll * 180) / Math.PI;
    this.parts.chassis.setLocalEulerAngles(pitchDeg, 0, rollDeg);

    // Front steering wheel visual pivot (inverted to match screen-space turning)
    const targetSteerAngle = -steer * 34; // up to 34 degrees for realistic wheel turn
    this.currentSteerVisual += (targetSteerAngle - this.currentSteerVisual) * Math.min(1.0, 18 * dt);
    this.parts.steerPivots[0].setLocalEulerAngles(0, this.currentSteerVisual, 0);
    this.parts.steerPivots[1].setLocalEulerAngles(0, this.currentSteerVisual, 0);

    // Dynamic Reactive Taillight / Brake Light
    const isBraking = brake > 0;
    const taillightGlow = isBraking ? 3.4 : 1.1;
    this.parts.taillightMaterial.emissive.set(taillightGlow, taillightGlow * 0.05, taillightGlow * 0.08);
    this.parts.taillightMaterial.update();

    // Wheel spin rotation proportional to road speed
    const wheelCircumference = 2 * Math.PI * this.carDef.chassis.wheelRadius;
    const spinRateDeg = ((this.physics.speed / wheelCircumference) * 360) * dt;
    this.wheelRotation = (this.wheelRotation + spinRateDeg) % 360;

    this.parts.frontLeftWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
    this.parts.frontRightWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
    this.parts.rearLeftWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
    this.parts.rearRightWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);

    // Nitro exhaust flame animation
    const isNitro = this.physics.isNitroActive;
    this.parts.exhaustFlames[0].enabled = isNitro;
    this.parts.exhaustFlames[1].enabled = isNitro;
    if (isNitro) {
      const flicker = 0.8 + Math.random() * 0.4;
      this.parts.exhaustFlames[0].setLocalScale(0.16 * flicker, 0.65 * flicker, 0.16 * flicker);
      this.parts.exhaustFlames[1].setLocalScale(0.16 * flicker, 0.65 * flicker, 0.16 * flicker);
    }
  }

  public getTelemetry(steerInput = 0, throttle = 0, brake = 0): PhysicsTelemetry {
    return this.physics.getTelemetry(steerInput, throttle, brake);
  }

  public getPhysics(): VehiclePhysics {
    return this.physics;
  }

  public getCarDef(): CarModelDefinition {
    return this.carDef;
  }

  public getCustomization(): VehicleCustomization {
    return this.custom;
  }

  public getPosition(): Vec3 {
    return this.root.getPosition();
  }

  public setPosition(x: number, y: number, z: number, headingRad = 0): void {
    this.physics.setPosition(x, y, z, headingRad);
    this.root.setPosition(x, y, z);
    this.root.setEulerAngles(0, (headingRad * 180) / Math.PI, 0);
  }

  public launchJump(verticalForce = 15.5): void {
    this.physics.launchJump(verticalForce);
  }

  public applyBoostPad(): void {
    this.physics.applyBoostPad();
  }

  public triggerSpeedTrap(kmh: number): void {
    this.physics.triggerSpeedTrap(kmh);
  }

  public setGroundHeight(h: number): void {
    this.physics.setGroundHeight(h);
  }
}
