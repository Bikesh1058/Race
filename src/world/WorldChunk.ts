import { Entity } from "playcanvas";

export class WorldChunk {
  readonly id: string;

  readonly centerX: number;

  readonly centerZ: number;

  readonly radius: number;

  readonly entity: Entity;

  constructor(
    id: string,
    centerX: number,
    centerZ: number,
    radius: number,
    entity: Entity,
  ) {
    this.id = id;
    this.centerX = centerX;
    this.centerZ = centerZ;
    this.radius = radius;
    this.entity = entity;
  }

  contains(
    x: number,
    z: number,
  ): boolean {
    const dx =
      x - this.centerX;

    const dz =
      z - this.centerZ;

    return (
      dx * dx +
        dz * dz <=
      this.radius * this.radius
    );
  }

  distanceTo(
    x: number,
    z: number,
  ): number {
    const dx =
      x - this.centerX;

    const dz =
      z - this.centerZ;

    return Math.sqrt(
      dx * dx +
        dz * dz,
    );
  }

  setEnabled(
    enabled: boolean,
  ): void {
    this.entity.enabled = enabled;
  }

  destroy(): void {
    this.entity.destroy();
  }
}