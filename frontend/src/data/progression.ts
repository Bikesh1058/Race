// Player Progression, Economy, and LocalStorage Persistence for Apex Horizon
// Tracks Player Level, XP, Credits, Unlocked Cars, Upgrades, and Best Lap Times

import {
  VEHICLE_ROSTER,
  type VehicleCustomization,
  type VehiclePerformanceUpgrades,
} from "../game/vehicles/VehicleRoster";
import { type AudioSettings } from "../game/audio/SoundEngine";

export interface PlayerProgressionData {
  playerLevel: number;
  currentXp: number;
  nextLevelXp: number;
  credits: number;
  selectedCarId: string;
  unlockedCarIds: string[];
  carUpgrades: Record<string, VehiclePerformanceUpgrades>;
  carCustomizations: Record<string, VehicleCustomization>;
  eventRecords: Record<
    string,
    {
      bestTimeSeconds: number;
      bestLapSeconds: number;
      bestPosition: number;
      completedCount: number;
    }
  >;
  audioSettings: AudioSettings;
  graphicsQuality: "high" | "medium" | "low";
}

const STORAGE_KEY = "APEX_HORIZON_SAVE_V1";

export const DEFAULT_PROGRESSION: PlayerProgressionData = {
  playerLevel: 1,
  currentXp: 0,
  nextLevelXp: 3000,
  credits: 35000, // Starting festival grant
  selectedCarId: VEHICLE_ROSTER[0].id,
  unlockedCarIds: [VEHICLE_ROSTER[0].id, VEHICLE_ROSTER[1].id], // Start with Apex Vortex & Solaris Spectre
  carUpgrades: {
    [VEHICLE_ROSTER[0].id]: {
      engineStage: 0,
      turboStage: 0,
      tireStage: 0,
      brakesStage: 0,
      nitroStage: 0,
    },
  },
  carCustomizations: {
    [VEHICLE_ROSTER[0].id]: {
      color: VEHICLE_ROSTER[0].defaultColor,
      finish: VEHICLE_ROSTER[0].defaultFinish,
      rimColor: "#cccccc",
      caliperColor: "#ff0044",
      spoilerType: "gt-wing",
      neonUnderglow: true,
      neonColor: VEHICLE_ROSTER[0].accentColor,
    },
  },
  eventRecords: {},
  audioSettings: {
    masterVolume: 0.8,
    engineVolume: 0.75,
    sfxVolume: 0.85,
    musicVolume: 0.5,
    muted: false,
  },
  graphicsQuality: "high",
};

export class ProgressionManager {
  private static instance: ProgressionManager;
  private data: PlayerProgressionData;

  private constructor() {
    this.data = this.load();
  }

  public static getInstance(): ProgressionManager {
    if (!this.instance) {
      this.instance = new ProgressionManager();
    }
    return this.instance;
  }

  private load(): PlayerProgressionData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_PROGRESSION, ...parsed };
      }
    } catch (e) {
      console.warn("Failed to load save data from localStorage, using defaults:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_PROGRESSION));
  }

  public save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Failed to write save data to localStorage:", e);
    }
  }

  public getData(): PlayerProgressionData {
    return { ...this.data };
  }

  public addRewards(credits: number, xp: number): { leveledUp: boolean; newLevel: number } {
    this.data.credits += credits;
    this.data.currentXp += xp;

    let leveledUp = false;
    while (this.data.currentXp >= this.data.nextLevelXp) {
      this.data.currentXp -= this.data.nextLevelXp;
      this.data.playerLevel++;
      this.data.nextLevelXp = Math.floor(this.data.nextLevelXp * 1.35);
      leveledUp = true;
    }

    this.save();
    return { leveledUp, newLevel: this.data.playerLevel };
  }

  public unlockVehicle(carId: string, cost: number): boolean {
    if (this.data.credits < cost) return false;
    if (this.data.unlockedCarIds.includes(carId)) return true;

    this.data.credits -= cost;
    this.data.unlockedCarIds.push(carId);
    this.save();
    return true;
  }

  public setSelectedCar(carId: string): void {
    this.data.selectedCarId = carId;
    this.save();
  }

  public getCarUpgrades(carId: string): VehiclePerformanceUpgrades {
    return (
      this.data.carUpgrades[carId] ?? {
        engineStage: 0,
        turboStage: 0,
        tireStage: 0,
        brakesStage: 0,
        nitroStage: 0,
      }
    );
  }

  public upgradePart(
    carId: string,
    part: keyof VehiclePerformanceUpgrades,
    cost: number
  ): boolean {
    if (this.data.credits < cost) return false;

    const current = this.getCarUpgrades(carId);
    if (current[part] >= 3) return false; // Max stage 3

    this.data.credits -= cost;
    current[part]++;
    this.data.carUpgrades[carId] = current;
    this.save();
    return true;
  }

  public getCarCustomization(carId: string): VehicleCustomization {
    const carDef = VEHICLE_ROSTER.find((c) => c.id === carId) ?? VEHICLE_ROSTER[0];
    return (
      this.data.carCustomizations[carId] ?? {
        color: carDef.defaultColor,
        finish: carDef.defaultFinish,
        rimColor: "#cccccc",
        caliperColor: "#ff0044",
        spoilerType: carDef.chassis.hasSpoiler ? "gt-wing" : "stock",
        neonUnderglow: true,
        neonColor: carDef.accentColor,
      }
    );
  }

  public setCarCustomization(carId: string, custom: VehicleCustomization): void {
    this.data.carCustomizations[carId] = custom;
    this.save();
  }

  public recordEventResult(
    eventId: string,
    timeSeconds: number,
    lapSeconds: number,
    position: number
  ): void {
    const prev = this.data.eventRecords[eventId];
    if (!prev) {
      this.data.eventRecords[eventId] = {
        bestTimeSeconds: timeSeconds,
        bestLapSeconds: lapSeconds,
        bestPosition: position,
        completedCount: 1,
      };
    } else {
      this.data.eventRecords[eventId] = {
        bestTimeSeconds: Math.min(prev.bestTimeSeconds, timeSeconds),
        bestLapSeconds: Math.min(prev.bestLapSeconds, lapSeconds),
        bestPosition: Math.min(prev.bestPosition, position),
        completedCount: prev.completedCount + 1,
      };
    }
    this.save();
  }

  public updateAudioSettings(settings: AudioSettings): void {
    this.data.audioSettings = settings;
    this.save();
  }

  public resetProgression(): void {
    this.data = JSON.parse(JSON.stringify(DEFAULT_PROGRESSION));
    this.save();
  }
}

export const progression = ProgressionManager.getInstance();
