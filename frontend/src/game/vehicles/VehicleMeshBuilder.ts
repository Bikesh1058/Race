// High-Fidelity Procedural 3D Vehicle Mesh Builder for PlayCanvas
// Constructs authentic, sculpted supercars, hypercars, drift beasts, and muscle cars with
// aerodynamic contours, flared fenders, 5-spoke sport alloy rims, drilled rotors, Brembo calipers,
// active swan-neck GT wings, LED projector headlights, and reactive brake lights

import {
  Color,
  Entity,
  StandardMaterial,
  type Application,
} from "playcanvas";

import type { CarModelDefinition, VehicleCustomization } from "./VehicleRoster";

export interface BuiltVehicleParts {
  root: Entity;
  chassis: Entity;
  bodyMaterial: StandardMaterial;
  taillightMaterial: StandardMaterial;
  frontLeftWheel: Entity;
  frontRightWheel: Entity;
  rearLeftWheel: Entity;
  rearRightWheel: Entity;
  steerPivots: [Entity, Entity];
  exhaustFlames: [Entity, Entity];
  headlights: Entity[];
  taillights: Entity[];
  underglow: Entity | null;
}

export class VehicleMeshBuilder {
  public static parseHexColor(hex: string): Color {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.substring(0, 2), 16) / 255;
    const g = parseInt(clean.substring(2, 4), 16) / 255;
    const b = parseInt(clean.substring(4, 6), 16) / 255;
    return new Color(isNaN(r) ? 1 : r, isNaN(g) ? 1 : g, isNaN(b) ? 1 : b);
  }

  public static createMaterial(
    color: Color | [number, number, number],
    metalness = 0,
    gloss = 0.5,
    emissive?: Color | [number, number, number]
  ): StandardMaterial {
    const m = new StandardMaterial();
    if (color instanceof Color) {
      m.diffuse = color;
    } else {
      m.diffuse = new Color(color[0], color[1], color[2]);
    }
    m.useMetalness = true;
    m.metalness = metalness;
    m.gloss = gloss;

    if (emissive) {
      if (emissive instanceof Color) {
        m.emissive = emissive;
      } else {
        m.emissive = new Color(emissive[0], emissive[1], emissive[2]);
      }
    }

    m.update();
    return m;
  }

  public static updatePaintMaterial(
    material: StandardMaterial,
    colorHex: string,
    finish: VehicleCustomization["finish"]
  ): void {
    material.diffuse = this.parseHexColor(colorHex);
    switch (finish) {
      case "gloss":
        material.metalness = 0.40;
        material.gloss = 0.92;
        break;
      case "matte":
        material.metalness = 0.12;
        material.gloss = 0.20;
        break;
      case "metallic":
        material.metalness = 0.88;
        material.gloss = 0.95;
        break;
      case "chrome":
        material.metalness = 0.98;
        material.gloss = 0.99;
        break;
      case "iridescent":
        material.metalness = 0.85;
        material.gloss = 0.96;
        material.diffuse = new Color(0.14, 0.04, 0.28);
        break;
    }
    material.update();
  }

  public static buildVehicle(
    app: Application,
    car: CarModelDefinition,
    custom: VehicleCustomization
  ): BuiltVehicleParts {
    const make = (n: string) => new Entity(n, app);
    const root = make(`Vehicle_${car.id}`);
    const chassis = make("Chassis");
    root.addChild(chassis);

    const dims = car.chassis;
    const style = dims.style || "super";
    const L = dims.length;
    const W = dims.width;
    const H = dims.height;

    // --- Premium Automotive PBR Materials ---
    const bodyColor = this.parseHexColor(custom.color);
    const bodyMaterial = this.createMaterial(bodyColor, 0.82, 0.92);
    this.updatePaintMaterial(bodyMaterial, custom.color, custom.finish);

    const carbonMaterial = this.createMaterial([0.04, 0.04, 0.05], 0.35, 0.70);
    const glassMaterial = this.createMaterial([0.04, 0.07, 0.11], 0.15, 0.98);
    const chromeMaterial = this.createMaterial([0.92, 0.92, 0.95], 0.98, 0.95);
    const darkMeshMaterial = this.createMaterial([0.02, 0.02, 0.03], 0.1, 0.4);
    const tireMaterial = this.createMaterial([0.07, 0.07, 0.08], 0.05, 0.22);
    const rimMaterial = this.createMaterial(this.parseHexColor(custom.rimColor || "#d4d4d8"), 0.92, 0.88);
    const rotorMaterial = this.createMaterial([0.72, 0.72, 0.75], 0.95, 0.85);
    const caliperMaterial = this.createMaterial(this.parseHexColor(custom.caliperColor || "#ff0033"), 0.65, 0.85);

    // Modern Crisp LED Projector Headlights
    const headlightMaterial = this.createMaterial(
      [0.92, 0.98, 1.0],
      0.1,
      0.95,
      [2.2, 2.4, 2.8]
    );

    // Glowing Horizon LED Taillight Bar
    const taillightMaterial = this.createMaterial(
      [1.0, 0.05, 0.1],
      0.1,
      0.9,
      [1.2, 0.06, 0.12]
    );

    // High-Intensity Cyan Nitro Plasma Flame
    const nitroFlameMaterial = this.createMaterial(
      [0.0, 0.8, 1.0],
      0,
      1.0,
      [0.0, 2.5, 4.0]
    );

    // -------------------------------------------------------------
    // 1. AERODYNAMIC CHASSIS FLOOR & CARBON SIDE SKIRTS
    // -------------------------------------------------------------
    const underbody = make("UnderbodyPan");
    underbody.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    underbody.setLocalScale(W * 0.96, 0.07, L * 0.96);
    underbody.setLocalPosition(0, 0.13, 0);
    this.applyMaterial(underbody, carbonMaterial);
    chassis.addChild(underbody);

    // Sculpted Carbon Side Skirts with airflow channels
    [-1, 1].forEach((side) => {
      const skirt = make(`SideSkirt_${side}`);
      skirt.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
      skirt.setLocalScale(0.12, 0.10, L * 0.56);
      skirt.setLocalPosition(side * (W * 0.49), 0.14, 0);
      this.applyMaterial(skirt, carbonMaterial);
      chassis.addChild(skirt);
    });

    // -------------------------------------------------------------
    // 2. MAIN SCULPTED BODY CORE & FLARED FENDERS
    // -------------------------------------------------------------
    const mainBody = make("MainBodyCore");
    mainBody.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    mainBody.setLocalScale(W * 0.86, H * 0.58, L * 0.92);
    mainBody.setLocalPosition(0, H * 0.38, 0);
    this.applyMaterial(mainBody, bodyMaterial);
    chassis.addChild(mainBody);

    // Flared Aerodynamic Front Fenders (smooth curved look)
    [-1, 1].forEach((side) => {
      const frontFender = make(`FrontFender_${side}`);
      frontFender.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
      frontFender.setLocalScale(W * 0.18, H * 0.56, L * 0.28);
      frontFender.setLocalPosition(side * (W * 0.43), H * 0.38, L * 0.30);
      this.applyMaterial(frontFender, bodyMaterial);
      chassis.addChild(frontFender);

      // Fender top air extractors (Porsche GT3 RS style)
      if (style === "super" || style === "hyper") {
        const fenderLouver = make(`FenderLouver_${side}`);
        fenderLouver.addComponent("render", { type: "box", castShadows: false });
        fenderLouver.setLocalScale(W * 0.10, 0.03, L * 0.12);
        fenderLouver.setLocalPosition(side * (W * 0.43), H * 0.67, L * 0.30);
        this.applyMaterial(fenderLouver, carbonMaterial);
        chassis.addChild(fenderLouver);
      }
    });

    // Muscular Rear Haunches (Widebody Quarter Panels)
    [-1, 1].forEach((side) => {
      const rearFender = make(`RearFender_${side}`);
      rearFender.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
      rearFender.setLocalScale(W * 0.20, H * 0.64, L * 0.34);
      rearFender.setLocalPosition(side * (W * 0.44), H * 0.41, -L * 0.28);
      this.applyMaterial(rearFender, bodyMaterial);
      chassis.addChild(rearFender);
    });

    // -------------------------------------------------------------
    // 3. FRONT NOSE, SLANTED HOOD, GRILLE & SPLITTER
    // -------------------------------------------------------------
    // Carbon fiber front downforce splitter with corner winglets
    const splitter = make("FrontSplitter");
    splitter.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    splitter.setLocalScale(W * 1.05, 0.06, L * 0.26);
    splitter.setLocalPosition(0, 0.11, L * 0.47);
    this.applyMaterial(splitter, carbonMaterial);
    chassis.addChild(splitter);

    // Splitter corner winglets (canards)
    [-1, 1].forEach((side) => {
      const winglet = make(`Canard_${side}`);
      winglet.addComponent("render", { type: "box", castShadows: true });
      winglet.setLocalScale(0.04, 0.16, 0.18);
      winglet.setLocalPosition(side * (W * 0.53), 0.19, L * 0.48);
      this.applyMaterial(winglet, carbonMaterial);
      chassis.addChild(winglet);
    });

    // Slanted Aerodynamic Hood (contoured sloping forward)
    const hood = make("SculptedHood");
    hood.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    hood.setLocalScale(W * 0.76, H * 0.22, L * 0.34);
    hood.setLocalPosition(0, H * 0.60, L * 0.27);
    hood.setLocalEulerAngles(7, 0, 0); // Sloped nose
    this.applyMaterial(hood, bodyMaterial);
    chassis.addChild(hood);

    // Twin Hood Nostrils / Heat Vents (Ferrari / GT3 style)
    if (style !== "muscle") {
      [-W * 0.18, W * 0.18].forEach((vx, idx) => {
        const vent = make(`HoodVent_${idx}`);
        vent.addComponent("render", { type: "box", castShadows: false });
        vent.setLocalScale(W * 0.14, 0.04, L * 0.13);
        vent.setLocalPosition(vx, H * 0.67, L * 0.27);
        vent.setLocalEulerAngles(7, 0, 0);
        this.applyMaterial(vent, darkMeshMaterial);
        chassis.addChild(vent);
      });
    } else {
      // Aggressive Muscle Hood Bulge / Supercharger Scoop
      const scoop = make("SuperchargerScoop");
      scoop.addComponent("render", { type: "box", castShadows: true });
      scoop.setLocalScale(W * 0.35, 0.16, L * 0.24);
      scoop.setLocalPosition(0, H * 0.72, L * 0.25);
      this.applyMaterial(scoop, carbonMaterial);
      chassis.addChild(scoop);
    }

    // Lower Front Radiator Grille Duct
    const frontGrille = make("FrontGrille");
    frontGrille.addComponent("render", { type: "box", castShadows: false });
    frontGrille.setLocalScale(W * 0.62, H * 0.28, 0.14);
    frontGrille.setLocalPosition(0, H * 0.26, L * 0.49);
    this.applyMaterial(frontGrille, darkMeshMaterial);
    chassis.addChild(frontGrille);

    // -------------------------------------------------------------
    // 4. COCKPIT, RAKED GLASS GREENHOUSE & ROOF
    // -------------------------------------------------------------
    // Windshield (Raked aerodynamic glass angled at 42°)
    const windshield = make("WindshieldGlass");
    windshield.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    windshield.setLocalScale(W * dims.roofScaleX * 0.94, 0.05, L * 0.26);
    windshield.setLocalPosition(0, H * 0.88, L * 0.08);
    windshield.setLocalEulerAngles(-40, 0, 0);
    this.applyMaterial(windshield, glassMaterial);
    chassis.addChild(windshield);

    // Contoured Roof with double-bubble channel
    const roof = make("RoofPanel");
    roof.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    roof.setLocalScale(W * dims.roofScaleX * 0.86, 0.06, L * dims.roofScaleZ * 0.82);
    roof.setLocalPosition(0, H * 1.18, -L * 0.04);
    this.applyMaterial(roof, (style === "hyper" || style === "super") ? carbonMaterial : bodyMaterial);
    chassis.addChild(roof);

    // Tumblehome Side Windows
    [-1, 1].forEach((side) => {
      const sideWindow = make(`SideWindow_${side}`);
      sideWindow.addComponent("render", { type: "box", castShadows: false, receiveShadows: true });
      sideWindow.setLocalScale(0.04, H * 0.42, L * dims.roofScaleZ * 0.74);
      sideWindow.setLocalPosition(side * (W * dims.roofScaleX * 0.46), H * 0.96, -L * 0.04);
      sideWindow.setLocalEulerAngles(0, 0, side * 15);
      this.applyMaterial(sideWindow, glassMaterial);
      chassis.addChild(sideWindow);
    });

    // Sloping Rear Fastback Engine Hatch Glass
    const rearGlass = make("RearDeckGlass");
    rearGlass.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    rearGlass.setLocalScale(W * dims.roofScaleX * 0.84, 0.05, L * 0.24);
    rearGlass.setLocalPosition(0, H * 0.88, -L * 0.18);
    rearGlass.setLocalEulerAngles(34, 0, 0);
    this.applyMaterial(rearGlass, glassMaterial);
    chassis.addChild(rearGlass);

    // Side Mirrors on Aerodynamic Carbon Stalks
    [-1, 1].forEach((side) => {
      const mirror = make(`SideMirror_${side}`);
      mirror.addComponent("render", { type: "box", castShadows: true });
      mirror.setLocalScale(0.18, 0.09, 0.14);
      mirror.setLocalPosition(side * (W * 0.52), H * 0.82, L * 0.08);
      this.applyMaterial(mirror, carbonMaterial);
      chassis.addChild(mirror);
    });

    // -------------------------------------------------------------
    // 5. MID-ENGINE SIDE AIR INTAKES & REAR DIFFUSER
    // -------------------------------------------------------------
    // Recessed Hypercar / Supercar side air intakes
    [-1, 1].forEach((side) => {
      const scoop = make(`SideAirScoop_${side}`);
      scoop.addComponent("render", { type: "box", castShadows: false });
      scoop.setLocalScale(0.12, H * 0.40, L * 0.24);
      scoop.setLocalPosition(side * (W * 0.46), H * 0.42, -L * 0.08);
      this.applyMaterial(scoop, darkMeshMaterial);
      chassis.addChild(scoop);
    });

    // Rear Carbon Diffuser with 4 Vertical Downforce Strakes
    const diffuser = make("RearDiffuser");
    diffuser.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
    diffuser.setLocalScale(W * 0.98, 0.16, L * 0.22);
    diffuser.setLocalPosition(0, 0.18, -L * 0.45);
    this.applyMaterial(diffuser, carbonMaterial);
    chassis.addChild(diffuser);

    [-0.32, -0.11, 0.11, 0.32].forEach((pos, idx) => {
      const fin = make(`DiffuserFin_${idx}`);
      fin.addComponent("render", { type: "box", castShadows: false });
      fin.setLocalScale(0.03, 0.22, L * 0.18);
      fin.setLocalPosition(W * pos, 0.15, -L * 0.45);
      this.applyMaterial(fin, carbonMaterial);
      chassis.addChild(fin);
    });

    // -------------------------------------------------------------
    // 6. QUAD EXHAUST TIPS & DUAL NITRO FLAME PLUMES
    // -------------------------------------------------------------
    const exhausts = [
      { x: -W * 0.24, y: 0.26, z: -L * 0.51 },
      { x: -W * 0.33, y: 0.26, z: -L * 0.51 },
      { x: W * 0.24, y: 0.26, z: -L * 0.51 },
      { x: W * 0.33, y: 0.26, z: -L * 0.51 },
    ];
    exhausts.forEach((ep, idx) => {
      const tip = make(`ExhaustTip_${idx}`);
      tip.addComponent("render", { type: "cylinder", castShadows: false, receiveShadows: true });
      tip.setLocalScale(0.10, 0.24, 0.10);
      tip.setLocalEulerAngles(90, 0, 0);
      tip.setLocalPosition(ep.x, ep.y, ep.z);
      this.applyMaterial(tip, chromeMaterial);
      chassis.addChild(tip);
    });

    // Dual Nitro Plasma Flames (fires when Shift is pressed)
    const flameL = make("FlameL");
    flameL.addComponent("render", { type: "cone", castShadows: false });
    flameL.setLocalScale(0.16, 0.65, 0.16);
    flameL.setLocalEulerAngles(-90, 0, 0);
    flameL.setLocalPosition(-W * 0.28, 0.26, -L * 0.51 - 0.38);
    this.applyMaterial(flameL, nitroFlameMaterial);
    flameL.enabled = false;
    chassis.addChild(flameL);

    const flameR = make("FlameR");
    flameR.addComponent("render", { type: "cone", castShadows: false });
    flameR.setLocalScale(0.16, 0.65, 0.16);
    flameR.setLocalEulerAngles(-90, 0, 0);
    flameR.setLocalPosition(W * 0.28, 0.26, -L * 0.51 - 0.38);
    this.applyMaterial(flameR, nitroFlameMaterial);
    flameR.enabled = false;
    chassis.addChild(flameR);

    // -------------------------------------------------------------
    // 7. HIGH-DOWNFORCE SWAN-NECK GT WING OR DUCKTAIL
    // -------------------------------------------------------------
    if (dims.hasSpoiler || custom.spoilerType === "gt-wing") {
      const wingBlade = make("GTWingBlade");
      wingBlade.addComponent("render", { type: "box", castShadows: true, receiveShadows: true });
      wingBlade.setLocalScale(W * 0.98, 0.05, 0.42);
      wingBlade.setLocalPosition(0, H * 1.16, -L * 0.44);
      wingBlade.setLocalEulerAngles(8, 0, 0);
      this.applyMaterial(wingBlade, carbonMaterial);
      chassis.addChild(wingBlade);

      // Vertical Endplates
      [-1, 1].forEach((side) => {
        const endplate = make(`WingEndplate_${side}`);
        endplate.addComponent("render", { type: "box", castShadows: true });
        endplate.setLocalScale(0.04, 0.24, 0.46);
        endplate.setLocalPosition(side * (W * 0.49), H * 1.16, -L * 0.44);
        this.applyMaterial(endplate, carbonMaterial);
        chassis.addChild(endplate);
      });

      // Swan-Neck Upright Pylons
      [-W * 0.32, W * 0.32].forEach((sx, i) => {
        const strut = make(`WingStrut_${i}`);
        strut.addComponent("render", { type: "box", castShadows: true });
        strut.setLocalScale(0.04, H * 0.48, 0.14);
        strut.setLocalPosition(sx, H * 0.95, -L * 0.42);
        this.applyMaterial(strut, carbonMaterial);
        chassis.addChild(strut);
      });
    }

    // -------------------------------------------------------------
    // 8. DYNAMIC LIGHTING: LED PROJECTORS & HORIZON TAILLIGHT BAR
    // -------------------------------------------------------------
    const headlights: Entity[] = [];
    [-W * 0.36, W * 0.36].forEach((hx, i) => {
      const hl = make(`Headlight_${i}`);
      hl.addComponent("render", { type: "box", castShadows: false });
      hl.setLocalScale(0.32, 0.08, 0.14);
      hl.setLocalPosition(hx, H * 0.58, L * 0.47);
      hl.setLocalEulerAngles(i === 0 ? -4 : 4, i === 0 ? 8 : -8, 0);
      this.applyMaterial(hl, headlightMaterial);
      chassis.addChild(hl);
      headlights.push(hl);

      // Sharp DRL Eyebrow
      const drl = make(`HeadlightDRL_${i}`);
      drl.addComponent("render", { type: "box", castShadows: false });
      drl.setLocalScale(0.34, 0.03, 0.15);
      drl.setLocalPosition(hx, H * 0.63, L * 0.47);
      this.applyMaterial(drl, headlightMaterial);
      chassis.addChild(drl);
    });

    // Reactive Full-Width LED Taillight Bar
    const taillightBar = make("TaillightBar");
    taillightBar.addComponent("render", { type: "box", castShadows: false });
    taillightBar.setLocalScale(W * 0.88, 0.07, 0.10);
    taillightBar.setLocalPosition(0, H * 0.62, -L * 0.49);
    this.applyMaterial(taillightBar, taillightMaterial);
    chassis.addChild(taillightBar);

    // -------------------------------------------------------------
    // 9. HIGH-DETAIL WHEELS, DRILLED ROTORS & RACING CALIPERS
    // -------------------------------------------------------------
    const wheelOffsetZ = L * 0.33;
    const wheelOffsetX = W * 0.52;
    const wheelOffsetY = dims.wheelRadius;

    // Front Left (steering pivot)
    const flPivot = make("FrontLeftPivot");
    flPivot.setLocalPosition(-wheelOffsetX, wheelOffsetY, wheelOffsetZ);
    root.addChild(flPivot);
    const flWheel = this.buildWheel("FL", dims.wheelRadius, tireMaterial, rimMaterial, rotorMaterial, caliperMaterial, app);
    flPivot.addChild(flWheel);

    // Front Right (steering pivot)
    const frPivot = make("FrontRightPivot");
    frPivot.setLocalPosition(wheelOffsetX, wheelOffsetY, wheelOffsetZ);
    root.addChild(frPivot);
    const frWheel = this.buildWheel("FR", dims.wheelRadius, tireMaterial, rimMaterial, rotorMaterial, caliperMaterial, app);
    frPivot.addChild(frWheel);

    // Rear Left
    const rlWheel = this.buildWheel("RL", dims.wheelRadius, tireMaterial, rimMaterial, rotorMaterial, caliperMaterial, app);
    rlWheel.setLocalPosition(-wheelOffsetX, wheelOffsetY, -wheelOffsetZ);
    root.addChild(rlWheel);

    // Rear Right
    const rrWheel = this.buildWheel("RR", dims.wheelRadius, tireMaterial, rimMaterial, rotorMaterial, caliperMaterial, app);
    rrWheel.setLocalPosition(wheelOffsetX, wheelOffsetY, -wheelOffsetZ);
    root.addChild(rrWheel);

    // -------------------------------------------------------------
    // 10. NEON UNDERGLOW ILLUMINATION
    // -------------------------------------------------------------
    let underglowEntity: Entity | null = null;
    if (custom.neonUnderglow) {
      underglowEntity = make("NeonUnderglow");
      underglowEntity.addComponent("render", { type: "plane", castShadows: false });
      underglowEntity.setLocalScale(W * 1.15, 1, L * 1.15);
      underglowEntity.setLocalPosition(0, 0.04, 0);

      const neonMat = this.createMaterial(
        [0, 0, 0],
        0,
        1,
        this.parseHexColor(custom.neonColor || "#00e5ff")
      );
      this.applyMaterial(underglowEntity, neonMat);
      root.addChild(underglowEntity);
    }

    return {
      root,
      chassis,
      bodyMaterial,
      taillightMaterial,
      frontLeftWheel: flWheel,
      frontRightWheel: frWheel,
      rearLeftWheel: rlWheel,
      rearRightWheel: rrWheel,
      steerPivots: [flPivot, frPivot],
      exhaustFlames: [flameL, flameR],
      headlights,
      taillights: [taillightBar],
      underglow: underglowEntity,
    };
  }

  private static buildWheel(
    name: string,
    radius: number,
    tireMat: StandardMaterial,
    rimMat: StandardMaterial,
    rotorMat: StandardMaterial,
    caliperMat: StandardMaterial,
    app: Application
  ): Entity {
    const make = (n: string) => new Entity(n, app);
    const wheelRoot = make(`Wheel_${name}`);
    const tireWidth = 0.32;

    // 1. Rubber Tire Outer Ring
    const tire = make("Tire");
    tire.addComponent("render", { type: "cylinder", castShadows: true, receiveShadows: true });
    tire.setLocalScale(radius * 2, tireWidth, radius * 2);
    tire.setLocalEulerAngles(0, 0, 90);
    this.applyMaterial(tire, tireMat);
    wheelRoot.addChild(tire);

    // 2. Alloy Rim Barrel & Lip
    const rimLip = make("RimLip");
    rimLip.addComponent("render", { type: "cylinder", castShadows: false, receiveShadows: true });
    rimLip.setLocalScale(radius * 1.58, tireWidth * 1.02, radius * 1.58);
    rimLip.setLocalEulerAngles(0, 0, 90);
    this.applyMaterial(rimLip, rimMat);
    wheelRoot.addChild(rimLip);

    // 3. 5-Spoke Sport Alloy Star
    for (let s = 0; s < 5; s++) {
      const spokeAngle = (s / 5) * 360;
      const spoke = make(`Spoke_${s}`);
      spoke.addComponent("render", { type: "box", castShadows: false });
      spoke.setLocalScale(radius * 0.12, radius * 0.72, 0.05);
      const spokeRad = (spokeAngle * Math.PI) / 180;
      spoke.setLocalPosition(
        0,
        Math.cos(spokeRad) * (radius * 0.38),
        Math.sin(spokeRad) * (radius * 0.38)
      );
      spoke.setLocalEulerAngles(0, 0, spokeAngle);
      this.applyMaterial(spoke, rimMat);
      wheelRoot.addChild(spoke);
    }

    // 4. Center Lug Nut Hub
    const centerHub = make("CenterHub");
    centerHub.addComponent("render", { type: "cylinder", castShadows: false });
    centerHub.setLocalScale(radius * 0.45, tireWidth * 1.05, radius * 0.45);
    centerHub.setLocalEulerAngles(0, 0, 90);
    this.applyMaterial(centerHub, rimMat);
    wheelRoot.addChild(centerHub);

    // 5. Cross-Drilled Steel Brake Rotor Disc
    const rotor = make("BrakeRotor");
    rotor.addComponent("render", { type: "cylinder", castShadows: false });
    rotor.setLocalScale(radius * 1.30, 0.04, radius * 1.30);
    rotor.setLocalEulerAngles(0, 0, 90);
    rotor.setLocalPosition(0, 0, 0);
    this.applyMaterial(rotor, rotorMat);
    wheelRoot.addChild(rotor);

    // 6. Brembo-Style Racing Brake Caliper
    const caliper = make("BrakeCaliper");
    caliper.addComponent("render", { type: "box", castShadows: false });
    caliper.setLocalScale(0.12, radius * 0.48, radius * 0.36);
    caliper.setLocalPosition(0, radius * 0.48, 0);
    this.applyMaterial(caliper, caliperMat);
    wheelRoot.addChild(caliper);

    return wheelRoot;
  }

  private static applyMaterial(entity: Entity, mat: StandardMaterial): void {
    const instances = entity.render?.meshInstances ?? [];
    for (const inst of instances) {
      inst.material = mat;
    }
  }
}
