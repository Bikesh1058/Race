import {
  Application,
  Asset,
} from "playcanvas";

export type SupportedAssetType =
  | "animation"
  | "container"
  | "font"
  | "audio"
  | "html"
  | "script"
  | "template"
  | "text"
  | "json"
  | "binary"
  | "texture"
  | "model"
  | "material"
  | "textureatlas"
  | "cubemap"
  | "shader"
  | "css"
  | "sprite"
  | "render"
  | "gsplat";

export class AssetManager {
  private readonly app: Application;

  constructor(
    app: Application,
  ) {
    this.app = app;
  }

  loadAsset(
    asset: Asset,
  ): Promise<Asset> {
    return new Promise(
      (resolve, reject) => {
        const handleLoad = (
          loadedAsset: Asset,
        ) => {
          cleanup();
          resolve(loadedAsset);
        };

        const handleError = (
          error: unknown,
        ) => {
          cleanup();
          reject(error);
        };

        const cleanup = () => {
          this.app.assets.off(
            "load",
            handleLoad,
          );

          this.app.assets.off(
            "error",
            handleError,
          );
        };

        this.app.assets.once(
          "load",
          handleLoad,
        );

        this.app.assets.once(
          "error",
          handleError,
        );

        this.app.assets.add(
          asset,
        );

        this.app.assets.load(
          asset,
        );
      },
    );
  }

  loadFromUrl(
    url: string,
    type: SupportedAssetType,
    name = url,
  ): Promise<Asset> {
    const asset =
      new Asset(
        name,
        type,
        {
          url,
        },
      );

    return this.loadAsset(
      asset,
    );
  }

  unloadAsset(
    asset: Asset,
  ): void {
    if (asset.resource) {
      asset.unload();
    }

    this.app.assets.remove(
      asset,
    );
  }
}