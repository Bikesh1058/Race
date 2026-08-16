import {
  Color,
  Entity,
  StandardMaterial,
} from "playcanvas";

import { DEFAULT_VEHICLE_CONFIG } from "./VehicleConfig";
import { VehiclePhysics } from "./VehiclePhysics";

export class Vehicle {
  readonly anchor = new Entity("VehicleAnchor");

  readonly physics = new VehiclePhysics(
    DEFAULT_VEHICLE_CONFIG,
  );

  initialize(parent: Entity): void {
    parent.addChild(this.anchor);

    this.anchor.setPosition(0, 0.5, 0);

    const bodyMaterial = new StandardMaterial();

    bodyMaterial.diffuse = new Color(
      0.18,
      0.28,
      0.52,
    );

    bodyMaterial.metalness = 0.82;
    bodyMaterial.gloss = 0.88;

    bodyMaterial.update();

    const body = new Entity("VehicleBody");

    body.addComponent("render", {
      type: "box",
      castShadows: true,
      receiveShadows: true,
    });

    body.setLocalScale(2.05, 0.55, 4.4);

    if (body.render) {
      body.render.material = bodyMaterial;
    }

    this.anchor.addChild(body);

    const roofMaterial = new StandardMaterial();

    roofMaterial.diffuse = new Color(
      0.045,
      0.06,
      0.08,
    );

    roofMaterial.metalness = 0.2;
    roofMaterial.gloss = 0.75;

    roofMaterial.update();

    const roof = new Entity("VehicleRoof");

    roof.addComponent("render", {
      type: "box",
      castShadows: true,
      receiveShadows: true,
    });

    roof.setLocalPosition(0, 0.5, -0.15);
    roof.setLocalScale(1.45, 0.4, 1.9);

    if (roof.render) {
      roof.render.material = roofMaterial;
    }

    this.anchor.addChild(roof);
  }
}