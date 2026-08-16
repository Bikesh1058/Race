import { Application } from "playcanvas";

export interface DebugSnapshot {
  fps: number;
  renderer: string;
  objectCount: number;
  drawCalls: number | null;
}

export class DebugOverlay {
  private frameTime = 0;
  private frameCount = 0;
  private fps = 0;

  update(dt: number): void {
    this.frameTime += dt;
    this.frameCount += 1;

    if (this.frameTime >= 0.5) {
      this.fps =
        this.frameCount / this.frameTime;

      this.frameTime = 0;
      this.frameCount = 0;
    }
  }

  getSnapshot(
    app: Application,
    objectCount: number,
  ): DebugSnapshot {
    const statsHolder = app as Application & {
      stats?: {
        drawCalls?: {
          total?: number;
        };
      };
    };

    return {
      fps: this.fps,
      renderer: app.graphicsDevice.deviceType,
      objectCount,
      drawCalls:
        typeof statsHolder.stats?.drawCalls?.total ===
        "number"
          ? statsHolder.stats.drawCalls.total
          : null,
    };
  }
}