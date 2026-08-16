import {
  Application,
  Color,
  Entity,
  StandardMaterial,
  Vec3,
} from "playcanvas";

export class WorldManager {
  private readonly root = new Entity("World");
  private readonly vehicleAnchor = new Entity("VehicleAnchor");
  private readonly roadRoot = new Entity("Road");
  private readonly environmentRoot = new Entity("Environment");

  private initialized = false;

  private objectCount = 0;
  private chunkCount = 1;

  private readonly roadHalfWidth = 6.5;

  private roadMaterial!: StandardMaterial;
  private shoulderMaterial!: StandardMaterial;
  private grassMaterial!: StandardMaterial;
  private mountainMaterial!: StandardMaterial;
  private whiteMaterial!: StandardMaterial;
  private guardMaterial!: StandardMaterial;
  private treeTrunkMaterial!: StandardMaterial;
  private treeLeafMaterial!: StandardMaterial;

  initialize(app: Application): void {
    if (this.initialized) {
      return;
    }

    app.root.addChild(this.root);

    this.root.addChild(this.roadRoot);
    this.root.addChild(this.environmentRoot);
    this.root.addChild(this.vehicleAnchor);

    this.createMaterials();

    this.createTerrain();
    this.createRoad();
    this.createMountains();
    this.createVegetation();
    this.createRoadsideDetails();

    this.vehicleAnchor.setPosition(
      this.getRoadCenterX(0),
      this.getRoadHeight(0) + 0.62,
      0,
    );

    this.initialized = true;
  }

  // ------------------------------------------------------------
  // MATERIALS
  // ------------------------------------------------------------

  private createMaterials(): void {
    this.roadMaterial = this.material(
      [0.028, 0.032, 0.036],
      0.05,
      0.62,
    );

    this.shoulderMaterial = this.material(
      [0.16, 0.15, 0.13],
      0,
      0.45,
    );

    this.grassMaterial = this.material(
      [0.075, 0.18, 0.075],
      0,
      0.28,
    );

    this.mountainMaterial = this.material(
      [0.11, 0.16, 0.13],
      0,
      0.42,
    );

    this.whiteMaterial = this.material(
      [0.82, 0.84, 0.78],
      0,
      0.7,
    );

    this.guardMaterial = this.material(
      [0.28, 0.30, 0.31],
      0.8,
      0.72,
    );

    this.treeTrunkMaterial = this.material(
      [0.16, 0.08, 0.035],
      0,
      0.35,
    );

    this.treeLeafMaterial = this.material(
      [0.035, 0.19, 0.065],
      0,
      0.3,
    );
  }

  private material(
    color: [number, number, number],
    metalness: number,
    gloss: number,
  ): StandardMaterial {
    const material = new StandardMaterial();

    material.diffuse = new Color(
      color[0],
      color[1],
      color[2],
    );

    material.useMetalness = true;
    material.metalness = metalness;
    material.gloss = gloss;

    material.update();

    return material;
  }

  // ------------------------------------------------------------
  // TERRAIN
  // ------------------------------------------------------------

  private createTerrain(): void {
    this.addPrimitive(
      "Terrain",
      "box",
      [1800, 0.5, 1800],
      [0, -0.25, 0],
      this.grassMaterial,
      this.root,
      false,
    );
  }

  // ------------------------------------------------------------
  // ROAD
  // ------------------------------------------------------------

  private createRoad(): void {
    const segmentLength = 12;
    const count = 150;

    for (let i = -count; i <= count; i += 1) {
      const z = i * segmentLength;
      const z2 = z + segmentLength;

      const x = this.getRoadCenterX(z);
      const x2 = this.getRoadCenterX(z2);

      const dx = x2 - x;

      const angle = Math.atan2(
        dx,
        segmentLength,
      );

      const length =
        Math.hypot(dx, segmentLength) + 0.6;

      const road = this.addPrimitive(
        `Road_${i}`,
        "box",
        [
          this.roadHalfWidth * 2,
          0.12,
          length,
        ],
        [
          x,
          this.getRoadHeight(z),
          z,
        ],
        this.roadMaterial,
        this.roadRoot,
        false,
      );

      road.setLocalEulerAngles(
        0,
        (angle * 180) / Math.PI,
        0,
      );

      // --------------------------------------------------------
      // LEFT SHOULDER
      // --------------------------------------------------------

      const left = this.addPrimitive(
        `ShoulderL_${i}`,
        "box",
        [1.0, 0.10, length],
        [
          x -
            Math.cos(angle) *
              (this.roadHalfWidth + 0.55),
          this.getRoadHeight(z) + 0.015,
          z,
        ],
        this.shoulderMaterial,
        this.roadRoot,
        false,
      );

      left.setLocalEulerAngles(
        0,
        (angle * 180) / Math.PI,
        0,
      );

      // --------------------------------------------------------
      // RIGHT SHOULDER
      // --------------------------------------------------------

      const right = this.addPrimitive(
        `ShoulderR_${i}`,
        "box",
        [1.0, 0.10, length],
        [
          x +
            Math.cos(angle) *
              (this.roadHalfWidth + 0.55),
          this.getRoadHeight(z) + 0.015,
          z,
        ],
        this.shoulderMaterial,
        this.roadRoot,
        false,
      );

      right.setLocalEulerAngles(
        0,
        (angle * 180) / Math.PI,
        0,
      );

      // --------------------------------------------------------
      // CENTER ROAD MARKING
      // --------------------------------------------------------

      if (i % 2 === 0) {
        const stripe = this.addPrimitive(
          `Lane_${i}`,
          "box",
          [0.12, 0.035, 4.0],
          [
            x,
            this.getRoadHeight(z) + 0.09,
            z,
          ],
          this.whiteMaterial,
          this.roadRoot,
          false,
        );

        stripe.setLocalEulerAngles(
          0,
          (angle * 180) / Math.PI,
          0,
        );
      }
    }
  }

  // ------------------------------------------------------------
  // MOUNTAINS
  // ------------------------------------------------------------

  private createMountains(): void {
    for (let i = 0; i < 28; i += 1) {
      const z = -520 + i * 40;

      const side =
        i % 2 === 0 ? -1 : 1;

      const x =
        side *
        (150 + (i % 5) * 22);

      const height =
        35 + (i % 6) * 12;

      const mountain = this.addPrimitive(
        `Mountain_${i}`,
        "cone",
        [
          35 + (i % 4) * 12,
          height,
          35 + (i % 4) * 12,
        ],
        [
          x,
          height * 0.5 - 0.2,
          z,
        ],
        this.mountainMaterial,
        this.environmentRoot,
        false,
      );

      mountain.setLocalEulerAngles(
        0,
        (i * 27) % 360,
        0,
      );
    }
  }

  // ------------------------------------------------------------
  // VEGETATION
  // ------------------------------------------------------------

  private createVegetation(): void {
    for (let i = -90; i <= 90; i += 1) {
      const z = i * 12 + 5;

      const center =
        this.getRoadCenterX(z);

      const side =
        i % 2 === 0 ? -1 : 1;

      const x =
        center +
        side *
          (14 + (Math.abs(i) % 4) * 3);

      this.createTree(
        i,
        x,
        z,
      );

      if (i % 3 === 0) {
        const x2 =
          center -
          side *
            (22 + (Math.abs(i) % 5) * 3);

        this.createTree(
          i + 300,
          x2,
          z + 5,
        );
      }
    }
  }

  private createTree(
    index: number,
    x: number,
    z: number,
  ): void {
    const tree = new Entity(
      `Tree_${index}`,
    );

    tree.setPosition(
      x,
      this.getRoadHeight(z),
      z,
    );

    this.environmentRoot.addChild(tree);

    this.addPrimitive(
      "Trunk",
      "cylinder",
      [0.35, 3.0, 0.35],
      [0, 1.5, 0],
      this.treeTrunkMaterial,
      tree,
      true,
    );

    this.addPrimitive(
      "Crown",
      "sphere",
      [2.0, 2.8, 2.0],
      [0, 3.5, 0],
      this.treeLeafMaterial,
      tree,
      true,
    );

    this.objectCount += 1;
  }

  // ------------------------------------------------------------
  // ROADSIDE DETAILS
  // ------------------------------------------------------------

  private createRoadsideDetails(): void {
    for (let i = -60; i <= 60; i += 1) {
      const z = i * 24;

      const center =
        this.getRoadCenterX(z);

      const angle =
        this.getRoadAngle(z);

      const side =
        i % 2 === 0 ? -1 : 1;

      const x =
        center +
        side *
          (this.roadHalfWidth + 2.0);

      const post = this.addPrimitive(
        `GuardPost_${i}`,
        "box",
        [0.18, 1.0, 0.18],
        [
          x,
          this.getRoadHeight(z) + 0.5,
          z,
        ],
        this.guardMaterial,
        this.environmentRoot,
        true,
      );

      post.setLocalEulerAngles(
        0,
        (angle * 180) / Math.PI,
        0,
      );

      if (i % 3 === 0) {
        const rail = this.addPrimitive(
          `GuardRail_${i}`,
          "box",
          [0.12, 0.12, 11],
          [
            x,
            this.getRoadHeight(z) + 0.9,
            z,
          ],
          this.guardMaterial,
          this.environmentRoot,
          true,
        );

        rail.setLocalEulerAngles(
          0,
          (angle * 180) / Math.PI,
          0,
        );
      }
    }
  }

  // ------------------------------------------------------------
  // PRIMITIVE CREATION
  // ------------------------------------------------------------

  private addPrimitive(
    name: string,
    type:
      | "box"
      | "sphere"
      | "cylinder"
      | "cone",
    scale: [number, number, number],
    position: [number, number, number],
    material: StandardMaterial,
    parent: Entity,
    castShadows: boolean,
  ): Entity {
    const entity = new Entity(name);

    entity.addComponent("render", {
      type,
      castShadows,
      receiveShadows: true,
    });

    entity.setLocalScale(
      scale[0],
      scale[1],
      scale[2],
    );

    entity.setLocalPosition(
      position[0],
      position[1],
      position[2],
    );

    for (
      const instance of
        entity.render?.meshInstances ?? []
    ) {
      instance.material = material;
    }

    parent.addChild(entity);

    this.objectCount += 1;

    return entity;
  }

  // ============================================================
  // ROAD QUERY API
  //
  // These methods are intentionally public because the vehicle
  // system uses them for spawning, road boundaries and elevation.
  // ============================================================

  /**
   * Returns the X coordinate of the road center at a given Z.
   *
   * This gives us a gently curving road rather than a perfectly
   * straight corridor.
   */
  getRoadCenterX(z: number): number {
    return (
      Math.sin(z * 0.009) * 18 +
      Math.sin(z * 0.0027) * 30
    );
  }

  /**
   * Returns the road elevation at a given Z.
   */
  getRoadHeight(z: number): number {
    return (
      Math.sin(z * 0.006) * 1.5 +
      Math.sin(z * 0.0017) * 3.2
    );
  }

  /**
   * Returns the approximate road direction at Z.
   */
  getRoadAngle(z: number): number {
    const x1 =
      this.getRoadCenterX(z);

    const x2 =
      this.getRoadCenterX(z + 4);

    return Math.atan2(
      x2 - x1,
      4,
    );
  }

  /**
   * Half of the playable road width.
   *
   * VehicleManager uses this to keep the player vehicle
   * inside the road corridor.
   */
  getRoadHalfWidth(): number {
    return this.roadHalfWidth;
  }

  /**
   * Spawn / camera target position for the player vehicle.
   */
  getVehicleAnchor(): Vec3 {
    return new Vec3(
      this.getRoadCenterX(0),
      this.getRoadHeight(0) + 0.62,
      0,
    );
  }

  // ------------------------------------------------------------
  // WORLD UPDATE
  // ------------------------------------------------------------

  update(
    _dt: number,
    _cameraPosition: {
      x: number;
      z: number;
    },
  ): void {
    if (!this.initialized) {
      return;
    }

    /*
     * World streaming will be expanded in the next milestone.
     *
     * Keeping the method here gives GameManager a stable API
     * for future chunk loading/unloading.
     */
  }

  // ------------------------------------------------------------
  // TELEMETRY
  // ------------------------------------------------------------

  getObjectCount(): number {
    return this.objectCount;
  }

  getChunkCount(): number {
    return this.chunkCount;
  }

  getRoot(): Entity {
    return this.root;
  }

  // ------------------------------------------------------------
  // CLEANUP
  // ------------------------------------------------------------

  destroy(): void {
    this.root.destroy();

    this.objectCount = 0;
    this.chunkCount = 0;
    this.initialized = false;
  }
}