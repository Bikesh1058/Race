import {
  Application,
  Color,
  FOG_LINEAR,
} from "playcanvas";

import { GAME_CONFIG } from "../config/gameConfig";

export class SceneManager {
  initialize(
    app: Application,
  ): void {
    const scene =
      app.scene;

    scene.ambientLight =
      new Color(
        0.28,
        0.34,
        0.40,
      );

    scene.exposure =
      GAME_CONFIG.rendering.exposure;

    scene.physicalUnits =
      false;

    scene.fog.type =
      FOG_LINEAR;

    scene.fog.color =
      new Color(
        0.50,
        0.64,
        0.74,
      );

    scene.fog.start =
      GAME_CONFIG.world.fogStart;

    scene.fog.end =
      GAME_CONFIG.world.fogEnd;

    scene.clusteredLightingEnabled =
      true;
  }
}