// Realistic 3D Open World Environment Manager for Apex Horizon: Overdrive
// Builds realistic suburban residential neighborhoods with authentic multi-part houses,
// front porches, chimneys, gabled roofs, garages, driveways, lawns, trees, picket fences,
// plus a full Horizon Gas Station, commercial shopping plaza, coastal promenade, and open-world road grid.

import {
  type Application,
  Color,
  Entity,
  StandardMaterial,
  Vec3,
} from "playcanvas";

import { TrackSpline } from "./TrackSpline";
import { type BiomeType, type RaceEventDefinition } from "../racing/RaceEvents";
import { audio } from "../audio/SoundEngine";
import type { VehicleManager } from "../vehicles/VehicleManager";

interface SpeedTrap {
  entity: Entity;
  x: number;
  y: number;
  z: number;
  radius: number;
  lastTriggerTime: number;
}

export class WorldManager {
  private app!: Application;
  public root!: Entity;
  private roadRoot!: Entity;
  private sceneryRoot!: Entity;
  private lightsRoot!: Entity;
  private interactiveRoot!: Entity;

  private sunEntity: Entity | null = null;
  public currentBiome: BiomeType = "Neon City";

  // Speed traps
  private speedTraps: SpeedTrap[] = [];

  // PBR Automotive & Architectural Materials
  private roadMaterial!: StandardMaterial;
  private curbMaterial!: StandardMaterial;
  private sidewalkMaterial!: StandardMaterial;
  private drivewayMaterial!: StandardMaterial;
  private lawnMaterial!: StandardMaterial;
  private terrainMaterial!: StandardMaterial;
  private oceanMaterial!: StandardMaterial;
  private sandMaterial!: StandardMaterial;

  // Markings
  private lineWhiteMaterial!: StandardMaterial;
  private lineYellowMaterial!: StandardMaterial;
  private crosswalkMaterial!: StandardMaterial;

  // House Materials
  private houseSidingMaterials: StandardMaterial[] = [];
  private roofShingleMaterials: StandardMaterial[] = [];
  private terracottaRoofMaterial!: StandardMaterial;
  private brickChimneyMaterial!: StandardMaterial;
  private stoneFoundationMaterial!: StandardMaterial;
  private whiteTrimMaterial!: StandardMaterial;
  private darkTrimMaterial!: StandardMaterial;
  private windowLitWarmMaterial!: StandardMaterial;
  private windowReflectiveMaterial!: StandardMaterial;
  private doorWoodMaterials: StandardMaterial[] = [];
  private garageDoorMaterial!: StandardMaterial;
  private porchWoodMaterial!: StandardMaterial;
  private picketFenceMaterial!: StandardMaterial;

  // Commercial & Gas Station Materials
  private gasCanopyMaterial!: StandardMaterial;
  private gasPumpRedMaterial!: StandardMaterial;
  private gasPumpBlueMaterial!: StandardMaterial;
  private neonSignRedMaterial!: StandardMaterial;
  private neonSignCyanMaterial!: StandardMaterial;
  private neonSignYellowMaterial!: StandardMaterial;
  private storeWallMaterial!: StandardMaterial;
  private awningMaterials: StandardMaterial[] = [];

  // Foliage & Street Furniture Materials
  private treeTrunkMaterial!: StandardMaterial;
  private treeFoliageMaterial!: StandardMaterial;
  private palmTrunkMaterial!: StandardMaterial;
  private palmFrondMaterial!: StandardMaterial;
  private hedgeMaterial!: StandardMaterial;
  private streetlampPoleMaterial!: StandardMaterial;
  private streetlampLightMaterial!: StandardMaterial;
  private metalSilverMaterial!: StandardMaterial;

  public initialize(app: Application): void {
    this.app = app;
    this.root = new Entity("WorldRoot", app);
    this.roadRoot = new Entity("RoadRoot", app);
    this.sceneryRoot = new Entity("SceneryRoot", app);
    this.lightsRoot = new Entity("LightsRoot", app);
    this.interactiveRoot = new Entity("InteractiveRoot", app);

    this.app.root.addChild(this.root);
    this.root.addChild(this.roadRoot);
    this.root.addChild(this.sceneryRoot);
    this.root.addChild(this.lightsRoot);
    this.root.addChild(this.interactiveRoot);

    this.initMaterials();
  }

  private initMaterials(): void {
    // 1. Roads, Curbs, Sidewalks & Ground
    this.roadMaterial = this.makeMat([0.08, 0.085, 0.09], 0.1, 0.52);
    this.curbMaterial = this.makeMat([0.48, 0.50, 0.52], 0.05, 0.35);
    this.sidewalkMaterial = this.makeMat([0.42, 0.44, 0.46], 0.04, 0.28);
    this.drivewayMaterial = this.makeMat([0.36, 0.38, 0.40], 0.05, 0.30);
    this.lawnMaterial = this.makeMat([0.10, 0.28, 0.11], 0, 0.18);
    this.terrainMaterial = this.makeMat([0.12, 0.22, 0.11], 0, 0.15);
    this.oceanMaterial = this.makeMat([0.02, 0.25, 0.45], 0.35, 0.98);
    this.sandMaterial = this.makeMat([0.76, 0.68, 0.48], 0, 0.15);

    // 2. Markings
    this.lineWhiteMaterial = this.makeMat([0.96, 0.96, 0.96], 0.1, 0.8, [0.4, 0.4, 0.4]);
    this.lineYellowMaterial = this.makeMat([1.0, 0.78, 0.08], 0.1, 0.8, [0.7, 0.55, 0.05]);
    this.crosswalkMaterial = this.makeMat([0.92, 0.92, 0.94], 0.05, 0.75);

    // 3. House Sidings (Diverse authentic color palette)
    this.houseSidingMaterials = [
      this.makeMat([0.88, 0.86, 0.80], 0.02, 0.35), // Soft Colonial Cream
      this.makeMat([0.32, 0.44, 0.54], 0.02, 0.35), // Cape Cod Slate Blue
      this.makeMat([0.45, 0.52, 0.42], 0.02, 0.35), // Pacific Sage Green
      this.makeMat([0.92, 0.92, 0.94], 0.02, 0.40), // Classic Farmhouse White
      this.makeMat([0.75, 0.58, 0.48], 0.02, 0.30), // Warm Sandstone / Terracotta
      this.makeMat([0.22, 0.24, 0.28], 0.04, 0.45), // Modern Architectural Charcoal
      this.makeMat([0.65, 0.45, 0.32], 0.02, 0.25), // Natural Cedar Wood Siding
    ];

    // 4. Roof Materials
    this.roofShingleMaterials = [
      this.makeMat([0.16, 0.18, 0.22], 0.05, 0.22), // Charcoal Slate Shingle
      this.makeMat([0.28, 0.26, 0.24], 0.05, 0.22), // Weathered Timber Shake
      this.makeMat([0.20, 0.26, 0.22], 0.05, 0.22), // Forest Green Slate
    ];
    this.terracottaRoofMaterial = this.makeMat([0.78, 0.35, 0.18], 0.02, 0.35); // Spanish Clay Barrel Tile
    this.brickChimneyMaterial = this.makeMat([0.62, 0.24, 0.18], 0.02, 0.28); // Red Brick
    this.stoneFoundationMaterial = this.makeMat([0.38, 0.38, 0.40], 0.05, 0.25); // Cut Stone Foundation
    this.whiteTrimMaterial = this.makeMat([0.96, 0.96, 0.96], 0.05, 0.55); // Crisp White Fascia & Trim
    this.darkTrimMaterial = this.makeMat([0.12, 0.12, 0.14], 0.08, 0.50);

    // 5. Windows & Doors
    this.windowLitWarmMaterial = this.makeMat([0.95, 0.85, 0.55], 0, 0.95, [2.4, 1.9, 0.9]); // Cozy warm interior glow
    this.windowReflectiveMaterial = this.makeMat([0.08, 0.14, 0.22], 0.85, 0.95);
    this.doorWoodMaterials = [
      this.makeMat([0.45, 0.18, 0.12], 0.1, 0.65), // Mahogany
      this.makeMat([0.15, 0.32, 0.42], 0.1, 0.65), // Navy Blue
      this.makeMat([0.55, 0.12, 0.14], 0.1, 0.65), // Heritage Red
      this.makeMat([0.14, 0.14, 0.16], 0.1, 0.65), // Contemporary Black
    ];
    this.garageDoorMaterial = this.makeMat([0.85, 0.86, 0.88], 0.15, 0.45);
    this.porchWoodMaterial = this.makeMat([0.52, 0.40, 0.28], 0.02, 0.25);
    this.picketFenceMaterial = this.makeMat([0.95, 0.95, 0.96], 0.02, 0.45);

    // 6. Commercial & Gas Station
    this.gasCanopyMaterial = this.makeMat([0.92, 0.92, 0.94], 0.45, 0.85);
    this.gasPumpRedMaterial = this.makeMat([0.88, 0.12, 0.14], 0.2, 0.75);
    this.gasPumpBlueMaterial = this.makeMat([0.12, 0.38, 0.88], 0.2, 0.75);
    this.neonSignRedMaterial = this.makeMat([1.0, 0.1, 0.1], 0, 1.0, [3.2, 0.2, 0.2]);
    this.neonSignCyanMaterial = this.makeMat([0.1, 0.9, 1.0], 0, 1.0, [0.2, 2.8, 3.2]);
    this.neonSignYellowMaterial = this.makeMat([1.0, 0.85, 0.1], 0, 1.0, [3.0, 2.4, 0.2]);
    this.storeWallMaterial = this.makeMat([0.82, 0.80, 0.76], 0.05, 0.35);
    this.awningMaterials = [
      this.makeMat([0.85, 0.15, 0.15], 0.02, 0.3),
      this.makeMat([0.15, 0.45, 0.75], 0.02, 0.3),
      this.makeMat([0.20, 0.55, 0.25], 0.02, 0.3),
    ];

    // 7. Foliage & Street Furniture
    this.treeTrunkMaterial = this.makeMat([0.26, 0.18, 0.12], 0.02, 0.20);
    this.treeFoliageMaterial = this.makeMat([0.12, 0.32, 0.10], 0, 0.15);
    this.palmTrunkMaterial = this.makeMat([0.34, 0.28, 0.22], 0.02, 0.25);
    this.palmFrondMaterial = this.makeMat([0.18, 0.42, 0.12], 0, 0.20);
    this.hedgeMaterial = this.makeMat([0.08, 0.24, 0.08], 0, 0.15);
    this.streetlampPoleMaterial = this.makeMat([0.15, 0.16, 0.18], 0.75, 0.80);
    this.streetlampLightMaterial = this.makeMat([1.0, 0.95, 0.75], 0, 1.0, [2.5, 2.3, 1.6]);
    this.metalSilverMaterial = this.makeMat([0.75, 0.76, 0.78], 0.85, 0.85);
  }

  private makeMat(
    color: [number, number, number],
    metalness = 0,
    gloss = 0.5,
    emissive?: [number, number, number]
  ): StandardMaterial {
    const m = new StandardMaterial();
    m.diffuse = new Color(color[0], color[1], color[2]);
    m.useMetalness = true;
    m.metalness = metalness;
    m.gloss = gloss;
    if (emissive) {
      m.emissive = new Color(emissive[0], emissive[1], emissive[2]);
    }
    m.update();
    return m;
  }

  private makeEntity(name: string): Entity {
    return new Entity(name, this.app);
  }

  public setupEnvironment(event: RaceEventDefinition, spline: TrackSpline): void {
    this.currentBiome = event.biome;
    this.clearWorld();

    // 1. Atmospheric Lighting
    this.setupLighting(event.timeOfDay, event.weather);

    // 2. Continuous Open World Ground Plane
    this.buildOpenWorldGround();

    // 3. Multi-Lane Road Network, Intersections, Curbs & Markings
    this.buildRoadNetwork(spline);

    // 4. Suburban Residential Neighborhoods (Authentic Real Houses)
    this.buildSuburbanNeighborhoods();

    // 5. Open-World Commercial Center & Gas Station
    this.buildCommercialHub();

    // 6. Coastal Beachfront Promenade & Palms
    this.buildCoastalPromenade();

    // 7. Streetlamps, Signs, Traffic Lights, and Landscaping
    this.buildStreetscapeFurniture(spline);
  }

  private clearWorld(): void {
    this.speedTraps = [];

    if (this.roadRoot?.children) {
      const roadChildren = [...this.roadRoot.children];
      for (const c of roadChildren) c.destroy();
    }

    if (this.sceneryRoot?.children) {
      const sceneryChildren = [...this.sceneryRoot.children];
      for (const c of sceneryChildren) c.destroy();
    }

    if (this.interactiveRoot?.children) {
      const interactiveChildren = [...this.interactiveRoot.children];
      for (const c of interactiveChildren) c.destroy();
    }

    if (this.lightsRoot?.children) {
      const lightsChildren = [...this.lightsRoot.children];
      for (const c of lightsChildren) c.destroy();
    }
  }

  private setupLighting(timeOfDay: "day" | "sunset" | "night", _weather: "clear" | "overcast" | "neon-rain"): void {
    this.sunEntity = this.makeEntity("SunLight");
    this.sunEntity.addComponent("light", {
      type: "directional",
      castShadows: true,
      shadowResolution: 2048,
      shadowBias: 0.18,
      normalOffsetBias: 0.05,
      shadowDistance: 320,
    });
    this.lightsRoot.addChild(this.sunEntity);

    if (timeOfDay === "day") {
      this.sunEntity.setEulerAngles(48, 38, 0);
      if (this.sunEntity.light) {
        this.sunEntity.light.color = new Color(1.0, 0.98, 0.92);
        this.sunEntity.light.intensity = 1.35;
      }
      this.terrainMaterial.diffuse = new Color(0.12, 0.28, 0.12);
    } else if (timeOfDay === "sunset") {
      this.sunEntity.setEulerAngles(16, 62, 0);
      if (this.sunEntity.light) {
        this.sunEntity.light.color = new Color(1.0, 0.62, 0.32);
        this.sunEntity.light.intensity = 1.25;
      }
      this.terrainMaterial.diffuse = new Color(0.18, 0.22, 0.12);
    } else {
      // Night / Midnight
      this.sunEntity.setEulerAngles(35, 120, 0);
      if (this.sunEntity.light) {
        this.sunEntity.light.color = new Color(0.25, 0.35, 0.60);
        this.sunEntity.light.intensity = 0.55;
      }
      this.terrainMaterial.diffuse = new Color(0.04, 0.08, 0.05);
    }
  }

  // -------------------------------------------------------------
  // 1. OPEN WORLD EXPANSIVE GROUND
  // -------------------------------------------------------------
  private buildOpenWorldGround(): void {
    // Vast drivable continuous ground (2500m x 2500m)
    const ground = this.makeEntity("ContinuousOpenWorldGround");
    ground.addComponent("render", { type: "box", receiveShadows: true });
    ground.setLocalScale(2600, 1.0, 2600);
    ground.setLocalPosition(300, -0.5, 0);
    ground.render!.material = this.terrainMaterial;
    this.sceneryRoot.addChild(ground);

    // Ocean Bay on East / Coastal side
    const ocean = this.makeEntity("OceanBay");
    ocean.addComponent("render", { type: "box", receiveShadows: true });
    ocean.setLocalScale(1400, 1.0, 2400);
    ocean.setLocalPosition(1350, -0.4, 0);
    ocean.render!.material = this.oceanMaterial;
    this.sceneryRoot.addChild(ocean);

    // Sandy Beach shoreline
    const beach = this.makeEntity("SandyBeach");
    beach.addComponent("render", { type: "box", receiveShadows: true });
    beach.setLocalScale(110, 0.9, 2400);
    beach.setLocalPosition(720, -0.35, 0);
    beach.render!.material = this.sandMaterial;
    this.sceneryRoot.addChild(beach);
  }

  // -------------------------------------------------------------
  // 2. ROAD NETWORK & STREET PAVING
  // -------------------------------------------------------------
  private buildRoadNetwork(spline: TrackSpline): void {
    const totalDist = spline.totalLength;
    const segmentLength = 10;
    const steps = Math.floor(totalDist / segmentLength);

    for (let i = 0; i < steps; i++) {
      const d1 = i * segmentLength;
      const d2 = ((i + 1) * segmentLength) % totalDist;

      const p1 = spline.getPointAtDistance(d1);
      const p2 = spline.getPointAtDistance(d2);

      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5;
      const mz = (p1.z + p2.z) * 0.5;

      const dx = p2.x - p1.x;
      const dz = p2.z - p1.z;
      const segLen = Math.max(0.1, Math.sqrt(dx * dx + dz * dz));
      const headingRad = Math.atan2(dx, dz);
      const headingDeg = (headingRad * 180) / Math.PI;

      const roadWidth = 16.0;

      // Main Road Pavement
      const roadSeg = this.makeEntity(`RoadSegment_${i}`);
      roadSeg.addComponent("render", { type: "box", receiveShadows: true });
      roadSeg.setLocalScale(roadWidth, 0.22, segLen + 0.3);
      roadSeg.setLocalPosition(mx, my + 0.05, mz);
      roadSeg.setLocalEulerAngles(0, headingDeg, 0);
      roadSeg.render!.material = this.roadMaterial;
      this.roadRoot.addChild(roadSeg);

      // Sidewalks on both sides
      const swWidth = 3.2;
      [-1, 1].forEach((side) => {
        const sw = this.makeEntity(`Sidewalk_${i}_${side}`);
        sw.addComponent("render", { type: "box", receiveShadows: true });
        sw.setLocalScale(swWidth, 0.38, segLen + 0.3);
        const offsetX = -Math.cos(headingRad) * (side * (roadWidth * 0.5 + swWidth * 0.5));
        const offsetZ = Math.sin(headingRad) * (side * (roadWidth * 0.5 + swWidth * 0.5));
        sw.setLocalPosition(mx + offsetX, my + 0.14, mz + offsetZ);
        sw.setLocalEulerAngles(0, headingDeg, 0);
        sw.render!.material = this.sidewalkMaterial;
        this.roadRoot.addChild(sw);

        // Raised Curb Lip
        const curb = this.makeEntity(`Curb_${i}_${side}`);
        curb.addComponent("render", { type: "box", receiveShadows: true });
        curb.setLocalScale(0.35, 0.40, segLen + 0.3);
        const curbOffsetX = -Math.cos(headingRad) * (side * (roadWidth * 0.5 + 0.18));
        const curbOffsetZ = Math.sin(headingRad) * (side * (roadWidth * 0.5 + 0.18));
        curb.setLocalPosition(mx + curbOffsetX, my + 0.15, mz + curbOffsetZ);
        curb.setLocalEulerAngles(0, headingDeg, 0);
        curb.render!.material = this.curbMaterial;
        this.roadRoot.addChild(curb);
      });

      // Double Solid Yellow Centerlines
      [-0.15, 0.15].forEach((yOff, yIdx) => {
        const yellowLine = this.makeEntity(`CenterLine_${i}_${yIdx}`);
        yellowLine.addComponent("render", { type: "box", castShadows: false });
        yellowLine.setLocalScale(0.18, 0.04, segLen);
        const lOffX = -Math.cos(headingRad) * yOff;
        const lOffZ = Math.sin(headingRad) * yOff;
        yellowLine.setLocalPosition(mx + lOffX, my + 0.18, mz + lOffZ);
        yellowLine.setLocalEulerAngles(0, headingDeg, 0);
        yellowLine.render!.material = this.lineYellowMaterial;
        this.roadRoot.addChild(yellowLine);
      });

      // Dashed White Lane Dividers
      if (i % 2 === 0) {
        [-roadWidth * 0.25, roadWidth * 0.25].forEach((wOff, wIdx) => {
          const dash = this.makeEntity(`WhiteDash_${i}_${wIdx}`);
          dash.addComponent("render", { type: "box", castShadows: false });
          dash.setLocalScale(0.22, 0.04, segLen * 0.55);
          const dOffX = -Math.cos(headingRad) * wOff;
          const dOffZ = Math.sin(headingRad) * wOff;
          dash.setLocalPosition(mx + dOffX, my + 0.18, mz + dOffZ);
          dash.setLocalEulerAngles(0, headingDeg, 0);
          dash.render!.material = this.lineWhiteMaterial;
          this.roadRoot.addChild(dash);
        });
      }
    }

    // Connect residential avenues branching out from the main boulevard
    this.buildResidentialStreets();
  }

  private buildResidentialStreets(): void {
    // 1. Maple Street (Western Suburban Avenue: X = -50, Z from -100 to 350)
    const mapleStreet = this.makeEntity("MapleStreetAvenue");
    mapleStreet.addComponent("render", { type: "box", receiveShadows: true });
    mapleStreet.setLocalScale(11.0, 0.22, 450);
    mapleStreet.setLocalPosition(-75, 0.05, 125);
    mapleStreet.render!.material = this.roadMaterial;
    this.roadRoot.addChild(mapleStreet);

    // Maple Street Sidewalks
    [-1, 1].forEach((side) => {
      const sw = this.makeEntity(`MapleSW_${side}`);
      sw.addComponent("render", { type: "box", receiveShadows: true });
      sw.setLocalScale(2.6, 0.36, 450);
      sw.setLocalPosition(-75 + side * 6.8, 0.13, 125);
      sw.render!.material = this.sidewalkMaterial;
      this.roadRoot.addChild(sw);
    });

    // 2. Oakridge Avenue (Cross Street: Z = 120, X from -150 to 50)
    const oakridge = this.makeEntity("OakridgeAvenue");
    oakridge.addComponent("render", { type: "box", receiveShadows: true });
    oakridge.setLocalScale(200, 0.22, 11.0);
    oakridge.setLocalPosition(-50, 0.05, 120);
    oakridge.render!.material = this.roadMaterial;
    this.roadRoot.addChild(oakridge);

    // 4. Zebra Crosswalk Stripes at Intersection (Maple St & Oakridge Ave)
    for (let c = -4; c <= 4; c++) {
      const stripe = this.makeEntity(`CrosswalkStripe_${c}`);
      stripe.addComponent("render", { type: "box", castShadows: false });
      stripe.setLocalScale(0.65, 0.04, 3.8);
      stripe.setLocalPosition(-75 + c * 1.1, 0.18, 114);
      stripe.render!.material = this.crosswalkMaterial;
      this.roadRoot.addChild(stripe);
    }

    // Roundabout Center Island (Green lawn with landmark tree & fountain)
    const island = this.makeEntity("RoundaboutIsland");
    island.addComponent("render", { type: "cylinder", receiveShadows: true });
    island.setLocalScale(14, 0.45, 14);
    island.setLocalPosition(-150, 0.2, 120);
    island.render!.material = this.lawnMaterial;
    this.sceneryRoot.addChild(island);

    // Landmark Oak Tree in center
    this.buildShadeTree(-150, 0.45, 120, 1.4);
  }

  // -------------------------------------------------------------
  // 3. PROCEDURAL REAL HOUSES BUILDER
  // -------------------------------------------------------------
  public buildRealisticHouse(
    parent: Entity,
    x: number,
    y: number,
    z: number,
    rotY: number,
    style: number = 0,
    colorIdx: number = 0
  ): Entity {
    const houseRoot = this.makeEntity(`House_${Math.round(x)}_${Math.round(z)}`);
    houseRoot.setLocalPosition(x, y, z);
    houseRoot.setLocalEulerAngles(0, rotY, 0);
    parent.addChild(houseRoot);

    const sidingMat = this.houseSidingMaterials[colorIdx % this.houseSidingMaterials.length];
    const roofMat = style === 2 ? this.terracottaRoofMaterial : this.roofShingleMaterials[colorIdx % this.roofShingleMaterials.length];
    const doorMat = this.doorWoodMaterials[colorIdx % this.doorWoodMaterials.length];

    // 1. Manicured Front & Back Lawn Plot
    const lawn = this.makeEntity("HouseLawnPlot");
    lawn.addComponent("render", { type: "box", receiveShadows: true });
    lawn.setLocalScale(26.0, 0.16, 26.0);
    lawn.setLocalPosition(0, 0.08, 0);
    lawn.render!.material = this.lawnMaterial;
    houseRoot.addChild(lawn);

    // 2. Concrete Driveway leading to street
    const driveway = this.makeEntity("Driveway");
    driveway.addComponent("render", { type: "box", receiveShadows: true });
    driveway.setLocalScale(6.2, 0.19, 13.0);
    driveway.setLocalPosition(-6.8, 0.09, -6.5);
    driveway.render!.material = this.drivewayMaterial;
    houseRoot.addChild(driveway);

    // 3. Flagstone Front Walkway
    const walkway = this.makeEntity("FrontWalkway");
    walkway.addComponent("render", { type: "box", receiveShadows: true });
    walkway.setLocalScale(1.8, 0.20, 7.5);
    walkway.setLocalPosition(0.5, 0.10, -6.0);
    walkway.render!.material = this.sidewalkMaterial;
    houseRoot.addChild(walkway);

    // 4. Stone / Concrete Foundation
    const foundation = this.makeEntity("Foundation");
    foundation.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    foundation.setLocalScale(14.5, 0.50, 12.0);
    foundation.setLocalPosition(1.5, 0.25, 2.0);
    foundation.render!.material = this.stoneFoundationMaterial;
    houseRoot.addChild(foundation);

    // 5. Main House Body (Ground Floor)
    const groundFloor = this.makeEntity("GroundFloor");
    groundFloor.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    groundFloor.setLocalScale(14.0, 3.2, 11.5);
    groundFloor.setLocalPosition(1.5, 1.85, 2.0);
    groundFloor.render!.material = sidingMat;
    houseRoot.addChild(groundFloor);

    // 6. Second Floor
    const secondFloor = this.makeEntity("SecondFloor");
    secondFloor.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    secondFloor.setLocalScale(12.8, 2.8, 10.2);
    secondFloor.setLocalPosition(1.5, 4.85, 2.0);
    secondFloor.render!.material = sidingMat;
    houseRoot.addChild(secondFloor);

    // 7. Roof Construction
    if (style === 1) {
      // Modern Flat Roof with Architectural Trim & Balcony
      const flatRoof = this.makeEntity("ModernFlatRoof");
      flatRoof.addComponent("render", { type: "box", castShadows: true });
      flatRoof.setLocalScale(13.8, 0.40, 11.2);
      flatRoof.setLocalPosition(1.5, 6.45, 2.0);
      flatRoof.render!.material = this.darkTrimMaterial;
      houseRoot.addChild(flatRoof);

      // Upper Modern Glass Balcony
      const balconyFloor = this.makeEntity("BalconyFloor");
      balconyFloor.addComponent("render", { type: "box", castShadows: true });
      balconyFloor.setLocalScale(7.5, 0.25, 3.2);
      balconyFloor.setLocalPosition(0, 3.5, -4.5);
      balconyFloor.render!.material = this.darkTrimMaterial;
      houseRoot.addChild(balconyFloor);

      const balconyGlass = this.makeEntity("BalconyGlassRailing");
      balconyGlass.addComponent("render", { type: "box", castShadows: false });
      balconyGlass.setLocalScale(7.4, 0.95, 0.08);
      balconyGlass.setLocalPosition(0, 4.1, -6.0);
      balconyGlass.render!.material = this.windowReflectiveMaterial;
      houseRoot.addChild(balconyGlass);
    } else {
      // Classic Pitched Gable Roof with Overhang Eaves
      const pitchAngle = style === 2 ? 22 : 28;
      const roofDepth = 12.0;

      // Left Roof Pitch
      const roofLeft = this.makeEntity("RoofLeftPitch");
      roofLeft.addComponent("render", { type: "box", castShadows: true });
      roofLeft.setLocalScale(7.8, 0.18, roofDepth);
      roofLeft.setLocalPosition(-1.8, 7.1, 2.0);
      roofLeft.setLocalEulerAngles(0, 0, pitchAngle);
      roofLeft.render!.material = roofMat;
      houseRoot.addChild(roofLeft);

      // Right Roof Pitch
      const roofRight = this.makeEntity("RoofRightPitch");
      roofRight.addComponent("render", { type: "box", castShadows: true });
      roofRight.setLocalScale(7.8, 0.18, roofDepth);
      roofRight.setLocalPosition(4.8, 7.1, 2.0);
      roofRight.setLocalEulerAngles(0, 0, -pitchAngle);
      roofRight.render!.material = roofMat;
      houseRoot.addChild(roofRight);

      // Roof Ridge Cap
      const ridge = this.makeEntity("RoofRidgeCap");
      ridge.addComponent("render", { type: "box", castShadows: true });
      ridge.setLocalScale(0.45, 0.22, roofDepth + 0.2);
      ridge.setLocalPosition(1.5, 8.0, 2.0);
      ridge.render!.material = this.whiteTrimMaterial;
      houseRoot.addChild(ridge);

      // Front Dormer Window (Craftsman style)
      if (style === 0) {
        const dormer = this.makeEntity("RoofDormer");
        dormer.addComponent("render", { type: "box", castShadows: true });
        dormer.setLocalScale(2.6, 1.8, 2.2);
        dormer.setLocalPosition(1.5, 6.8, -1.8);
        dormer.render!.material = sidingMat;
        houseRoot.addChild(dormer);

        const dormerWin = this.makeEntity("DormerWindow");
        dormerWin.addComponent("render", { type: "box", castShadows: false });
        dormerWin.setLocalScale(1.4, 1.0, 0.08);
        dormerWin.setLocalPosition(1.5, 6.8, -2.95);
        dormerWin.render!.material = this.windowLitWarmMaterial;
        houseRoot.addChild(dormerWin);
      }
    }

    // 8. Brick Chimney
    const chimney = this.makeEntity("Chimney");
    chimney.addComponent("render", { type: "box", castShadows: true });
    chimney.setLocalScale(1.1, 5.2, 1.1);
    chimney.setLocalPosition(7.2, 6.2, 1.5);
    chimney.render!.material = this.brickChimneyMaterial;
    houseRoot.addChild(chimney);

    const chimneyCap = this.makeEntity("ChimneyCap");
    chimneyCap.addComponent("render", { type: "box", castShadows: true });
    chimneyCap.setLocalScale(1.3, 0.18, 1.3);
    chimneyCap.setLocalPosition(7.2, 8.85, 1.5);
    chimneyCap.render!.material = this.stoneFoundationMaterial;
    houseRoot.addChild(chimneyCap);

    // 9. Covered Front Porch & Veranda
    const porchDeck = this.makeEntity("PorchDeck");
    porchDeck.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    porchDeck.setLocalScale(5.8, 0.35, 2.6);
    porchDeck.setLocalPosition(0.5, 0.425, -4.5);
    porchDeck.render!.material = this.porchWoodMaterial;
    houseRoot.addChild(porchDeck);

    // Porch Steps leading to walkway
    const step1 = this.makeEntity("PorchStep1");
    step1.addComponent("render", { type: "box", receiveShadows: true });
    step1.setLocalScale(2.2, 0.18, 0.6);
    step1.setLocalPosition(0.5, 0.18, -6.0);
    step1.render!.material = this.stoneFoundationMaterial;
    houseRoot.addChild(step1);

    // Porch Roof Canopy
    const porchRoof = this.makeEntity("PorchRoof");
    porchRoof.addComponent("render", { type: "box", castShadows: true });
    porchRoof.setLocalScale(6.2, 0.24, 2.8);
    porchRoof.setLocalPosition(0.5, 3.4, -4.5);
    porchRoof.render!.material = roofMat;
    houseRoot.addChild(porchRoof);

    // Porch Turned Support Columns
    [-2.2, 0.5, 3.2].forEach((colX, cIdx) => {
      const col = this.makeEntity(`PorchCol_${cIdx}`);
      col.addComponent("render", { type: "cylinder", castShadows: true });
      col.setLocalScale(0.24, 2.8, 0.24);
      col.setLocalPosition(colX, 1.85, -5.6);
      col.render!.material = this.whiteTrimMaterial;
      houseRoot.addChild(col);
    });

    // 10. Front Entrance Door & Warm Porch Light
    const frontDoor = this.makeEntity("FrontDoor");
    frontDoor.addComponent("render", { type: "box", castShadows: false });
    frontDoor.setLocalScale(1.3, 2.3, 0.10);
    frontDoor.setLocalPosition(0.5, 1.7, -3.75);
    frontDoor.render!.material = doorMat;
    houseRoot.addChild(frontDoor);

    const doorFrame = this.makeEntity("DoorFrame");
    doorFrame.addComponent("render", { type: "box", castShadows: false });
    doorFrame.setLocalScale(1.5, 2.45, 0.06);
    doorFrame.setLocalPosition(0.5, 1.75, -3.72);
    doorFrame.render!.material = this.whiteTrimMaterial;
    houseRoot.addChild(doorFrame);

    // Warm Porch Lantern
    const porchLight = this.makeEntity("PorchLantern");
    porchLight.addComponent("render", { type: "box", castShadows: false });
    porchLight.setLocalScale(0.25, 0.35, 0.25);
    porchLight.setLocalPosition(0.5, 3.0, -4.0);
    porchLight.render!.material = this.windowLitWarmMaterial;
    houseRoot.addChild(porchLight);

    // 11. Multi-Pane Architectural Windows
    // Ground floor large picture window
    const winGround = this.makeEntity("WindowGround");
    winGround.addComponent("render", { type: "box", castShadows: false });
    winGround.setLocalScale(2.4, 1.8, 0.08);
    winGround.setLocalPosition(5.5, 1.9, -3.8);
    winGround.render!.material = this.windowLitWarmMaterial;
    houseRoot.addChild(winGround);

    const winGroundFrame = this.makeEntity("WindowGroundFrame");
    winGroundFrame.addComponent("render", { type: "box", castShadows: false });
    winGroundFrame.setLocalScale(2.6, 2.0, 0.05);
    winGroundFrame.setLocalPosition(5.5, 1.9, -3.78);
    winGroundFrame.render!.material = this.whiteTrimMaterial;
    houseRoot.addChild(winGroundFrame);

    // Second floor twin windows with decorative shutters
    [-2.2, 5.2].forEach((wX, wIdx) => {
      const winUpper = this.makeEntity(`WinUpper_${wIdx}`);
      winUpper.addComponent("render", { type: "box", castShadows: false });
      winUpper.setLocalScale(1.7, 1.6, 0.08);
      winUpper.setLocalPosition(wX, 4.8, -3.15);
      winUpper.render!.material = this.windowLitWarmMaterial;
      houseRoot.addChild(winUpper);

      // Window shutters
      [-1.05, 1.05].forEach((sSide, sIdx) => {
        const shutter = this.makeEntity(`Shutter_${wIdx}_${sIdx}`);
        shutter.addComponent("render", { type: "box", castShadows: false });
        shutter.setLocalScale(0.35, 1.6, 0.04);
        shutter.setLocalPosition(wX + sSide, 4.8, -3.12);
        shutter.render!.material = doorMat;
        houseRoot.addChild(shutter);
      });
    });

    // 12. Attached Garage with Roll-Up Door
    const garage = this.makeEntity("GarageWing");
    garage.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    garage.setLocalScale(5.8, 3.2, 8.5);
    garage.setLocalPosition(-6.8, 1.75, 1.2);
    garage.render!.material = sidingMat;
    houseRoot.addChild(garage);

    const garageRoof = this.makeEntity("GarageRoof");
    garageRoof.addComponent("render", { type: "box", castShadows: true });
    garageRoof.setLocalScale(6.4, 0.22, 9.0);
    garageRoof.setLocalPosition(-6.8, 3.4, 1.2);
    garageRoof.render!.material = roofMat;
    houseRoot.addChild(garageRoof);

    // Roll-up garage door with panel ribs
    const garageDoor = this.makeEntity("GarageDoor");
    garageDoor.addComponent("render", { type: "box", castShadows: false });
    garageDoor.setLocalScale(4.6, 2.3, 0.12);
    garageDoor.setLocalPosition(-6.8, 1.4, -3.1);
    garageDoor.render!.material = this.garageDoorMaterial;
    houseRoot.addChild(garageDoor);

    // Garage carriage light
    const garageLight = this.makeEntity("GarageCarriageLight");
    garageLight.addComponent("render", { type: "box", castShadows: false });
    garageLight.setLocalScale(0.24, 0.32, 0.24);
    garageLight.setLocalPosition(-6.8, 2.8, -3.2);
    garageLight.render!.material = this.windowLitWarmMaterial;
    houseRoot.addChild(garageLight);

    // 13. Curbside Suburban Mailbox
    const mailboxPost = this.makeEntity("MailboxPost");
    mailboxPost.addComponent("render", { type: "cylinder", castShadows: true });
    mailboxPost.setLocalScale(0.14, 1.15, 0.14);
    mailboxPost.setLocalPosition(-10.2, 0.6, -12.5);
    mailboxPost.render!.material = this.porchWoodMaterial;
    houseRoot.addChild(mailboxPost);

    const mailbox = this.makeEntity("MailboxBox");
    mailbox.addComponent("render", { type: "box", castShadows: true });
    mailbox.setLocalScale(0.35, 0.32, 0.55);
    mailbox.setLocalPosition(-10.2, 1.25, -12.5);
    mailbox.render!.material = this.metalSilverMaterial;
    houseRoot.addChild(mailbox);

    // 14. White Picket Fencing along property boundaries
    [-12.8, 12.8].forEach((fenceX, fIdx) => {
      const fence = this.makeEntity(`SideFence_${fIdx}`);
      fence.addComponent("render", { type: "box", castShadows: true });
      fence.setLocalScale(0.12, 1.05, 18.0);
      fence.setLocalPosition(fenceX, 0.55, 3.5);
      fence.render!.material = this.picketFenceMaterial;
      houseRoot.addChild(fence);
    });

    // 15. Landscaping: Foundation Boxwood Shrubs & Yard Tree
    [-1, 1].forEach((shSide) => {
      const shrub = this.makeEntity(`FoundationShrub_${shSide}`);
      shrub.addComponent("render", { type: "sphere", castShadows: true });
      shrub.setLocalScale(1.1, 0.9, 1.1);
      shrub.setLocalPosition(4.5 + shSide * 1.8, 0.55, -4.6);
      shrub.render!.material = this.hedgeMaterial;
      houseRoot.addChild(shrub);
    });

    // Mature Front-Yard Shade Tree
    this.buildShadeTree(x + 9.5, y, z - 8.5, 1.0);

    return houseRoot;
  }

  private buildShadeTree(x: number, y: number, z: number, scale = 1.0): void {
    const tree = this.makeEntity(`ShadeTree_${Math.round(x)}_${Math.round(z)}`);
    tree.setLocalPosition(x, y, z);
    this.sceneryRoot.addChild(tree);

    // Trunk
    const trunk = this.makeEntity("Trunk");
    trunk.addComponent("render", { type: "cylinder", castShadows: true });
    trunk.setLocalScale(0.65 * scale, 5.0 * scale, 0.65 * scale);
    trunk.setLocalPosition(0, 2.5 * scale, 0);
    trunk.render!.material = this.treeTrunkMaterial;
    tree.addChild(trunk);

    // Triple Lush Leaf Canopy
    const c1 = this.makeEntity("Canopy1");
    c1.addComponent("render", { type: "sphere", castShadows: true });
    c1.setLocalScale(4.8 * scale, 3.6 * scale, 4.8 * scale);
    c1.setLocalPosition(0, 5.5 * scale, 0);
    c1.render!.material = this.treeFoliageMaterial;
    tree.addChild(c1);

    const c2 = this.makeEntity("Canopy2");
    c2.addComponent("render", { type: "sphere", castShadows: true });
    c2.setLocalScale(3.8 * scale, 2.8 * scale, 3.8 * scale);
    c2.setLocalPosition(0.8 * scale, 7.0 * scale, -0.6 * scale);
    c2.render!.material = this.treeFoliageMaterial;
    tree.addChild(c2);
  }

  // -------------------------------------------------------------
  // 4. SUBURBAN RESIDENTIAL NEIGHBORHOODS (MAPLE GROVE & OAKRIDGE)
  // -------------------------------------------------------------
  private buildSuburbanNeighborhoods(): void {
    // 1. Maple Street Houses (North-South Avenue: X = -75, along Z from -50 to 320)
    const houseSpacing = 32;
    const mapleHouseCount = 11;

    for (let i = 0; i < mapleHouseCount; i++) {
      const zPos = -30 + i * houseSpacing;

      // West side of Maple Street (facing East toward street: rotY = 90)
      this.buildRealisticHouse(
        this.sceneryRoot,
        -105,
        0,
        zPos,
        90,
        i % 3,
        i
      );

      // East side of Maple Street (facing West toward street: rotY = -90)
      this.buildRealisticHouse(
        this.sceneryRoot,
        -45,
        0,
        zPos,
        -90,
        (i + 1) % 3,
        i + 2
      );
    }

    // 2. Oakridge Avenue Houses (East-West Cross Avenue: Z = 120, along X from -130 to -40)
    for (let i = 0; i < 4; i++) {
      const xPos = -135 + i * 30;
      // North side of Oakridge (facing South: rotY = 180)
      this.buildRealisticHouse(
        this.sceneryRoot,
        xPos,
        0,
        146,
        180,
        (i + 2) % 3,
        i + 4
      );

      // South side of Oakridge (facing North: rotY = 0)
      this.buildRealisticHouse(
        this.sceneryRoot,
        xPos,
        0,
        94,
        0,
        i % 3,
        i + 1
      );
    }

    // 3. Boulevard Suburbs (West side of Main Highway: X = -28, along Z from 20 to 220)
    for (let i = 0; i < 6; i++) {
      const zPos = 25 + i * 34;
      this.buildRealisticHouse(
        this.sceneryRoot,
        -28,
        0,
        zPos,
        90,
        i % 3,
        i + 3
      );
    }
  }

  // -------------------------------------------------------------
  // 5. COMMERCIAL HUB & HORIZON FUEL GAS STATION
  // -------------------------------------------------------------
  private buildCommercialHub(): void {
    // 1. Horizon Gas & Service Station (Located at X = 35, Z = 60, directly off Main Boulevard)
    this.buildGasStation(35, 0, 60, 0);

    // 2. Horizon Plaza Shopping Strip (Located at X = 45, Z = 160)
    this.buildShoppingPlaza(45, 0, 160, 0);
  }

  private buildGasStation(x: number, y: number, z: number, rotY: number): void {
    const station = this.makeEntity(`GasStation_${Math.round(x)}_${Math.round(z)}`);
    station.setLocalPosition(x, y, z);
    station.setLocalEulerAngles(0, rotY, 0);
    this.sceneryRoot.addChild(station);

    // Forecourt Asphalt Lot
    const lot = this.makeEntity("StationForecourt");
    lot.addComponent("render", { type: "box", receiveShadows: true });
    lot.setLocalScale(36, 0.2, 42);
    lot.setLocalPosition(0, 0.08, 0);
    lot.render!.material = this.drivewayMaterial;
    station.addChild(lot);

    // Overhead Illuminated Fuel Canopy
    const canopy = this.makeEntity("FuelCanopy");
    canopy.addComponent("render", { type: "box", castShadows: true });
    canopy.setLocalScale(22, 1.2, 16);
    canopy.setLocalPosition(0, 6.2, -6);
    canopy.render!.material = this.gasCanopyMaterial;
    station.addChild(canopy);

    // Canopy LED fascia edge (Cyan glowing horizon logo)
    const canopyNeon = this.makeEntity("CanopyNeonLogo");
    canopyNeon.addComponent("render", { type: "box", castShadows: false });
    canopyNeon.setLocalScale(22.2, 0.35, 16.2);
    canopyNeon.setLocalPosition(0, 6.2, -6);
    canopyNeon.render!.material = this.neonSignCyanMaterial;
    station.addChild(canopyNeon);

    // 4 Heavy Steel Canopy Pillars
    [-7, 7].forEach((px, i) => {
      [-4.5, 4.5].forEach((pz, j) => {
        const pillar = this.makeEntity(`CanopyPillar_${i}_${j}`);
        pillar.addComponent("render", { type: "cylinder", castShadows: true });
        pillar.setLocalScale(0.7, 6.2, 0.7);
        pillar.setLocalPosition(px, 3.1, -6 + pz);
        pillar.render!.material = this.metalSilverMaterial;
        station.addChild(pillar);
      });
    });

    // 4 Fuel Pump Islands
    [-6, 6].forEach((ix, i) => {
      [-4, 4].forEach((iz, j) => {
        // Concrete Island Pad
        const island = this.makeEntity(`PumpIsland_${i}_${j}`);
        island.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
        island.setLocalScale(2.4, 0.35, 4.2);
        island.setLocalPosition(ix, 0.25, -6 + iz);
        island.render!.material = this.stoneFoundationMaterial;
        station.addChild(island);

        // Fuel Dispenser
        const pump = this.makeEntity(`FuelPump_${i}_${j}`);
        pump.addComponent("render", { type: "box", castShadows: true });
        pump.setLocalScale(1.1, 2.1, 1.4);
        pump.setLocalPosition(ix, 1.35, -6 + iz);
        pump.render!.material = i === 0 ? this.gasPumpRedMaterial : this.gasPumpBlueMaterial;
        station.addChild(pump);

        // Pump digital display screen
        const screen = this.makeEntity(`PumpScreen_${i}_${j}`);
        screen.addComponent("render", { type: "box", castShadows: false });
        screen.setLocalScale(1.15, 0.55, 0.8);
        screen.setLocalPosition(ix, 1.6, -6 + iz);
        screen.render!.material = this.windowLitWarmMaterial;
        station.addChild(screen);
      });
    });

    // Convenience Store Building
    const store = this.makeEntity("ConvenienceStore");
    store.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    store.setLocalScale(18, 4.5, 12);
    store.setLocalPosition(0, 2.25, 12);
    store.render!.material = this.storeWallMaterial;
    station.addChild(store);

    // Store Glass Entrance & Windows
    const storeGlass = this.makeEntity("StoreGlassWindow");
    storeGlass.addComponent("render", { type: "box", castShadows: false });
    storeGlass.setLocalScale(14, 2.6, 0.12);
    storeGlass.setLocalPosition(0, 1.8, 5.9);
    storeGlass.render!.material = this.windowLitWarmMaterial;
    station.addChild(storeGlass);

    // Store Roof Neon Sign
    const storeSign = this.makeEntity("StoreNeonSign");
    storeSign.addComponent("render", { type: "box", castShadows: false });
    storeSign.setLocalScale(8.5, 1.2, 0.4);
    storeSign.setLocalPosition(0, 5.2, 6.1);
    storeSign.render!.material = this.neonSignYellowMaterial;
    station.addChild(storeSign);

    // Roadside Gas Price Sign Tower
    const priceTower = this.makeEntity("PriceSignTower");
    priceTower.addComponent("render", { type: "box", castShadows: true });
    priceTower.setLocalScale(1.4, 9.5, 3.2);
    priceTower.setLocalPosition(16, 4.75, -16);
    priceTower.render!.material = this.storeWallMaterial;
    station.addChild(priceTower);

    const priceNeon = this.makeEntity("PriceNeonNumbers");
    priceNeon.addComponent("render", { type: "box", castShadows: false });
    priceNeon.setLocalScale(1.45, 4.2, 2.8);
    priceNeon.setLocalPosition(16, 6.2, -16);
    priceNeon.render!.material = this.neonSignRedMaterial;
    station.addChild(priceNeon);
  }

  private buildShoppingPlaza(x: number, y: number, z: number, rotY: number): void {
    const plaza = this.makeEntity(`ShoppingPlaza_${Math.round(x)}_${Math.round(z)}`);
    plaza.setLocalPosition(x, y, z);
    plaza.setLocalEulerAngles(0, rotY, 0);
    this.sceneryRoot.addChild(plaza);

    // Parking Lot
    const lot = this.makeEntity("PlazaParkingLot");
    lot.addComponent("render", { type: "box", receiveShadows: true });
    lot.setLocalScale(32, 0.2, 65);
    lot.setLocalPosition(0, 0.08, 0);
    lot.render!.material = this.drivewayMaterial;
    plaza.addChild(lot);

    // Main Retail Strip Building
    const building = this.makeEntity("PlazaStripBuilding");
    building.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    building.setLocalScale(16, 5.2, 58);
    building.setLocalPosition(14, 2.6, 0);
    building.render!.material = this.storeWallMaterial;
    plaza.addChild(building);

    // 4 Boutique Storefronts with Awnings & Store Windows
    const storeNames = ["HORIZON CAFÉ", "APEX TUNING", "BAKERY", "DINER"];
    for (let s = 0; s < 4; s++) {
      const sZ = -20 + s * 13.5;

      // Store window
      const win = this.makeEntity(`StoreWin_${s}`);
      win.addComponent("render", { type: "box", castShadows: false });
      win.setLocalScale(0.12, 2.8, 9.5);
      win.setLocalPosition(5.9, 1.9, sZ);
      win.render!.material = this.windowLitWarmMaterial;
      plaza.addChild(win);

      // Striped Canvas Awning over storefront
      const awning = this.makeEntity(`StoreAwning_${s}`);
      awning.addComponent("render", { type: "box", castShadows: true });
      awning.setLocalScale(2.4, 0.35, 9.8);
      awning.setLocalPosition(4.8, 3.6, sZ);
      awning.setLocalEulerAngles(0, 0, 18);
      awning.render!.material = this.awningMaterials[s % this.awningMaterials.length];
      plaza.addChild(awning);

      // Storefront Signboard
      const sign = this.makeEntity(`StoreSign_${s}_${storeNames[s].replace(/\s+/g, "_")}`);
      sign.addComponent("render", { type: "box", castShadows: false });
      sign.setLocalScale(0.2, 0.9, 8.5);
      sign.setLocalPosition(5.8, 4.4, sZ);
      sign.render!.material = s % 2 === 0 ? this.neonSignYellowMaterial : this.neonSignCyanMaterial;
      plaza.addChild(sign);
    }
  }

  // -------------------------------------------------------------
  // 6. COASTAL PROMENADE & PALM TREES
  // -------------------------------------------------------------
  private buildCoastalPromenade(): void {
    // Concrete Sea Wall separating road from beach/ocean (X = 660, along Z from -300 to 400)
    const seawall = this.makeEntity("CoastalSeawall");
    seawall.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    seawall.setLocalScale(2.2, 1.4, 700);
    seawall.setLocalPosition(665, 0.7, 50);
    seawall.render!.material = this.curbMaterial;
    this.sceneryRoot.addChild(seawall);

    // Promenade Pedestrian Walkway
    const promenade = this.makeEntity("PromenadeWalkway");
    promenade.addComponent("render", { type: "box", receiveShadows: true });
    promenade.setLocalScale(6.5, 0.35, 700);
    promenade.setLocalPosition(660, 0.16, 50);
    promenade.render!.material = this.sidewalkMaterial;
    this.sceneryRoot.addChild(promenade);

    // Palm trees lining the coast
    for (let p = 0; p < 24; p++) {
      const pZ = -280 + p * 30;
      this.buildPalmTree(662, 0.3, pZ);
    }
  }

  private buildPalmTree(x: number, y: number, z: number): void {
    const palm = this.makeEntity(`Palm_${Math.round(x)}_${Math.round(z)}`);
    palm.setLocalPosition(x, y, z);
    this.sceneryRoot.addChild(palm);

    // Trunk with slight natural curve
    const trunk = this.makeEntity("PalmTrunk");
    trunk.addComponent("render", { type: "cylinder", castShadows: true });
    trunk.setLocalScale(0.48, 8.5, 0.48);
    trunk.setLocalPosition(0, 4.25, 0);
    trunk.setLocalEulerAngles(6, 25, 0);
    trunk.render!.material = this.palmTrunkMaterial;
    palm.addChild(trunk);

    // Palm Fronds Canopy
    for (let f = 0; f < 6; f++) {
      const frond = this.makeEntity(`Frond_${f}`);
      frond.addComponent("render", { type: "box", castShadows: true });
      frond.setLocalScale(0.7, 0.12, 3.8);
      frond.setLocalPosition(0, 8.2, 0);
      frond.setLocalEulerAngles(28, f * 60, 0);
      frond.render!.material = this.palmFrondMaterial;
      palm.addChild(frond);
    }
  }

  // -------------------------------------------------------------
  // 7. STREET FURNITURE: LAMPS, SIGNS, AND FOLIAGE
  // -------------------------------------------------------------
  private buildStreetscapeFurniture(spline: TrackSpline): void {
    const totalDist = spline.totalLength;
    const lampInterval = 45; // Every 45 meters
    const count = Math.floor(totalDist / lampInterval);

    for (let i = 0; i < count; i++) {
      const d = i * lampInterval;
      const pt = spline.getPointAtDistance(d);
      const nextPt = spline.getPointAtDistance((d + 5) % totalDist);

      const dx = nextPt.x - pt.x;
      const dz = nextPt.z - pt.z;
      const headingRad = Math.atan2(dx, dz);

      // Dual-arm streetlights on both sides of road
      [-1, 1].forEach((side) => {
        const offsetDist = side * 10.5;
        const lx = pt.x - Math.cos(headingRad) * offsetDist;
        const lz = pt.z + Math.sin(headingRad) * offsetDist;

        const lamp = this.makeEntity(`StreetLamp_${i}_${side}`);
        lamp.setLocalPosition(lx, pt.y, lz);
        lamp.setLocalEulerAngles(0, (headingRad * 180) / Math.PI + (side === 1 ? 180 : 0), 0);
        this.sceneryRoot.addChild(lamp);

        // Tall curved metal pole
        const pole = this.makeEntity("Pole");
        pole.addComponent("render", { type: "cylinder", castShadows: true });
        pole.setLocalScale(0.24, 7.5, 0.24);
        pole.setLocalPosition(0, 3.75, 0);
        pole.render!.material = this.streetlampPoleMaterial;
        lamp.addChild(pole);

        // Horizontal Mast Arm extending over street
        const arm = this.makeEntity("MastArm");
        arm.addComponent("render", { type: "box", castShadows: false });
        arm.setLocalScale(0.18, 0.18, 2.4);
        arm.setLocalPosition(0, 7.4, 1.1);
        arm.render!.material = this.streetlampPoleMaterial;
        lamp.addChild(arm);

        // Glowing Lantern Luminaire
        const luminaire = this.makeEntity("Luminaire");
        luminaire.addComponent("render", { type: "box", castShadows: false });
        luminaire.setLocalScale(0.45, 0.22, 0.85);
        luminaire.setLocalPosition(0, 7.3, 2.2);
        luminaire.render!.material = this.streetlampLightMaterial;
        lamp.addChild(luminaire);
      });
    }

    // Speed camera traps along the straightaways
    const trapDistances = [120, 520, 840];
    for (let t = 0; t < trapDistances.length; t++) {
      const td = trapDistances[t] % totalDist;
      const tPt = spline.getPointAtDistance(td);
      this.createSpeedTrap(tPt.x, tPt.y, tPt.z, t);
    }
  }

  private createSpeedTrap(x: number, y: number, z: number, id: number): void {
    const trap = this.makeEntity(`SpeedTrap_${id}`);
    trap.setLocalPosition(x, y, z);
    this.interactiveRoot.addChild(trap);

    // Gantry Frame across road
    const gantry = this.makeEntity("TrapGantry");
    gantry.addComponent("render", { type: "box", castShadows: true });
    gantry.setLocalScale(18.0, 0.65, 0.85);
    gantry.setLocalPosition(0, 6.5, 0);
    gantry.render!.material = this.metalSilverMaterial;
    trap.addChild(gantry);

    [-8.5, 8.5].forEach((gx, idx) => {
      const gPost = this.makeEntity(`GantryPost_${idx}`);
      gPost.addComponent("render", { type: "cylinder", castShadows: true });
      gPost.setLocalScale(0.55, 6.5, 0.55);
      gPost.setLocalPosition(gx, 3.25, 0);
      gPost.render!.material = this.metalSilverMaterial;
      trap.addChild(gPost);
    });

    // Speed Radar Camera with Flashing Strobe Lens
    const cam = this.makeEntity("RadarCamera");
    cam.addComponent("render", { type: "box", castShadows: false });
    cam.setLocalScale(1.4, 0.65, 0.95);
    cam.setLocalPosition(0, 5.8, 0);
    cam.render!.material = this.neonSignCyanMaterial;
    trap.addChild(cam);

    this.speedTraps.push({
      entity: trap,
      x,
      y,
      z,
      radius: 12.0,
      lastTriggerTime: 0,
    });
  }

  // -------------------------------------------------------------
  // 8. DYNAMIC INTERACTION LOOP
  // -------------------------------------------------------------
  public update(_dt: number, playerPos: Vec3, playerSpeedKmh: number, vehicle: VehicleManager): void {
    const pX = playerPos.x;
    const pY = playerPos.y;
    const pZ = playerPos.z;

    // Speed Camera Radar Traps
    const now = performance.now();
    for (const trap of this.speedTraps) {
      const dx = pX - trap.x;
      const dz = pZ - trap.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < trap.radius * trap.radius && now - trap.lastTriggerTime > 6000) {
        if (playerSpeedKmh > 160 && Math.abs(pY - trap.y) < 4.0) {
          trap.lastTriggerTime = now;
          vehicle.triggerSpeedTrap(playerSpeedKmh);
          audio.playSpeedTrap();
        }
      }
    }
  }

  public destroy(): void {
    this.clearWorld();
    if (this.root) {
      this.root.destroy();
    }
  }
}
