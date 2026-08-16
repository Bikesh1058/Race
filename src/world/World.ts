import { Entity } from "playcanvas";

import { WorldChunk } from "./WorldChunk";

export class World {
  readonly root: Entity;
  readonly vehicleAnchor: Entity;
  readonly sun: Entity;

  readonly chunks: WorldChunk[] = [];

  constructor(
    root: Entity,
    vehicleAnchor: Entity,
    sun: Entity,
  ) {
    this.root = root;
    this.vehicleAnchor = vehicleAnchor;
    this.sun = sun;
  }
}