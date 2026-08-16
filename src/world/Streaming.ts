import { Vec3 } from "playcanvas";

import { WorldChunk } from "./WorldChunk";

export class Streaming {
  private readonly chunks = new Map<string, WorldChunk>();

  register(chunk: WorldChunk): void {
    this.chunks.set(chunk.id, chunk);
  }

  update(cameraPosition: Vec3): void {
    for (const chunk of this.chunks.values()) {
      chunk.entity.enabled = chunk.contains(
        cameraPosition.x,
        cameraPosition.z,
      );
    }
  }

  getChunkCount(): number {
    return this.chunks.size;
  }
}