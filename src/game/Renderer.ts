import {
  Application,
  createGraphicsDevice,
  DEVICETYPE_WEBGPU,
  DEVICETYPE_WEBGL2,
  type GraphicsDevice,
} from "playcanvas";

import { GAME_CONFIG } from "../config/gameConfig";

export interface RendererInfo {
  renderer:
    | "WebGPU"
    | "WebGL2"
    | "Unknown";

  deviceType: string;

  isWebGPU: boolean;

  isWebGL2: boolean;
}

export class Renderer {
  private readonly canvas:
    HTMLCanvasElement;

  private graphicsDevice:
    GraphicsDevice | null = null;

  private application:
    Application | null = null;

  private resizeHandler:
    (() => void) | null = null;

  private initialized = false;

  constructor(
    canvas: HTMLCanvasElement,
  ) {
    this.canvas = canvas;
  }

  async initialize(): Promise<Application> {
    if (
      this.initialized &&
      this.application
    ) {
      return this.application;
    }

    const graphicsDevice =
      await createGraphicsDevice(
        this.canvas,
        {
          deviceTypes: [
            DEVICETYPE_WEBGPU,
            DEVICETYPE_WEBGL2,
          ],

          antialias:
            GAME_CONFIG.rendering
              .antialias,

          depth: true,

          stencil: true,

          powerPreference:
            GAME_CONFIG.rendering
              .powerPreference,
        },
      );

    this.graphicsDevice =
      graphicsDevice;

    const application =
      new Application(
        this.canvas,
        {
          graphicsDevice,
        },
      );

    this.application =
      application;

    /*
     * Graphics device is guaranteed
     * to exist here because the local
     * variable came directly from
     * createGraphicsDevice().
     */
    graphicsDevice.maxPixelRatio =
      GAME_CONFIG.rendering
        .maxDevicePixelRatio;

    application.setCanvasFillMode(
      "FILL_WINDOW",
    );

    application.setCanvasResolution(
      "AUTO",
    );

    this.resizeHandler = () => {
      if (!this.application) {
        return;
      }

      this.application.resizeCanvas(
        this.canvas.clientWidth,
        this.canvas.clientHeight,
      );
    };

    window.addEventListener(
      "resize",
      this.resizeHandler,
    );

    application.start();

    this.initialized = true;

    return application;
  }

  getApplication(): Application {
    if (!this.application) {
      throw new Error(
        "Renderer has not been initialized.",
      );
    }

    return this.application;
  }

  getGraphicsDevice():
    GraphicsDevice {
    if (!this.graphicsDevice) {
      throw new Error(
        "Graphics device has not been initialized.",
      );
    }

    return this.graphicsDevice;
  }

  getRendererInfo(): RendererInfo {
    if (!this.graphicsDevice) {
      return {
        renderer: "Unknown",
        deviceType: "unknown",
        isWebGPU: false,
        isWebGL2: false,
      };
    }

    const deviceType =
      this.graphicsDevice.deviceType;

    return {
      renderer:
        deviceType ===
        DEVICETYPE_WEBGPU
          ? "WebGPU"
          : deviceType ===
              DEVICETYPE_WEBGL2
            ? "WebGL2"
            : "Unknown",

      deviceType,

      isWebGPU:
        deviceType ===
        DEVICETYPE_WEBGPU,

      isWebGL2:
        deviceType ===
        DEVICETYPE_WEBGL2,
    };
  }

  getCanvas():
    HTMLCanvasElement {
    return this.canvas;
  }

  destroy(): void {
    if (this.resizeHandler) {
      window.removeEventListener(
        "resize",
        this.resizeHandler,
      );

      this.resizeHandler = null;
    }

    if (this.application) {
      this.application.destroy();

      this.application = null;
    }

    this.graphicsDevice = null;

    this.initialized = false;
  }
}