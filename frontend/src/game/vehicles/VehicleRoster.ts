// Vehicle Roster Database for Apex Horizon: Overdrive
// Fictional AAA Performance Vehicles across multiple racing categories

export interface VehicleCustomization {
  color: string;           // Hex color
  finish: "gloss" | "matte" | "metallic" | "chrome" | "iridescent";
  rimColor: string;
  caliperColor: string;
  spoilerType: "stock" | "gt-wing" | "ducktail";
  neonUnderglow: boolean;
  neonColor: string;
}

export interface VehiclePerformanceUpgrades {
  engineStage: number; // 0, 1, 2, 3
  turboStage: number;  // 0, 1, 2, 3
  tireStage: number;   // 0, 1, 2, 3
  brakesStage: number; // 0, 1, 2, 3
  nitroStage: number;  // 0, 1, 2, 3
}

export interface CarModelDefinition {
  id: string;
  name: string;
  brand: string;
  category: "Hypercar" | "Supercar" | "Drift Beast" | "Muscle" | "Prototype" | "Rally";
  description: string;
  unlocked: boolean;
  price: number;
  levelRequired: number;

  // Base performance specs (0-10)
  baseStats: {
    topSpeedKmh: number;
    acceleration: number;
    handling: number;
    braking: number;
    driftCapability: number;
    nitroBoost: number;
    weightKg: number;
  };

  // Aesthetic configuration
  defaultColor: string;
  defaultFinish: "gloss" | "matte" | "metallic" | "chrome" | "iridescent";
  accentColor: string;

  // Dimensions for 3D construction
  chassis: {
    length: number;
    width: number;
    height: number;
    roofScaleX: number;
    roofScaleZ: number;
    wheelRadius: number;
    hasSpoiler: boolean;
    style: "hyper" | "super" | "drift" | "muscle" | "cyber" | "rally";
  };
}

export const VEHICLE_ROSTER: CarModelDefinition[] = [
  {
    id: "apex-vortex-gt",
    name: "Apex Vortex GT",
    brand: "APEX PERFORMANCE",
    category: "Hypercar",
    description: "The crown jewel of the Horizon Festival. Featuring a quad-turbo hybrid powertrain and active carbon aerodynamics capable of tearing through coastal highways at 390+ km/h.",
    unlocked: true,
    price: 0,
    levelRequired: 1,
    baseStats: {
      topSpeedKmh: 388,
      acceleration: 9.4,
      handling: 9.1,
      braking: 9.2,
      driftCapability: 8.4,
      nitroBoost: 9.5,
      weightKg: 1380,
    },
    defaultColor: "#00e5ff", // Electric Cyan
    defaultFinish: "metallic",
    accentColor: "#ff0066",
    chassis: {
      length: 4.6,
      width: 2.1,
      height: 0.58,
      roofScaleX: 0.72,
      roofScaleZ: 0.48,
      wheelRadius: 0.38,
      hasSpoiler: true,
      style: "hyper",
    },
  },
  {
    id: "solaris-spectre",
    name: "Solaris Spectre RS",
    brand: "SOLARIS MOTORS",
    category: "Supercar",
    description: "A naturally aspirated high-revving 5.2L V10 monster built for razor-sharp apex carving across mountain passes and festival circuits.",
    unlocked: true,
    price: 45000,
    levelRequired: 2,
    baseStats: {
      topSpeedKmh: 352,
      acceleration: 8.8,
      handling: 9.4,
      braking: 9.0,
      driftCapability: 8.6,
      nitroBoost: 8.8,
      weightKg: 1420,
    },
    defaultColor: "#ff2200", // Velocity Red
    defaultFinish: "gloss",
    accentColor: "#ffffff",
    chassis: {
      length: 4.4,
      width: 2.05,
      height: 0.6,
      roofScaleX: 0.74,
      roofScaleZ: 0.46,
      wheelRadius: 0.36,
      hasSpoiler: true,
      style: "super",
    },
  },
  {
    id: "shadow-drift-tsr",
    name: "Shadow Drift TS-R",
    brand: "KUROSAWA TUNED",
    category: "Drift Beast",
    description: "Underground street legend born in the neon rain of Vice City. 850 horsepower twin-cam turbo tuned specifically for sustained high-angle drifts.",
    unlocked: false,
    price: 65000,
    levelRequired: 3,
    baseStats: {
      topSpeedKmh: 318,
      acceleration: 8.9,
      handling: 8.7,
      braking: 8.2,
      driftCapability: 10.0,
      nitroBoost: 9.0,
      weightKg: 1260,
    },
    defaultColor: "#8000ff", // Neon Purple
    defaultFinish: "matte",
    accentColor: "#00ffcc",
    chassis: {
      length: 4.3,
      width: 2.0,
      height: 0.62,
      roofScaleX: 0.75,
      roofScaleZ: 0.52,
      wheelRadius: 0.35,
      hasSpoiler: true,
      style: "drift",
    },
  },
  {
    id: "dominator-rt69",
    name: "Dominator 69 RT",
    brand: "DETROIT FORGE",
    category: "Muscle",
    description: "Pure American supercharged iron with an 8.4L big-block V8 that shakes the pavement. Tremendous straight-line quarter-mile acceleration.",
    unlocked: false,
    price: 85000,
    levelRequired: 4,
    baseStats: {
      topSpeedKmh: 305,
      acceleration: 9.2,
      handling: 7.2,
      braking: 7.6,
      driftCapability: 8.5,
      nitroBoost: 9.8,
      weightKg: 1680,
    },
    defaultColor: "#ffb700", // Sunset Amber Gold
    defaultFinish: "metallic",
    accentColor: "#111111",
    chassis: {
      length: 4.8,
      width: 2.15,
      height: 0.68,
      roofScaleX: 0.8,
      roofScaleZ: 0.54,
      wheelRadius: 0.39,
      hasSpoiler: false,
      style: "muscle",
    },
  },
  {
    id: "neo-cyber-x1",
    name: "Neo Cyber X-1",
    brand: "SYNTEX ADVANCED",
    category: "Prototype",
    description: "Cutting-edge prototype equipped with all-wheel torque vectoring and active magnetorheological aero. Hits 100 km/h in 1.9 seconds.",
    unlocked: false,
    price: 150000,
    levelRequired: 6,
    baseStats: {
      topSpeedKmh: 425,
      acceleration: 10.0,
      handling: 9.7,
      braking: 9.8,
      driftCapability: 8.2,
      nitroBoost: 10.0,
      weightKg: 1520,
    },
    defaultColor: "#0a0d14", // Phantom Carbon / Synth Magenta Glow
    defaultFinish: "iridescent",
    accentColor: "#ff007f",
    chassis: {
      length: 4.7,
      width: 2.18,
      height: 0.54,
      roofScaleX: 0.68,
      roofScaleZ: 0.44,
      wheelRadius: 0.38,
      hasSpoiler: true,
      style: "cyber",
    },
  },
  {
    id: "valley-stratos-rally",
    name: "Valley Stratos Rally",
    brand: "HORIZON WORKS",
    category: "Rally",
    description: "Rally-raid championship edition engineered to conquer countryside dirt, mud trails, and mountain hairpins with supreme suspension travel.",
    unlocked: false,
    price: 50000,
    levelRequired: 2,
    baseStats: {
      topSpeedKmh: 285,
      acceleration: 8.6,
      handling: 8.9,
      braking: 8.8,
      driftCapability: 9.4,
      nitroBoost: 8.4,
      weightKg: 1310,
    },
    defaultColor: "#22c55e", // Racing Lime
    defaultFinish: "gloss",
    accentColor: "#000000",
    chassis: {
      length: 4.25,
      width: 1.98,
      height: 0.72,
      roofScaleX: 0.78,
      roofScaleZ: 0.5,
      wheelRadius: 0.37,
      hasSpoiler: true,
      style: "rally",
    },
  },
];

// Helper to compute upgraded stats
export function calculateUpgradedStats(car: CarModelDefinition, upgrades: VehiclePerformanceUpgrades) {
  const base = car.baseStats;
  const speedBonus = upgrades.engineStage * 12 + upgrades.turboStage * 8;
  const accelBonus = (upgrades.engineStage * 0.25) + (upgrades.turboStage * 0.3) + (upgrades.tireStage * 0.15);
  const handlingBonus = (upgrades.tireStage * 0.35);
  const brakingBonus = (upgrades.brakesStage * 0.4);
  const nitroBonus = (upgrades.nitroStage * 0.4);

  return {
    ...base,
    topSpeedKmh: Math.round(base.topSpeedKmh + speedBonus),
    acceleration: Math.min(10, Number((base.acceleration + accelBonus).toFixed(1))),
    handling: Math.min(10, Number((base.handling + handlingBonus).toFixed(1))),
    braking: Math.min(10, Number((base.braking + brakingBonus).toFixed(1))),
    nitroBoost: Math.min(10, Number((base.nitroBoost + nitroBonus).toFixed(1))),
  };
}
