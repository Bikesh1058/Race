import {
  Application,
  Color,
  Entity,
  StandardMaterial,
  Vec3,
} from "playcanvas";

import type { InputState } from "../game/InputManager";
import { WorldManager } from "../game/WorldManager";

export interface VehicleTelemetry {
  speedKmh: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  steering: number;
  handbrake: boolean;
  nitro: number;
}

function material(
  color: [number, number, number],
  metalness = 0,
  gloss = 0.45,
): StandardMaterial {
  const m = new StandardMaterial();

  m.diffuse = new Color(
    color[0],
    color[1],
    color[2],
  );

  m.useMetalness = true;
  m.metalness = metalness;
  m.gloss = gloss;

  m.update();

  return m;
}

function applyMaterial(
  entity: Entity,
  m: StandardMaterial,
): void {
  for (
    const instance of
      entity.render?.meshInstances ?? []
  ) {
    instance.material = m;
  }
}

function primitive(
  name: string,
  type:
    | "box"
    | "sphere"
    | "cylinder",
  scale: [number, number, number],
  position: [number, number, number],
  m: StandardMaterial,
  parent: Entity,
  castShadows = true,
): Entity {
  const entity = new Entity(name);

  entity.addComponent("render", {
    type,
    castShadows,
    receiveShadows: true,
  });

  entity.setLocalScale(
    scale[0],
    scale[1],
    scale[2],
  );

  entity.setLocalPosition(
    position[0],
    position[1],
    position[2],
  );

  applyMaterial(entity, m);

  parent.addChild(entity);

  return entity;
}

export class VehicleManager {
  private readonly root =
    new Entity("PlayerVehicle");

  private readonly visual =
    new Entity("VehicleVisual");

  private readonly chassis =
    new Entity("Chassis");

  private readonly frontLeft =
    new Entity("FrontLeftWheel");

  private readonly frontRight =
    new Entity("FrontRightWheel");

  private readonly rearLeft =
    new Entity("RearLeftWheel");

  private readonly rearRight =
    new Entity("RearRightWheel");

  private readonly position =
    new Vec3(0, 0.62, 0);

  private readonly velocity =
    new Vec3();

  private readonly forward =
    new Vec3(0, 0, 1);

  private readonly lateral =
    new Vec3(1, 0, 0);

  private speed = 0;

  private yaw = 0;

  private steer = 0;

  private wheelSpin = 0;

  private initialized = false;

  private readonly maxSpeed = 86;

  private readonly engineForce = 34;

  private readonly brakeForce = 58;

  private readonly reverseForce = 12;

  private readonly rollingResistance = 1.7;

  private readonly aeroDrag = 0.0028;

  private readonly lateralGrip = 7.5;

  private readonly wheelBase = 2.75;

  initialize(
    app: Application,
    world: WorldManager,
  ): void {
    if (this.initialized) {
      return;
    }

    app.root.addChild(this.root);

    this.root.addChild(this.visual);

    this.visual.addChild(this.chassis);

    /*
     * MATERIALS
     */

    const body = material(
      [0.72, 0.025, 0.035],
      0.72,
      0.72,
    );

    const dark = material(
      [0.018, 0.022, 0.028],
      0.35,
      0.72,
    );

    const glass = material(
      [0.025, 0.08, 0.12],
      0.45,
      0.9,
    );

    const tire = material(
      [0.008, 0.009, 0.011],
      0,
      0.25,
    );

    const rim = material(
      [0.45, 0.48, 0.52],
      0.9,
      0.82,
    );

    const lamp = material(
      [0.82, 0.9, 1],
      0.15,
      0.95,
    );

    const tail = material(
      [0.55, 0.01, 0.015],
      0.15,
      0.9,
    );

    /*
     * BODY
     */

    primitive(
      "Body",
      "box",
      [2.05, 0.42, 4.35],
      [0, 0.18, 0],
      body,
      this.chassis,
    );

    primitive(
      "LowerBody",
      "box",
      [2.18, 0.25, 3.7],
      [0, -0.04, 0.05],
      dark,
      this.chassis,
    );

    primitive(
      "Cabin",
      "box",
      [1.55, 0.52, 1.95],
      [0, 0.62, -0.05],
      glass,
      this.chassis,
    );

    primitive(
      "Hood",
      "box",
      [1.82, 0.12, 1.15],
      [0, 0.47, 1.45],
      body,
      this.chassis,
    );

    primitive(
      "RearDeck",
      "box",
      [1.78, 0.13, 0.85],
      [0, 0.48, -1.45],
      body,
      this.chassis,
    );

    /*
     * FRONT LIGHTS
     */

    primitive(
      "FrontLightL",
      "box",
      [0.42, 0.10, 0.06],
      [-0.67, 0.39, 2.18],
      lamp,
      this.chassis,
      false,
    );

    primitive(
      "FrontLightR",
      "box",
      [0.42, 0.10, 0.06],
      [0.67, 0.39, 2.18],
      lamp,
      this.chassis,
      false,
    );

    /*
     * TAIL LIGHTS
     */

    primitive(
      "TailLightL",
      "box",
      [0.48, 0.09, 0.06],
      [-0.62, 0.40, -2.18],
      tail,
      this.chassis,
      false,
    );

    primitive(
      "TailLightR",
      "box",
      [0.48, 0.09, 0.06],
      [0.62, 0.40, -2.18],
      tail,
      this.chassis,
      false,
    );

    /*
     * WHEELS
     */

    this.createWheel(
      this.frontLeft,
      [-1.0, 0.0, 1.42],
      tire,
      rim,
    );

    this.createWheel(
      this.frontRight,
      [1.0, 0.0, 1.42],
      tire,
      rim,
    );

    this.createWheel(
      this.rearLeft,
      [-1.0, 0.0, -1.42],
      tire,
      rim,
    );

    this.createWheel(
      this.rearRight,
      [1.0, 0.0, -1.42],
      tire,
      rim,
    );

    /*
     * INITIAL POSITION
     */

    this.position.x =
      world.getRoadCenterX(
        this.position.z,
      );

    this.position.y =
      world.getRoadHeight(
        this.position.z,
      ) + 0.62;

    this.root.setPosition(
      this.position,
    );

    this.root.setEulerAngles(
      0,
      0,
      0,
    );

    this.initialized = true;
  }

  private createWheel(
    wheel: Entity,
    position: [number, number, number],
    tire: StandardMaterial,
    rim: StandardMaterial,
  ): void {
    this.visual.addChild(wheel);

    wheel.setLocalPosition(
      position[0],
      position[1],
      position[2],
    );

    wheel.addComponent("render", {
      type: "cylinder",
      castShadows: true,
      receiveShadows: true,
    });

    wheel.setLocalScale(
      0.42,
      0.22,
      0.42,
    );

    wheel.setLocalEulerAngles(
      0,
      0,
      90,
    );

    applyMaterial(
      wheel,
      tire,
    );

    const hub = primitive(
      `${wheel.name}_Rim`,
      "cylinder",
      [0.20, 0.24, 0.20],
      [0, 0, 0],
      rim,
      wheel,
    );

    hub.setLocalEulerAngles(
      0,
      0,
      90,
    );
  }

  update(
    dt: number,
    input: InputState,
    world: WorldManager,
  ): void {
    if (!this.initialized) {
      return;
    }

    const throttle =
      input.throttle ? 1 : 0;

    const braking =
      input.brake ? 1 : 0;

    /*
     * =====================================================
     * STEERING DIRECTION
     * =====================================================
     *
     * CURRENT VEHICLE ORIENTATION REQUIRES:
     *
     * A = LEFT
     * D = RIGHT
     *
     * Therefore:
     *
     * LEFT  = +1
     * RIGHT = -1
     *
     * This is intentionally inverted relative to the
     * mathematical steering sign because of the current
     * PlayCanvas vehicle/world orientation.
     */

    const targetSteer =
      (input.steeringLeft ? 1 : 0) -
      (input.steeringRight ? 1 : 0);

    this.steer +=
      (
        targetSteer -
        this.steer
      ) *
      Math.min(
        1,
        dt * 9,
      );

    /*
     * FORWARD VECTOR
     */

    this.forward.set(
      Math.sin(this.yaw),
      0,
      Math.cos(this.yaw),
    );

    this.lateral.set(
      this.forward.z,
      0,
      -this.forward.x,
    );

    const forwardSpeed =
      this.velocity.dot(
        this.forward,
      );

    const sideSpeed =
      this.velocity.dot(
        this.lateral,
      );

    /*
     * ENGINE
     */

    let longitudinal = 0;

    if (throttle) {
      longitudinal +=
        forwardSpeed < -1
          ? this.brakeForce
          : this.engineForce;
    }

    if (braking) {
      longitudinal -=
        forwardSpeed > 1
          ? this.brakeForce
          : this.reverseForce;
    }

    /*
     * DRAG
     */

    const speedRatio =
      Math.min(
        Math.abs(
          forwardSpeed,
        ) /
          this.maxSpeed,
        1,
      );

    longitudinal -=
      forwardSpeed *
      this.rollingResistance;

    longitudinal -=
      forwardSpeed *
      Math.abs(
        forwardSpeed,
      ) *
      this.aeroDrag;

    /*
     * HANDBRAKE
     */

    if (input.handbrake) {
      longitudinal -=
        forwardSpeed * 0.65;
    }

    /*
     * ACCELERATION
     */

    const acceleration =
      longitudinal * dt;

    this.velocity.x +=
      this.forward.x *
      acceleration;

    this.velocity.y +=
      this.forward.y *
      acceleration;

    this.velocity.z +=
      this.forward.z *
      acceleration;

    /*
     * LATERAL GRIP
     */

    const grip =
      input.handbrake
        ? 2.1
        : this.lateralGrip;

    const lateralCorrection =
      -sideSpeed *
      grip *
      dt;

    this.velocity.x +=
      this.lateral.x *
      lateralCorrection;

    this.velocity.y +=
      this.lateral.y *
      lateralCorrection;

    this.velocity.z +=
      this.lateral.z *
      lateralCorrection;

    /*
     * STEERING
     */

    const steerAuthority =
      0.72 *
      (
        0.25 +
        speedRatio * 0.95
      );

    this.yaw +=
      this.steer *
      steerAuthority *
      forwardSpeed /
      this.wheelBase *
      dt;

    /*
     * SPEED LIMIT
     */

    const maxForward =
      this.maxSpeed *
      (
        input.handbrake
          ? 0.96
          : 1
      );

    const currentSpeed =
      this.velocity.length();

    if (
      currentSpeed >
      maxForward
    ) {
      const scale =
        maxForward /
        currentSpeed;

      this.velocity.mulScalar(
        scale,
      );
    }

    this.speed =
      this.velocity.dot(
        this.forward,
      );

    /*
     * ROAD BOUNDARY
     */

    const roadCenter =
      world.getRoadCenterX(
        this.position.z,
      );

    const roadOffset =
      this.position.x -
      roadCenter;

    if (
      Math.abs(
        roadOffset,
      ) >
      world.getRoadHalfWidth() *
        0.92
    ) {
      this.velocity.x -=
        roadOffset *
        0.75 *
        dt;

      this.velocity.z *=
        1 -
        Math.min(
          0.65 * dt,
          0.15,
        );
    }

    /*
     * POSITION
     */

    this.position.x +=
      this.velocity.x * dt;

    this.position.y +=
      this.velocity.y * dt;

    this.position.z +=
      this.velocity.z * dt;

    this.position.y =
      world.getRoadHeight(
        this.position.z,
      ) + 0.62;

    /*
     * VISUAL TRANSFORM
     */

    this.root.setPosition(
      this.position,
    );

    this.root.setEulerAngles(
      0,
      (this.yaw * 180) /
        Math.PI,
      0,
    );

    /*
     * BODY MOTION
     */

    const bodyPitch =
      Math.max(
        -0.035,
        Math.min(
          0.035,
          -longitudinal *
            0.0015,
        ),
      );

    const bodyRoll =
      -this.steer *
      speedRatio *
      0.055;

    this.chassis.setLocalEulerAngles(
      (bodyPitch * 180) /
        Math.PI,
      0,
      (bodyRoll * 180) /
        Math.PI,
    );

    /*
     * WHEEL ROTATION
     */

    this.wheelSpin +=
      this.speed *
      dt *
      2.6;

    this.animateWheel(
      this.frontLeft,
      this.wheelSpin,
      this.steer * 25,
    );

    this.animateWheel(
      this.frontRight,
      this.wheelSpin,
      this.steer * 25,
    );

    this.animateWheel(
      this.rearLeft,
      this.wheelSpin,
      0,
    );

    this.animateWheel(
      this.rearRight,
      this.wheelSpin,
      0,
    );
  }

  private animateWheel(
    wheel: Entity,
    spin: number,
    steerDegrees: number,
  ): void {
    wheel.setLocalEulerAngles(
      0,
      steerDegrees,
      90,
    );

    wheel.rotateLocal(
      spin * 0.02,
      0,
      0,
    );
  }

  getPosition(): Vec3 {
    return this.position;
  }

  getForward(): Vec3 {
    return this.forward;
  }

  getSpeedKmh(): number {
    return (
      Math.abs(
        this.speed,
      ) * 3.6
    );
  }

  getTelemetry(): VehicleTelemetry {
    const speedKmh =
      this.getSpeedKmh();

    const gear =
      speedKmh < 1
        ? 1
        : Math.min(
            6,
            Math.floor(
              speedKmh / 45,
            ) + 1,
          );

    const rpm =
      Math.min(
        100,
        12 +
          (
            speedKmh % 45
          ) /
            45 *
            88,
      );

    return {
      speedKmh,

      rpm,

      gear,

      throttle:
        Math.max(
          0,
          this.velocity.dot(
            this.forward,
          ) /
            this.maxSpeed,
        ),

      brake: 0,

      steering:
        this.steer,

      handbrake:
        false,

      nitro: 100,
    };
  }

  destroy(): void {
    this.root.destroy();

    this.initialized = false;

    this.velocity.set(
      0,
      0,
      0,
    );

    this.position.set(
      0,
      0.62,
      0,
    );

    this.speed = 0;

    this.yaw = 0;

    this.steer = 0;

    this.wheelSpin = 0;
  }
}