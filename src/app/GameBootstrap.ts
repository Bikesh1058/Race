import { GameManager } from "../game/GameManager";
import { Renderer } from "../game/Renderer";

export interface BootstrapProgress {
  progress: number;
  status: string;
}

export class GameBootstrap {
  private readonly renderer: Renderer;

  private gameManager: GameManager | null = null;

  private readonly onProgress: (
    progress: BootstrapProgress,
  ) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onProgress: (
      progress: BootstrapProgress,
    ) => void,
  ) {
    this.renderer = new Renderer(canvas);
    this.onProgress = onProgress;
  }

  async start(): Promise<GameManager> {
    this.onProgress({
      progress: 5,
      status: "Initializing graphics",
    });

    await this.renderer.initialize();

    this.onProgress({
      progress: 35,
      status: "Graphics device ready",
    });

    const rendererInfo =
      this.renderer.getRendererInfo();

    this.onProgress({
      progress: 45,
      status: `Using ${rendererInfo.renderer}`,
    });

    this.onProgress({
      progress: 55,
      status: "Preparing game systems",
    });

    const application =
      this.renderer.getApplication();

    this.gameManager = new GameManager(
      application,
      this.renderer,
    );

    this.onProgress({
      progress: 65,
      status: "Building environment",
    });

    this.gameManager.initialize();

    this.onProgress({
      progress: 85,
      status: "Starting game loop",
    });

    this.gameManager.start();

    this.onProgress({
      progress: 100,
      status: "Ready",
    });

    return this.gameManager;
  }

  getRenderer(): Renderer {
    return this.renderer;
  }

  getGameManager(): GameManager | null {
    return this.gameManager;
  }

  destroy(): void {
    if (this.gameManager) {
      this.gameManager.destroy();
      this.gameManager = null;
    } else {
      /*
       * If initialization failed before GameManager existed,
       * Renderer still needs to be cleaned up.
       */
      this.renderer.destroy();
    }
  }
}