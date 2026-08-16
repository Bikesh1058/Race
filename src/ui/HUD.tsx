import { useEffect, useState } from "react";

import type { GameManager } from "../game/GameManager";

interface HUDProps {
  game: GameManager;
}

export function HUD({ game }: HUDProps) {
  const [telemetry, setTelemetry] = useState(
    game.getTelemetry(),
  );

  useEffect(() => {
    let animationFrame = 0;

    const update = () => {
      setTelemetry(game.getTelemetry());

      animationFrame =
        window.requestAnimationFrame(update);
    };

    animationFrame =
      window.requestAnimationFrame(update);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, [game]);

  return (
    <div className="game-hud">
      <div className="game-hud__top">
        <div className="game-hud__status">
          <span className="game-hud__status-label">
            RACING FOUNDATION
          </span>

          <span className="game-hud__status-value">
            MILESTONE 1
          </span>
        </div>

        <div className="game-hud__camera">
          {telemetry.cameraMode.toUpperCase()}
        </div>
      </div>

      <div className="game-hud__debug">
        <div>
          Renderer:{" "}
          {telemetry.renderer.toUpperCase()}
        </div>

        <div>
          FPS:{" "}
          {Math.round(telemetry.fps)}
        </div>

        <div>
          Objects:{" "}
          {telemetry.objectCount}
        </div>

        <div>
          Chunks:{" "}
          {telemetry.chunkCount}
        </div>
      </div>
    </div>
  );
}

export default HUD;