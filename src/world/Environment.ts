import {
  Color,
  Entity,
  StandardMaterial,
} from "playcanvas";

function createMaterial(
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

  material.metalness = metalness;
  material.gloss = gloss;

  material.update();

  return material;
}

function createBox(
  parent: Entity,
  name: string,
  position: [number, number, number],
  scale: [number, number, number],
  material: StandardMaterial,
  castShadows = true,
  receiveShadows = true,
): Entity {
  const entity = new Entity(name);

  entity.addComponent("render", {
    type: "box",
    castShadows,
    receiveShadows,
  });

  entity.setPosition(...position);
  entity.setLocalScale(...scale);

  if (entity.render) {
    entity.render.material = material;
  }

  parent.addChild(entity);

  return entity;
}

function createCylinder(
  parent: Entity,
  name: string,
  position: [number, number, number],
  scale: [number, number, number],
  material: StandardMaterial,
): Entity {
  const entity = new Entity(name);

  entity.addComponent("render", {
    type: "cylinder",
    castShadows: true,
    receiveShadows: true,
  });

  entity.setPosition(...position);
  entity.setLocalScale(...scale);

  if (entity.render) {
    entity.render.material = material;
  }

  parent.addChild(entity);

  return entity;
}

function createSphere(
  parent: Entity,
  name: string,
  position: [number, number, number],
  scale: [number, number, number],
  material: StandardMaterial,
): Entity {
  const entity = new Entity(name);

  entity.addComponent("render", {
    type: "sphere",
    castShadows: true,
    receiveShadows: true,
  });

  entity.setPosition(...position);
  entity.setLocalScale(...scale);

  if (entity.render) {
    entity.render.material = material;
  }

  parent.addChild(entity);

  return entity;
}

export class Environment {
  build(parent: Entity): void {
    const grassMaterial = createMaterial(
      [0.18, 0.25, 0.16],
      0,
      0.15,
    );

    const asphaltMaterial = createMaterial(
      [0.035, 0.045, 0.05],
      0,
      0.45,
    );

    const curbMaterial = createMaterial(
      [0.72, 0.74, 0.70],
      0,
      0.55,
    );

    const whiteMaterial = createMaterial(
      [0.92, 0.92, 0.88],
      0,
      0.5,
    );

    const buildingMaterial = createMaterial(
      [0.28, 0.31, 0.34],
      0,
      0.35,
    );

    const trunkMaterial = createMaterial(
      [0.20, 0.12, 0.065],
      0,
      0.2,
    );

    const foliageMaterial = createMaterial(
      [0.08, 0.22, 0.12],
      0,
      0.18,
    );

    createBox(
      parent,
      "Ground",
      [0, -0.35, 0],
      [500, 0.5, 500],
      grassMaterial,
    );

    createBox(
      parent,
      "Road",
      [0, -0.08, 0],
      [12, 0.18, 420],
      asphaltMaterial,
    );

    createBox(
      parent,
      "LeftCurb",
      [-6.4, 0.03, 0],
      [0.35, 0.25, 420],
      curbMaterial,
    );

    createBox(
      parent,
      "RightCurb",
      [6.4, 0.03, 0],
      [0.35, 0.25, 420],
      curbMaterial,
    );

    for (let z = -190; z <= 190; z += 14) {
      createBox(
        parent,
        `RoadMarker-${z}`,
        [0, 0.04, z],
        [0.18, 0.025, 5],
        whiteMaterial,
        false,
        true,
      );
    }

    const buildingPositions: Array<[number, number, number]> = [
      [-25, 7, -65],
      [26, 9, -105],
      [-30, 6, -150],
      [31, 8, -195],
      [-28, 5, 35],
      [28, 7, 80],
      [-32, 8, 135],
      [30, 6, 175],
    ];

    buildingPositions.forEach(([x, y, z], index) => {
      createBox(
        parent,
        `Building-${index}`,
        [x, y, z],
        [9, y * 2, 12],
        buildingMaterial,
      );
    });

    const treePositions: Array<[number, number]> = [
      [-18, -20],
      [18, -45],
      [-20, -75],
      [19, -100],
      [-18, -130],
      [20, -160],
      [-19, -190],
      [18, 20],
      [-19, 60],
      [20, 105],
      [-18, 145],
      [20, 185],
    ];

    treePositions.forEach(([x, z], index) => {
      createCylinder(
        parent,
        `TreeTrunk-${index}`,
        [x, 2.5, z],
        [0.7, 2.5, 0.7],
        trunkMaterial,
      );

      createSphere(
        parent,
        `TreeCanopy-${index}`,
        [x, 6.2, z],
        [3.2, 3.8, 3.2],
        foliageMaterial,
      );
    });
  }
}