// Race Manager Engine for Apex Horizon: Overdrive
// Orchestrates countdown, checkpoints, AI opponents, standings, lap counting, and results

import { type Application, Entity, Vec3 } from "playcanvas";
import { TrackSpline } from "../world/TrackSpline";
import { AIOpponent, AI_ROSTER } from "./AIOpponent";
import { type RaceEventDefinition } from "./RaceEvents";
import { VehicleManager } from "../vehicles/VehicleManager";
import { audio } from "../audio/SoundEngine";

export type RaceState = "COUNTDOWN" | "RACING" | "FINISHED" | "PAUSED";

export interface RaceStandingsEntry {
  id: string;
  name: string;
  isPlayer: boolean;
  carName: string;
  position: number;
  lap: number;
  totalDistance: number;
  timeGapSeconds: number;
  finished: boolean;
  finishTime: number;
}

export interface RaceTelemetry {
  state: RaceState;
  countdownNumber: number; // 3, 2, 1, 0 (GO)
  playerPosition: number;
  totalRacers: number;
  currentLap: number;
  totalLaps: number;
  currentCheckpoint: number;
  totalCheckpoints: number;
  raceTimeSeconds: number;
  lapTimeSeconds: number;
  bestLapSeconds: number;
  splitTimeSeconds: number;
  standings: RaceStandingsEntry[];
  nextCheckpointPos: { x: number; y: number; z: number };
  eventTitle: string;
}

export class RaceManager {
  private app!: Application;
  private event!: RaceEventDefinition;
  public spline!: TrackSpline;
  private vehicleManager!: VehicleManager;
  private opponents: AIOpponent[] = [];

  // 3D Visual Checkpoint Gate Entity
  private checkpointGateEntity: Entity | null = null;

  public state: RaceState = "COUNTDOWN";
  private countdownTimer = 3.99; // 3, 2, 1, GO
  private lastBeepInt = 4;

  public raceTime = 0;
  public currentLapTime = 0;
  public bestLapTime = Infinity;

  public playerLap = 1;
  public nextCheckpointIndex = 1;
  public playerDistanceAlongTrack = 0;
  public playerTotalDistance = 0;
  public playerFinished = false;
  public playerFinishTime = 0;

  private standings: RaceStandingsEntry[] = [];

  public initialize(
    app: Application,
    event: RaceEventDefinition,
    vehicleManager: VehicleManager
  ): void {
    this.app = app;
    this.event = event;
    this.vehicleManager = vehicleManager;

    // Build track spline from event waypoints
    const isCircuit = event.category === "Circuit" || event.category === "Drift";
    this.spline = new TrackSpline(event.trackWaypoints, isCircuit);

    // Start immediately in active racing mode with instant throttle response
    this.state = "RACING";
    this.countdownTimer = 0;
    audio.startMusic();
    this.lastBeepInt = 4;
    this.raceTime = 0;
    this.currentLapTime = 0;
    this.bestLapTime = Infinity;
    this.playerLap = 1;
    this.nextCheckpointIndex = 1;
    this.playerDistanceAlongTrack = 0;
    this.playerTotalDistance = 0;
    this.playerFinished = false;
    this.playerFinishTime = 0;

    // Position player on starting grid (Slot 1, pole position or near front)
    const startPos = this.spline.getPointAtDistance(0);
    const startNext = this.spline.getPointAtDistance(4);
    const heading = Math.atan2(startNext.x - startPos.x, startNext.z - startPos.z);
    this.vehicleManager.setPosition(startPos.x, startPos.y + 0.5, startPos.z, heading);

    // Spawn AI Opponents
    this.clearOpponents();
    const count = Math.min(event.opponentCount, AI_ROSTER.length);
    for (let i = 0; i < count; i++) {
      const profile = AI_ROSTER[i];
      // Grid staggered positions behind the player
      const gridSlotDist = -(12 + i * 14);
      const laneOffset = (i % 2 === 0 ? 1 : -1) * 3.2;

      const ai = new AIOpponent(`AI_${i}`, profile, this.spline, gridSlotDist, laneOffset);
      ai.initialize(app);
      this.opponents.push(ai);
    }

    // Build glowing 3D checkpoint gate
    this.buildCheckpointGate();
    this.updateCheckpointGatePosition();
  }

  private clearOpponents(): void {
    for (const ai of this.opponents) {
      ai.destroy();
    }
    this.opponents = [];
  }

  private buildCheckpointGate(): void {
    if (this.checkpointGateEntity) {
      this.checkpointGateEntity.destroy();
    }

    const make = (n: string) => new Entity(n, this.app);
    this.checkpointGateEntity = make("CheckpointGate");
    this.app.root.addChild(this.checkpointGateEntity);

    // Glowing holographic portal arch
    const archTop = make("ArchTop");
    archTop.addComponent("render", { type: "box", castShadows: false });
    archTop.setLocalScale(18, 0.6, 0.8);
    archTop.setLocalPosition(0, 6.5, 0);

    const postL = make("PostL");
    postL.addComponent("render", { type: "cylinder", castShadows: false });
    postL.setLocalScale(0.6, 7, 0.6);
    postL.setLocalPosition(-9, 3.5, 0);

    const postR = make("PostR");
    postR.addComponent("render", { type: "cylinder", castShadows: false });
    postR.setLocalScale(0.6, 7, 0.6);
    postR.setLocalPosition(9, 3.5, 0);

    this.checkpointGateEntity.addChild(archTop);
    this.checkpointGateEntity.addChild(postL);
    this.checkpointGateEntity.addChild(postR);
  }

  private updateCheckpointGatePosition(): void {
    if (!this.checkpointGateEntity || this.spline.checkpoints.length === 0) return;

    const cp = this.spline.checkpoints[this.nextCheckpointIndex % this.spline.checkpoints.length];
    if (!cp) return;

    this.checkpointGateEntity.setPosition(cp.x, cp.y, cp.z);
    const heading = Math.atan2(cp.tangentX, cp.tangentZ);
    this.checkpointGateEntity.setEulerAngles(0, (heading * 180) / Math.PI, 0);
  }

  public update(dt: number): void {
    if (this.state === "PAUSED") return;

    // 1. COUNTDOWN
    if (this.state === "COUNTDOWN") {
      this.countdownTimer -= dt;
      const currentBeepInt = Math.ceil(this.countdownTimer);

      if (currentBeepInt < this.lastBeepInt && currentBeepInt >= 1) {
        audio.playCountdownBeep(false);
        this.lastBeepInt = currentBeepInt;
      }

      if (this.countdownTimer <= 0) {
        this.state = "RACING";
        audio.playCountdownBeep(true); // GO!
        audio.startMusic();
      }
      return;
    }

    // 2. ACTIVE RACE
    if (this.state === "RACING" || this.state === "FINISHED") {
      this.raceTime += dt;
      if (!this.playerFinished) {
        this.currentLapTime += dt;
      }

      // Update AI Opponents
      for (const ai of this.opponents) {
        ai.update(dt, this.state === "RACING");

        // Check if AI completed race
        if (ai.currentLap > this.event.laps && !ai.isFinished) {
          ai.isFinished = true;
          ai.finishTime = this.raceTime;
        }
      }

      // Track player progress
      const pPos = this.vehicleManager.getPosition();
      const progress = this.spline.getTrackProgress(pPos.x, pPos.z);
      this.playerDistanceAlongTrack = progress.distance;
      this.playerTotalDistance = (this.playerLap - 1) * this.spline.totalLength + this.playerDistanceAlongTrack;

      // Checkpoint detection
      this.checkPlayerCheckpoints(pPos);

      // Compute race standings
      this.updateStandings();
    }
  }

  private checkPlayerCheckpoints(playerPos: Vec3): void {
    if (this.playerFinished || this.spline.checkpoints.length === 0) return;

    const targetCp = this.spline.checkpoints[this.nextCheckpointIndex % this.spline.checkpoints.length];
    if (!targetCp) return;

    const dx = playerPos.x - targetCp.x;
    const dy = playerPos.y - targetCp.y;
    const dz = playerPos.z - targetCp.z;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (distSq <= targetCp.radius * targetCp.radius) {
      audio.playCheckpointPass();

      // Advance checkpoint
      this.nextCheckpointIndex++;

      // Lap crossing detection (when checkpoint wraps back to 0)
      if (this.nextCheckpointIndex >= this.spline.checkpoints.length) {
        this.nextCheckpointIndex = 0;

        // Record lap time
        if (this.currentLapTime < this.bestLapTime) {
          this.bestLapTime = this.currentLapTime;
        }
        this.currentLapTime = 0;
        this.playerLap++;

        // Finish line crossing on final lap (Free Roam never forces finish)
        if (this.event.category !== "Free Roam" && this.playerLap > this.event.laps) {
          this.finishPlayerRace();
        }
      }

      this.updateCheckpointGatePosition();
    }
  }

  private finishPlayerRace(): void {
    this.playerFinished = true;
    this.playerFinishTime = this.raceTime;
    this.state = "FINISHED";
    audio.playFinishFanfare();
  }

  private updateStandings(): void {
    const list: Array<{
      id: string;
      name: string;
      isPlayer: boolean;
      carName: string;
      totalDistance: number;
      lap: number;
      finished: boolean;
      finishTime: number;
    }> = [];

    // Player entry
    list.push({
      id: "player",
      name: "PLAYER (YOU)",
      isPlayer: true,
      carName: this.vehicleManager.getCarDef().name,
      totalDistance: this.playerTotalDistance,
      lap: Math.min(this.playerLap, this.event.laps),
      finished: this.playerFinished,
      finishTime: this.playerFinishTime,
    });

    // AI entries
    for (const ai of this.opponents) {
      const aiTotalDist = (ai.currentLap - 1) * this.spline.totalLength + ai.distanceAlongTrack;
      list.push({
        id: ai.id,
        name: ai.name,
        isPlayer: false,
        carName: ai.carDef.name,
        totalDistance: aiTotalDist,
        lap: Math.min(ai.currentLap, this.event.laps),
        finished: ai.isFinished,
        finishTime: ai.finishTime,
      });
    }

    // Sort descending by total distance (finished racers ranked by finish time)
    list.sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalDistance - a.totalDistance;
    });

    // Find player index to calculate split
    let playerIdx = 0;
    this.standings = list.map((item, idx) => {
      if (item.isPlayer) playerIdx = idx;
      return {
        ...item,
        position: idx + 1,
        timeGapSeconds: 0,
      };
    });

    // Split time relative to ahead or behind
    const playerStandingsEntry = this.standings[playerIdx];
    if (playerIdx > 0 && playerStandingsEntry) {
      const ahead = this.standings[playerIdx - 1];
      const gapMeters = ahead.totalDistance - playerStandingsEntry.totalDistance;
      playerStandingsEntry.timeGapSeconds = Math.max(0, gapMeters / 45); // estimated at ~160 km/h
    }
  }

  public getTelemetry(): RaceTelemetry {
    if (!this.spline || !this.event) {
      return {
        state: "COUNTDOWN",
        countdownNumber: 3,
        playerPosition: 1,
        totalRacers: 1,
        currentLap: 1,
        totalLaps: 1,
        currentCheckpoint: 1,
        totalCheckpoints: 1,
        raceTimeSeconds: 0,
        lapTimeSeconds: 0,
        bestLapSeconds: 0,
        splitTimeSeconds: 0,
        standings: [],
        nextCheckpointPos: { x: 0, y: 0, z: 0 },
        eventTitle: "Apex Horizon",
      };
    }

    let playerPos = 1;
    let splitTime = 0;

    const found = this.standings.find((s) => s.isPlayer);
    if (found) {
      playerPos = found.position;
      splitTime = found.timeGapSeconds;
    }

    const nextCp = this.spline.checkpoints[this.nextCheckpointIndex % this.spline.checkpoints.length] ?? {
      x: 0,
      y: 0,
      z: 0,
    };

    return {
      state: this.state,
      countdownNumber: Math.max(0, Math.ceil(this.countdownTimer)),
      playerPosition: playerPos,
      totalRacers: this.standings.length,
      currentLap: Math.min(this.playerLap, this.event.laps),
      totalLaps: this.event.laps,
      currentCheckpoint: this.nextCheckpointIndex + 1,
      totalCheckpoints: this.spline.checkpoints.length,
      raceTimeSeconds: this.raceTime,
      lapTimeSeconds: this.currentLapTime,
      bestLapSeconds: this.bestLapTime === Infinity ? 0 : this.bestLapTime,
      splitTimeSeconds: splitTime,
      standings: this.standings,
      nextCheckpointPos: { x: nextCp.x, y: nextCp.y, z: nextCp.z },
      eventTitle: this.event.title,
    };
  }

  public getOpponentPositions(): Array<{ x: number; z: number; isPlayer: boolean; name: string }> {
    if (!this.vehicleManager) return [];
    const list = this.opponents.map((ai) => {
      const pos = ai.getPosition();
      return { x: pos.x, z: pos.z, isPlayer: false, name: ai.name };
    });
    const pPos = this.vehicleManager.getPosition();
    list.push({ x: pPos.x, z: pPos.z, isPlayer: true, name: "YOU" });
    return list;
  }

  public destroy(): void {
    this.clearOpponents();
    if (this.checkpointGateEntity) {
      this.checkpointGateEntity.destroy();
      this.checkpointGateEntity = null;
    }
  }
}
