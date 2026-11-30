// Parametric Track Spline and Route Progression Engine
// Generates silky-smooth open-world race routes, checkpoints, and curve calculations

export interface TrackPoint {
  x: number;
  y: number;
  z: number;
  width: number;
  banking: number; // in radians
  speedLimit?: number; // for AI braking zones
}

export interface CheckpointData {
  index: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  tangentX: number;
  tangentZ: number;
  distanceAlongTrack: number;
  isFinishLine: boolean;
}

export class TrackSpline {
  public readonly waypoints: TrackPoint[] = [];
  public readonly checkpoints: CheckpointData[] = [];
  public totalLength = 0;
  public readonly isLoop: boolean;

  // Dense pre-calculated samples for fast distance lookup
  private samples: Array<{ x: number; y: number; z: number; dist: number }> = [];

  constructor(waypoints: TrackPoint[], isLoop = true) {
    this.waypoints = waypoints;
    this.isLoop = isLoop;
    this.bakeSpline();
  }

  private bakeSpline(): void {
    if (this.waypoints.length < 3) return;

    // 1. Calculate cumulative distances and sample densely
    this.samples = [];
    let currentDist = 0;

    const count = this.isLoop ? this.waypoints.length : this.waypoints.length - 1;
    const subSteps = 24; // fine resolution

    for (let i = 0; i < count; i++) {
      const p0 = this.getPoint(i - 1);
      const p1 = this.getPoint(i);
      const p2 = this.getPoint(i + 1);
      const p3 = this.getPoint(i + 2);

      for (let s = 0; s < subSteps; s++) {
        const t = s / subSteps;
        const pos = this.catmullRom(p0, p1, p2, p3, t);

        if (this.samples.length > 0) {
          const prev = this.samples[this.samples.length - 1];
          const dx = pos.x - prev.x;
          const dy = pos.y - prev.y;
          const dz = pos.z - prev.z;
          currentDist += Math.sqrt(dx * dx + dy * dy + dz * dz);
        }

        this.samples.push({
          x: pos.x,
          y: pos.y,
          z: pos.z,
          dist: currentDist,
        });
      }
    }

    this.totalLength = currentDist;

    // 2. Generate Checkpoints every ~150-250 meters
    const checkpointCount = Math.max(4, Math.floor(this.totalLength / 180));
    const stepDist = this.totalLength / checkpointCount;

    for (let i = 0; i < checkpointCount; i++) {
      const targetDist = i * stepDist;
      const point = this.getPointAtDistance(targetDist);
      const nextPoint = this.getPointAtDistance((targetDist + 5) % this.totalLength);

      const dx = nextPoint.x - point.x;
      const dz = nextPoint.z - point.z;
      const len = Math.max(0.001, Math.sqrt(dx * dx + dz * dz));

      this.checkpoints.push({
        index: i,
        x: point.x,
        y: point.y + 1.2,
        z: point.z,
        radius: 18.0,
        tangentX: dx / len,
        tangentZ: dz / len,
        distanceAlongTrack: targetDist,
        isFinishLine: i === 0,
      });
    }
  }

  private getPoint(index: number): TrackPoint {
    const len = this.waypoints.length;
    if (this.isLoop) {
      return this.waypoints[(index % len + len) % len];
    } else {
      return this.waypoints[Math.max(0, Math.min(len - 1, index))];
    }
  }

  private catmullRom(p0: TrackPoint, p1: TrackPoint, p2: TrackPoint, p3: TrackPoint, t: number): { x: number; y: number; z: number } {
    const t2 = t * t;
    const t3 = t2 * t;

    return {
      x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      z: 0.5 * ((2 * p1.z) + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
    };
  }

  public getPointAtDistance(dist: number): { x: number; y: number; z: number } {
    if (this.samples.length === 0) return { x: 0, y: 0, z: 0 };
    const wrappedDist = this.isLoop ? (dist % this.totalLength + this.totalLength) % this.totalLength : Math.max(0, Math.min(this.totalLength, dist));

    // Binary search through samples
    let low = 0;
    let high = this.samples.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (this.samples[mid].dist < wrappedDist) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    const idx = Math.min(this.samples.length - 1, low);
    return this.samples[idx];
  }

  // Find nearest track distance and lateral offset for a world position
  public getTrackProgress(x: number, z: number): { distance: number; progressPercent: number; lateralOffset: number } {
    let nearestDist = 0;
    let minSqDist = Infinity;

    for (let i = 0; i < this.samples.length; i += 4) {
      const s = this.samples[i];
      const dx = x - s.x;
      const dz = z - s.z;
      const sq = dx * dx + dz * dz;
      if (sq < minSqDist) {
        minSqDist = sq;
        nearestDist = s.dist;
      }
    }

    const lateralOffset = Math.sqrt(minSqDist);
    const progressPercent = Math.min(100, Math.max(0, (nearestDist / this.totalLength) * 100));

    return {
      distance: nearestDist,
      progressPercent,
      lateralOffset,
    };
  }
}
