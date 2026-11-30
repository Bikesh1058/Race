// Realistic Arcade-Simulation Vehicle Physics Engine for Apex Horizon: Overdrive
// Features authentic vehicle weight, suspension weight transfer (pitch dive & roll),
// Pacejka-inspired tire grip curves, 6-speed dual clutch transmission, mega-jump airtime, and responsive WASD controls

export interface VehicleStats {
  id: string;
  name: string;
  tier: "Supercar" | "Hypercar" | "Drift Beast" | "Muscle" | "Track Spec" | "Tuned JDM";
  topSpeedKmh: number;    // e.g. 388 km/h
  acceleration: number;    // 0-10 rating
  handling: number;        // 0-10 rating
  braking: number;         // 0-10 rating
  driftCapability: number; // 0-10 rating
  nitroBoost: number;      // 0-10 rating
  weightKg: number;        // e.g. 1480 kg (realistic mass)
}

export interface PhysicsTelemetry {
  speedKmh: number;
  speedMph: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  steerAngle: number;
  isDrifting: boolean;
  driftAngleDeg: number;
  driftScore: number;
  driftMultiplier: number;
  slipIntensity: number;
  nitroPercent: number;
  isNitroActive: boolean;
  posX: number;
  posY: number;
  posZ: number;
  headingRad: number;
  suspensionCompression: [number, number, number, number]; // FL, FR, RL, RR
  isAirborne: boolean;
  airTime: number;
  lastStuntText: string;
  stuntScore: number;
}

export class VehiclePhysics {
  // Vehicle Parameters
  private stats: VehicleStats;
  public mass = 1480; // kg
  private readonly wheelbase = 2.75; // meters
  private readonly trackWidth = 1.88; // meters
  private readonly cgHeight = 0.42; // Center of gravity height in meters

  // Spatial Coordinates
  public x = 0;
  public y = 0.52;
  public z = 0;
  public heading = 0; // In radians (0 = along +Z axis)
  public pitch = 0;   // In radians (body dive under braking / squat under accel)
  public roll = 0;    // In radians (body roll under lateral cornering)

  // Vertical Motion & Stunt Airtime
  public verticalVelocity = 0;
  public groundHeight = 0.52;
  public isAirborne = false;
  public airTime = 0;
  public lastStuntText = "";
  public stuntScore = 0;
  private stuntTimer = 0;

  // Velocities (Local Car Coordinates)
  public speed = 0;            // m/s forward velocity (+ = forward, - = reverse)
  public lateralVelocity = 0;  // m/s lateral slip velocity (+ = sliding right)
  public yawRate = 0;          // rad/s angular turning rate
  private prevSpeed = 0;

  // Drivetrain & 6-Speed Transmission
  public rpm = 950;
  public gear = 1;
  private readonly gearRatios = [3.82, 2.36, 1.68, 1.29, 1.02, 0.82];
  private readonly finalDrive = 3.65;
  private readonly idleRpm = 950;
  private readonly maxRpm = 8800;

  // Suspension & Weight Transfer Simulation
  public suspensionFL = 0;
  public suspensionFR = 0;
  public suspensionRL = 0;
  public suspensionRR = 0;

  // Nitro System
  public nitroPercent = 100;
  public isNitroActive = false;
  private readonly nitroDrainRate = 28; // % per sec
  private readonly nitroRechargeRate = 12; // % per sec

  // Drift System
  public isDrifting = false;
  public driftAngleDeg = 0;
  public driftScore = 0;
  public driftMultiplier = 1.0;
  private driftTimer = 0;
  public slipIntensity = 0;

  // Steer rack position (with self-centering caster)
  private currentSteerRack = 0;

  constructor(stats: VehicleStats) {
    this.stats = stats;
    this.mass = stats.weightKg || 1480;
  }

  public setStats(newStats: VehicleStats): void {
    this.stats = newStats;
    this.mass = newStats.weightKg || 1480;
  }

  public setPosition(x: number, y: number, z: number, headingRad = 0): void {
    this.x = x;
    this.y = y;
    this.groundHeight = y;
    this.z = z;
    this.heading = headingRad;
    this.speed = 0;
    this.lateralVelocity = 0;
    this.verticalVelocity = 0;
    this.yawRate = 0;
    this.pitch = 0;
    this.roll = 0;
    this.isAirborne = false;
    this.airTime = 0;
    this.rpm = this.idleRpm;
    this.gear = 1;
    this.driftScore = 0;
    this.driftMultiplier = 1;
    this.currentSteerRack = 0;
  }

  public setGroundHeight(h: number): void {
    this.groundHeight = h;
    if (!this.isAirborne) {
      this.y = h;
    }
  }

  public launchJump(verticalForce = 15.5): void {
    this.verticalVelocity = verticalForce;
    this.isAirborne = true;
    this.lastStuntText = "MEGA JUMP! 🚀";
    this.stuntTimer = 2.0;
  }

  public applyBoostPad(): void {
    this.speed = Math.max(this.speed * 1.5, 95.0); // Surge to 340+ km/h
    this.lastStuntText = "NITRO BOOST PAD! ⚡ +300 PTS";
    this.stuntScore += 300;
    this.stuntTimer = 2.5;
  }

  public triggerSpeedTrap(kmh: number): void {
    const stars = kmh > 300 ? "★★★" : kmh > 240 ? "★★" : "★";
    this.lastStuntText = `SPEED TRAP: ${Math.round(kmh)} KM/H! ${stars}`;
    this.stuntScore += 500;
    this.stuntTimer = 3.0;
  }

  public update(
    dt: number,
    throttleInput: number, // 0 to 1 (W / ArrowUp)
    brakeInput: number,    // 0 to 1 (S / ArrowDown)
    steerInput: number,    // -1 to 1 (A / Left to D / Right)
    handbrakeInput: boolean,
    nitroInput: boolean,
    surfaceGrip = 1.0
  ): void {
    const safeDt = Math.max(0.001, Math.min(dt, 0.05));
    const speedKmh = Math.abs(this.speed * 3.6);

    // Stunt timer decay
    if (this.stuntTimer > 0) {
      this.stuntTimer -= safeDt;
      if (this.stuntTimer <= 0) {
        this.lastStuntText = "";
      }
    }

    // 1. VERTICAL MOTION & AIRTIME GRAVITY
    if (this.isAirborne || this.y > this.groundHeight + 0.05) {
      this.isAirborne = true;
      this.airTime += safeDt;
      // Gravity pulling car back to ground
      this.verticalVelocity -= 26.0 * safeDt;
      this.y += this.verticalVelocity * safeDt;

      // Landing detection
      if (this.y <= this.groundHeight) {
        this.y = this.groundHeight;
        this.verticalVelocity = 0;
        if (this.airTime > 0.45) {
          const airScore = Math.floor(this.airTime * 450);
          this.stuntScore += airScore;
          this.lastStuntText = `AIRTIME ${this.airTime.toFixed(1)}s! +${airScore} PTS`;
          this.stuntTimer = 2.5;
        }
        this.isAirborne = false;
        this.airTime = 0;
      }
    } else {
      this.y = this.groundHeight;
      this.verticalVelocity = 0;
      this.isAirborne = false;
      this.airTime = 0;
    }

    // 2. NITRO BOOST SYSTEM
    if (nitroInput && this.nitroPercent > 5 && (throttleInput > 0.1 || this.speed > 5)) {
      this.isNitroActive = true;
      this.nitroPercent = Math.max(0, this.nitroPercent - this.nitroDrainRate * safeDt);
    } else {
      this.isNitroActive = false;
      const rechargeFactor = this.isDrifting ? 3.5 : 1.0;
      this.nitroPercent = Math.min(100, this.nitroPercent + this.nitroRechargeRate * rechargeFactor * safeDt);
    }

    // 3. SPEED-SENSITIVE STEERING & SELF-CENTERING CASTER
    // Responsive at city speeds (~34° rack), stabilized at 320+ km/h (~14° rack)
    const speedRatio = Math.min(1.0, speedKmh / 320);
    const maxSteerAngle = (0.62 - speedRatio * 0.38) * (this.stats.handling / 9.0);
    const targetRack = steerInput * maxSteerAngle;
    const steerSpeed = 10.5; // Rapid responsive steering rack
    this.currentSteerRack += (targetRack - this.currentSteerRack) * Math.min(1.0, steerSpeed * safeDt);

    // 4. ENGINE POWER & WEIGHT TRANSFER
    const topSpeedMs = (this.stats.topSpeedKmh / 3.6) * (this.isNitroActive ? 1.18 : 1.0);
    const accelScale = (this.stats.acceleration / 8.2) * (this.isNitroActive ? 1.65 : 1.0);
    
    // Torque delivery with punchy low-end response
    const normalizedRpm = Math.max(0, Math.min(1, (this.rpm - this.idleRpm) / (this.maxRpm - this.idleRpm)));
    const engineTorque = (Math.sin(normalizedRpm * Math.PI * 0.82 + 0.18) * 0.45 + 0.65) * 580 * accelScale;
    const currentGearRatio = (this.gearRatios[this.gear - 1] ?? 1.0) * this.finalDrive;
    const wheelDriveForce = (engineTorque * currentGearRatio) / 0.33;

    // Longitudinal drive force (W - UP / Throttle Forward)
    let driveForce = 0;
    let brakeForce = 0;
    if (throttleInput > 0 && this.speed < topSpeedMs) {
      if (this.speed < -0.3) {
        // Immediately halt reverse motion and transition to forward drive
        brakeForce += 38.0;
      } else {
        driveForce = throttleInput * (wheelDriveForce / this.mass) * 11.5 * surfaceGrip;
      }
    }

    // Braking & Seamless Reverse (S - DOWN / Brake & Reverse Backward)
    const brakeForceRating = (this.stats.braking / 8.8) * 38.0;
    if (brakeInput > 0) {
      if (this.speed > 0.4) {
        brakeForce = brakeInput * brakeForceRating;
      } else {
        // Instant seamless reverse backward
        driveForce = -brakeInput * 16.5 * surfaceGrip;
      }
    }

    // Handbrake locking
    if (handbrakeInput) {
      brakeForce += 22.0;
    }

    // Aerodynamic Drag & Rolling Resistance
    const aeroDrag = 0.0016 * this.speed * Math.abs(this.speed);
    const rollingResistance = 1.0 * Math.sign(this.speed);

    // Forward Acceleration
    const netForwardAcc = driveForce - (brakeForce * Math.sign(this.speed)) - aeroDrag - rollingResistance;
    this.speed += netForwardAcc * safeDt;

    // Eliminate micro-jitter when stopped
    if (Math.abs(this.speed) < 0.10 && throttleInput === 0 && brakeInput === 0) {
      this.speed = 0;
    }

    // 5. SUSPENSION WEIGHT TRANSFER (PITCH DIVE & SQUAT)
    const longitudinalAcc = (this.speed - this.prevSpeed) / safeDt;
    this.prevSpeed = this.speed;
    const weightShiftRatio = (this.cgHeight / this.wheelbase) * (longitudinalAcc / 9.81);

    const targetPitch = -Math.max(-0.11, Math.min(0.09, weightShiftRatio * 0.48));
    const suspensionFrequency = 14.0;
    this.pitch += (targetPitch - this.pitch) * Math.min(1.0, suspensionFrequency * safeDt);

    // 6. CORNERING & STEERING (A - LEFT, D - RIGHT)
    const baseLateralGrip = 11.5 * surfaceGrip * (this.stats.driftCapability / 9.0);
    const isHandbrakeSlide = handbrakeInput && speedKmh > 16;
    const isPowerOversteer = Math.abs(this.currentSteerRack) > 0.22 && speedKmh > 30 && throttleInput > 0.3;
    
    let tireGripFactor = 1.0;
    if (isHandbrakeSlide) {
      tireGripFactor = 0.32; // Sharp loss of rear traction
    } else if (isPowerOversteer) {
      tireGripFactor = 0.58;
    }

    // Yaw rotation rate (allows car to turn at ANY speed, including starting from stop)
    // In PlayCanvas looking along +Z: +X is screen left, and -X is screen right.
    // A (steer left, negative rack) -> positive yaw -> heading increases (+X) -> turns screen LEFT
    // D (steer right, positive rack) -> negative yaw -> heading decreases (-X) -> turns screen RIGHT
    const turnResponsiveness = Math.max(0.65, Math.min(speedKmh / 25, 1.0));
    const reverseSign = this.speed < -0.2 ? -1.0 : 1.0;
    this.yawRate = -this.currentSteerRack * 2.8 * turnResponsiveness * reverseSign * (isHandbrakeSlide ? 1.85 : 1.0);
    this.heading += this.yawRate * safeDt;

    // Lateral velocity damping
    const lateralDamping = baseLateralGrip * tireGripFactor * 4.4;
    this.lateralVelocity += (-this.lateralVelocity) * Math.min(1.0, lateralDamping * safeDt);

    // Centrifugal sliding
    if ((isHandbrakeSlide || isPowerOversteer) && speedKmh > 22) {
      this.lateralVelocity += this.currentSteerRack * (speedKmh * 0.062);
    }

    // Drift Angle & Scoring
    const totalSpeed = Math.sqrt(this.speed * this.speed + this.lateralVelocity * this.lateralVelocity);
    if (totalSpeed > 3.5) {
      const slipAngleRad = Math.atan2(this.lateralVelocity, Math.abs(this.speed));
      this.driftAngleDeg = Math.abs((slipAngleRad * 180) / Math.PI);
    } else {
      this.driftAngleDeg = 0;
    }

    this.isDrifting = this.driftAngleDeg > 9 && speedKmh > 30;
    this.slipIntensity = Math.min(1.0, (this.driftAngleDeg / 38) + (handbrakeInput ? 0.65 : 0));

    if (this.isDrifting) {
      this.driftTimer += safeDt;
      this.driftMultiplier = Math.min(5.0, 1.0 + Math.floor(this.driftTimer / 1.0) * 0.5);
      this.driftScore += Math.floor(this.driftAngleDeg * (speedKmh / 42) * this.driftMultiplier * safeDt * 26);
    } else {
      this.driftTimer = Math.max(0, this.driftTimer - safeDt * 2.2);
      if (this.driftTimer === 0) {
        this.driftMultiplier = 1.0;
      }
    }

    // 7. LATERAL WEIGHT TRANSFER & BODY ROLL
    const centrifugalG = (this.speed * this.yawRate) / 9.81;
    const targetRoll = -Math.max(-0.13, Math.min(0.13, (this.cgHeight / this.trackWidth) * centrifugalG * 0.48));
    this.roll += (targetRoll - this.roll) * Math.min(1.0, 11.0 * safeDt);

    // 4-Wheel Suspension Spring Travel
    this.suspensionFL = Math.max(-0.07, Math.min(0.07, targetPitch - targetRoll));
    this.suspensionFR = Math.max(-0.07, Math.min(0.07, targetPitch + targetRoll));
    this.suspensionRL = Math.max(-0.07, Math.min(0.07, -targetPitch - targetRoll));
    this.suspensionRR = Math.max(-0.07, Math.min(0.07, -targetPitch + targetRoll));

    // 8. TRANSMISSION SHIFTING & FLYWHEEL RPM
    this.updateTransmission(throttleInput, speedKmh);

    // 9. WORLD POSITION INTEGRATION
    const forwardX = Math.sin(this.heading);
    const forwardZ = Math.cos(this.heading);
    const sideX = Math.cos(this.heading);
    const sideZ = -Math.sin(this.heading);

    this.x += (forwardX * this.speed + sideX * this.lateralVelocity) * safeDt;
    this.z += (forwardZ * this.speed + sideZ * this.lateralVelocity) * safeDt;
  }

  private updateTransmission(throttle: number, speedKmh: number): void {
    const shiftUpThresholds = [52, 98, 155, 218, 285, 420];
    const shiftDownThresholds = [0, 42, 85, 138, 195, 255];

    if (this.speed < -0.5) {
      this.gear = -1; // Reverse
      this.rpm = this.idleRpm + Math.min(1.0, speedKmh / 65) * 5200;
      return;
    }

    if (this.gear === -1 && this.speed >= 0) {
      this.gear = 1;
    }

    // Upshifting
    if (this.gear < 6 && speedKmh > (shiftUpThresholds[this.gear - 1] ?? 50)) {
      this.gear++;
    }
    // Downshifting
    else if (this.gear > 1 && speedKmh < (shiftDownThresholds[this.gear - 1] ?? 0)) {
      this.gear--;
    }

    // Engine Flywheel RPM simulation
    const gearLow = this.gear === 1 ? 0 : (shiftDownThresholds[this.gear - 1] ?? 0);
    const gearHigh = shiftUpThresholds[this.gear - 1] ?? 300;
    const gearFraction = Math.max(0, Math.min(1, (speedKmh - gearLow) / Math.max(1, gearHigh - gearLow)));

    const revvedRpm = this.idleRpm + gearFraction * (this.maxRpm - this.idleRpm) * 0.86;
    this.rpm = revvedRpm + throttle * 750;
  }

  public applyCollision(normalX: number, normalZ: number, bounce = 0.4): void {
    const dot = this.speed * normalZ + this.lateralVelocity * normalX;
    this.speed -= (1 + bounce) * dot * normalZ;
    this.lateralVelocity -= (1 + bounce) * dot * normalX;
    this.speed *= 0.65;
  }

  public getTelemetry(steerInput = 0, throttle = 0, brake = 0): PhysicsTelemetry {
    return {
      speedKmh: Math.round(this.speed * 3.6),
      speedMph: Math.round(this.speed * 2.23694),
      rpm: Math.round(this.rpm),
      gear: this.gear,
      throttle,
      brake,
      steerAngle: steerInput,
      isDrifting: this.isDrifting,
      driftAngleDeg: Math.round(this.driftAngleDeg),
      driftScore: this.driftScore,
      driftMultiplier: this.driftMultiplier,
      slipIntensity: this.slipIntensity,
      nitroPercent: Math.round(this.nitroPercent),
      isNitroActive: this.isNitroActive,
      posX: this.x,
      posY: this.y,
      posZ: this.z,
      headingRad: this.heading,
      suspensionCompression: [this.suspensionFL, this.suspensionFR, this.suspensionRL, this.suspensionRR],
      isAirborne: this.isAirborne,
      airTime: Number(this.airTime.toFixed(2)),
      lastStuntText: this.lastStuntText,
      stuntScore: this.stuntScore,
    };
  }
}
