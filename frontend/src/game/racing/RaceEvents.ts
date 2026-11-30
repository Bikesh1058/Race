// Race Events Catalog for Apex Horizon: Overdrive
// Diverse racing disciplines spanning Open World Free Roam, Circuit, Sprint, Drift, and Street

import type { TrackPoint } from "../world/TrackSpline";

export type RaceCategory = "Free Roam" | "Circuit" | "Sprint" | "Street" | "Drift" | "Time Trial";
export type BiomeType = "Festival Valley" | "Neon City" | "Coastal Highway" | "Industrial District";

export interface RaceEventDefinition {
  id: string;
  title: string;
  category: RaceCategory;
  biome: BiomeType;
  difficulty: "Rookie" | "Pro" | "Expert" | "Insane";
  laps: number;
  opponentCount: number;
  description: string;
  timeOfDay: "day" | "sunset" | "night";
  weather: "clear" | "overcast" | "neon-rain";
  rewards: {
    credits: number;
    xp: number;
  };
  trackWaypoints: TrackPoint[];
  startHeadingDeg: number;
  previewImage?: string;
}

export const RACE_EVENTS: RaceEventDefinition[] = [
  {
    id: "open-world-free-roam",
    title: "Apex Horizon // Open World Free Roam",
    category: "Free Roam",
    biome: "Neon City",
    difficulty: "Rookie",
    laps: 1,
    opponentCount: 4,
    description: "Full open-world exploration across Downtown Skyscrapers, the Elevated Ocean Skyway, Coastal Highway, and the Horizon Festival Hub. Cruise freely, test vehicle tuning, and practice high-speed drifts.",
    timeOfDay: "sunset",
    weather: "clear",
    rewards: {
      credits: 25000,
      xp: 5000,
    },
    startHeadingDeg: 0,
    trackWaypoints: [
      { x: 0, y: 0.5, z: 0, width: 16, banking: 0 },
      { x: 0, y: 0.5, z: 220, width: 16, banking: 0 },
      { x: 70, y: 1.0, z: 380, width: 16, banking: 0.05 },
      { x: 220, y: 3.8, z: 540, width: 18, banking: 0.08 }, // Skyway bridge ramp
      { x: 420, y: 4.2, z: 580, width: 18, banking: 0 },    // Elevated viaduct
      { x: 620, y: 3.5, z: 460, width: 18, banking: -0.06 },
      { x: 720, y: 1.2, z: 260, width: 16, banking: -0.08 },
      { x: 740, y: 0.5, z: 40, width: 16, banking: 0 },      // Coastal straight
      { x: 680, y: 0.5, z: -180, width: 16, banking: 0 },
      { x: 500, y: 0.5, z: -380, width: 18, banking: 0.06 }, // Docklands entrance
      { x: 280, y: 0.5, z: -440, width: 18, banking: 0.08 },
      { x: 90, y: 1.2, z: -320, width: 16, banking: -0.05 }, // Mountain pass return
      { x: -30, y: 0.5, z: -140, width: 16, banking: 0 },
    ],
  },
  {
    id: "festival-circuit",
    title: "Horizon Festival Grand Circuit",
    category: "Circuit",
    biome: "Festival Valley",
    difficulty: "Rookie",
    laps: 2,
    opponentCount: 5,
    description: "The premier circuit of the Horizon Festival. High-speed sweepers winding past the main festival stage, giant hot air balloons, and cheering spectator grandstands.",
    timeOfDay: "day",
    weather: "clear",
    rewards: {
      credits: 15000,
      xp: 3200,
    },
    startHeadingDeg: 0,
    trackWaypoints: [
      { x: 0, y: 0.5, z: 0, width: 14, banking: 0 },
      { x: 20, y: 0.5, z: 120, width: 14, banking: 0.05 },
      { x: 80, y: 1.2, z: 240, width: 14, banking: 0.08 },
      { x: 180, y: 2.0, z: 320, width: 16, banking: 0.12 },
      { x: 290, y: 2.5, z: 310, width: 16, banking: 0.1 },
      { x: 380, y: 1.8, z: 210, width: 14, banking: 0.06 },
      { x: 390, y: 1.0, z: 80, width: 14, banking: 0 },
      { x: 330, y: 0.8, z: -60, width: 14, banking: -0.06 },
      { x: 210, y: 0.5, z: -160, width: 14, banking: -0.08 },
      { x: 80, y: 0.5, z: -150, width: 14, banking: -0.04 },
      { x: -10, y: 0.5, z: -70, width: 14, banking: 0 },
    ],
  },
  {
    id: "neon-city-street",
    title: "Vice City Midnight Overpass",
    category: "Street",
    biome: "Neon City",
    difficulty: "Expert",
    laps: 1, // Sprint
    opponentCount: 5,
    description: "High-octane illegal street race through the rain-slicked skyscrapers of Vice City. Dangerous 90-degree city intersections, neon reflections, and elevated bridge drops.",
    timeOfDay: "night",
    weather: "neon-rain",
    rewards: {
      credits: 24000,
      xp: 4500,
    },
    startHeadingDeg: 0,
    trackWaypoints: [
      { x: 0, y: 0.5, z: 0, width: 15, banking: 0 },
      { x: 0, y: 0.5, z: 180, width: 15, banking: 0 },
      { x: 60, y: 0.8, z: 270, width: 16, banking: 0.05 },
      { x: 190, y: 1.5, z: 320, width: 16, banking: 0.08 },
      { x: 340, y: 3.5, z: 320, width: 18, banking: 0 }, // Bridge overpass
      { x: 480, y: 3.5, z: 260, width: 18, banking: 0 },
      { x: 550, y: 2.0, z: 120, width: 16, banking: -0.05 },
      { x: 550, y: 0.8, z: -80, width: 16, banking: 0 },
      { x: 460, y: 0.5, z: -220, width: 15, banking: -0.08 },
      { x: 300, y: 0.5, z: -280, width: 15, banking: 0 },
      { x: 140, y: 0.5, z: -250, width: 15, banking: 0 },
      { x: 20, y: 0.5, z: -120, width: 15, banking: 0 },
    ],
  },
  {
    id: "coastal-highway-sprint",
    title: "Pacific Horizon Coastline",
    category: "Sprint",
    biome: "Coastal Highway",
    difficulty: "Pro",
    laps: 1,
    opponentCount: 4,
    description: "Wide-open panoramic coastal highway race at golden hour. Top-speed drafting along the ocean seawall with rolling cliff curves.",
    timeOfDay: "sunset",
    weather: "clear",
    rewards: {
      credits: 18500,
      xp: 3600,
    },
    startHeadingDeg: 0,
    trackWaypoints: [
      { x: 0, y: 0.5, z: 0, width: 16, banking: 0 },
      { x: -40, y: 0.8, z: 150, width: 16, banking: -0.04 },
      { x: -110, y: 1.2, z: 300, width: 16, banking: -0.08 },
      { x: -120, y: 1.8, z: 460, width: 16, banking: 0 },
      { x: -50, y: 2.2, z: 620, width: 18, banking: 0.06 },
      { x: 60, y: 2.0, z: 740, width: 18, banking: 0.1 },
      { x: 190, y: 1.5, z: 800, width: 18, banking: 0.08 },
      { x: 320, y: 1.0, z: 760, width: 18, banking: -0.05 },
      { x: 400, y: 0.8, z: 620, width: 16, banking: -0.08 },
      { x: 380, y: 0.5, z: 440, width: 16, banking: 0 },
      { x: 260, y: 0.5, z: 280, width: 16, banking: 0.05 },
      { x: 120, y: 0.5, z: 120, width: 16, banking: 0.03 },
    ],
  },
  {
    id: "industrial-drift-yard",
    title: "Dockside Drift Syndicate",
    category: "Drift",
    biome: "Industrial District",
    difficulty: "Expert",
    laps: 2,
    opponentCount: 3,
    description: "Tight technical drift arena carved between shipping containers and port cranes. High-angle drifting scores big points and multiplies cash rewards.",
    timeOfDay: "night",
    weather: "overcast",
    rewards: {
      credits: 28000,
      xp: 5000,
    },
    startHeadingDeg: 0,
    trackWaypoints: [
      { x: 0, y: 0.5, z: 0, width: 18, banking: 0 },
      { x: 0, y: 0.5, z: 90, width: 18, banking: 0 },
      { x: 70, y: 0.5, z: 160, width: 20, banking: 0.1 },
      { x: 160, y: 0.5, z: 150, width: 20, banking: 0.1 },
      { x: 210, y: 0.5, z: 70, width: 18, banking: -0.08 },
      { x: 160, y: 0.5, z: -10, width: 20, banking: -0.1 },
      { x: 70, y: 0.5, z: -20, width: 20, banking: 0 },
    ],
  },
];
