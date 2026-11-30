// AI Racing Opponents Engine for Apex Horizon
// Drives dynamic 3D vehicles along race splines with competitive AI behaviors

import {
  type Application,
  Entity,
  Vec3,
} from "playcanvas";

import { TrackSpline } from "../world/TrackSpline";
import {
  VEHICLE_ROSTER,
  type CarModelDefinition,
  type VehicleCustomization,
} from "../vehicles/VehicleRoster";
import { VehicleMeshBuilder, type BuiltVehicleParts } from "../vehicles/VehicleMeshBuilder";

export interface AIDriverProfile {
  name: string;
  carId: string;
  color: string;
  skill: number; // 0.85 to 1.15 speed factor
  aggressiveness: number;
}

export const AI_ROSTER: AIDriverProfile[] = [
  { name: "Marcus Vance", carId: "solaris-spectre", color: "#ff1133", skill: 1.02, aggressiveness: 0.8 },
  { name: "Kaito Tanaka", carId: "shadow-drift-tsr", color: "#7700ff", skill: 0.98, aggressiveness: 0.9 },
  { name: "Jax Sterling", carId: "dominator-rt69", color: "#ff8800", skill: 0.96, aggressiveness: 0.85 },
  { name: "Elena Rostova", carId: "neo-cyber-x1", color: "#00ffcc", skill: 1.04, aggressiveness: 0.75 },
  { name: "Cole Walker", carId: "valley-stratos-rally", color: "#33bb55", skill: 0.95, aggressiveness: 0.7 },
  { name: "Victor Stone", carId: "apex-vortex-gt", color: "#0077ff", skill: 1.05, aggressiveness: 0.95 },
];

export class AIOpponent {
  public readonly id: string;
  public readonly name: string;
  public root!: Entity;
  public readonly carDef: CarModelDefinition;
  private readonly spline: TrackSpline;
  private readonly profile: AIDriverProfile;

  private parts!: BuiltVehicleParts;

  // Spatial & Racing State
  public distanceAlongTrack = 0;
  public currentLap = 1;
  public speed = 0; // m/s
  public heading = 0; // rad
  public lateralLaneOffset = 0; // -3 to +3 meters for overtaking/lane positioning
  public isFinished = false;
  public finishTime = 0;

  private wheelRotation = 0;
  private currentSteerVisual = 0;

  constructor(
    id: string,
    profile: AIDriverProfile,
    spline: TrackSpline,
    startDistance: number,
    laneOffset: number
  ) {
    this.id = id;
    this.name = profile.name;
    this.profile = profile;
    this.spline = spline;
    this.distanceAlongTrack = startDistance;
    this.lateralLaneOffset = laneOffset;

    // Find car definition
    this.carDef = VEHICLE_ROSTER.find((c) => c.id === profile.carId) ?? VEHICLE_ROSTER[1];
  }

  public initialize(app: Application): void {
    this.root = new Entity(`AI_${this.id}_${this.profile.name.replace(/\s+/g, "_")}`, app);
    app.root.addChild(this.root);

    const custom: VehicleCustomization = {
      color: this.profile.color,
      finish: "metallic",
      rimColor: "#222222",
      caliperColor: "#ffaa00",
      spoilerType: "gt-wing",
      neonUnderglow: false,
      neonColor: this.profile.color,
    };

    this.parts = VehicleMeshBuilder.buildVehicle(app, this.carDef, custom);
    this.root.addChild(this.parts.root);

    // Initial position on track
    this.updateTransform(0);
  }

  public update(dt: number, raceActive: boolean): void {
    if (!raceActive || this.isFinished) return;

    // Target speed based on car specs, AI skill, and track curvature
    const baseTopSpeedMs = (this.carDef.baseStats.topSpeedKmh / 3.6) * this.profile.skill;

    // Curvature check: look ahead 35 meters
    const currentPoint = this.spline.getPointAtDistance(this.distanceAlongTrack);
    const lookAheadPoint = this.spline.getPointAtDistance(this.distanceAlongTrack + 35);
    const dx = lookAheadPoint.x - currentPoint.x;
    const dz = lookAheadPoint.z - currentPoint.z;
    const lookAngle = Math.atan2(dx, dz);
    const angleDiff = Math.abs(lookAngle - this.heading);
    this.currentSteerVisual = Math.max(-25, Math.min(25, (lookAngle - this.heading) * 35));

    // Slow down in corners
    const curveFactor = Math.max(0.48, 1.0 - (angleDiff / Math.PI) * 1.8);
    const targetSpeed = baseTopSpeedMs * curveFactor;

    // Smooth acceleration and braking
    if (this.speed < targetSpeed) {
      this.speed += 14.0 * (this.carDef.baseStats.acceleration / 9.0) * dt;
    } else {
      this.speed -= 22.0 * dt;
    }

    // Advance along track
    this.distanceAlongTrack += this.speed * dt;

    // Lap counting
    if (this.spline.isLoop && this.distanceAlongTrack >= this.spline.totalLength) {
      this.distanceAlongTrack -= this.spline.totalLength;
      this.currentLap++;
    }

    this.updateTransform(dt);
  }

  private updateTransform(dt: number): void {
    const centerPos = this.spline.getPointAtDistance(this.distanceAlongTrack);
    const nextPos = this.spline.getPointAtDistance(this.distanceAlongTrack + 4);

    const tangentX = nextPos.x - centerPos.x;
    const tangentZ = nextPos.z - centerPos.z;
    const len = Math.max(0.001, Math.sqrt(tangentX * tangentX + tangentZ * tangentZ));

    const normalX = -tangentZ / len;
    const normalZ = tangentX / len;

    // Add lateral lane offset
    const posX = centerPos.x + normalX * this.lateralLaneOffset;
    const posY = centerPos.y + 0.45;
    const posZ = centerPos.z + normalZ * this.lateralLaneOffset;

    // Target heading
    const targetHeading = Math.atan2(tangentX, tangentZ);
    this.heading = targetHeading;

    this.root.setPosition(posX, posY, posZ);
    this.root.setEulerAngles(0, (this.heading * 180) / Math.PI, 0);

    // Visual wheel animation
    if (this.parts && dt > 0) {
      const wheelCircumference = 2 * Math.PI * this.carDef.chassis.wheelRadius;
      const spinRateDeg = ((this.speed / wheelCircumference) * 360) * dt;
      this.wheelRotation = (this.wheelRotation + spinRateDeg) % 360;

      // Visual steering
      this.parts.steerPivots[0].setLocalEulerAngles(0, this.currentSteerVisual, 0);
      this.parts.steerPivots[1].setLocalEulerAngles(0, this.currentSteerVisual, 0);

      this.parts.frontLeftWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
      this.parts.frontRightWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
      this.parts.rearLeftWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
      this.parts.rearRightWheel.setLocalEulerAngles(this.wheelRotation, 0, 0);
    }
  }

  public getPosition(): Vec3 {
    return this.root.getPosition();
  }

  public destroy(): void {
    this.root.destroy();
  }
}
