import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { GameBootstrap } from "./GameBootstrap";
import type { BootstrapProgress } from "./GameBootstrap";

import { HUD } from "../ui/HUD";
import LoadingScreen from "../ui/LoadingScreen";

import type { GameManager } from "../game/GameManager";

export default function App() {
  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const bootstrapRef =
    useRef<GameBootstrap | null>(null);

  const [loading, setLoading] =
    useState<BootstrapProgress>({
      progress: 0,
      status: "Preparing racing environment",
    });

  const [game, setGame] =
    useState<GameManager | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const handleProgress = useCallback(
    (progress: BootstrapProgress) => {
      setLoading(progress);
    },
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    let cancelled = false;

    const bootstrap = new GameBootstrap(
      canvas,
      handleProgress,
    );

    bootstrapRef.current = bootstrap;

    void bootstrap
      .start()
      .then((gameManager) => {
        if (cancelled) {
          bootstrap.destroy();
          return;
        }

        setGame(gameManager);
      })
      .catch((startupError: unknown) => {
        console.error(
          "Game initialization failed:",
          startupError,
        );

        if (cancelled) {
          return;
        }

        const message =
          startupError instanceof Error
            ? startupError.message
            : "Unable to initialize the racing engine.";

        setError(message);
      });

    return () => {
      cancelled = true;

      bootstrap.destroy();

      bootstrapRef.current = null;
    };
  }, [handleProgress]);

  return (
    <main className="application-shell">
      <canvas
        ref={canvasRef}
        id="game-canvas"
        aria-label="Realistic Racing 3D viewport"
      />

      {!game && (
        <LoadingScreen
          progress={loading.progress}
          status={loading.status}
          error={error ?? undefined}
        />
      )}

      {game && <HUD game={game} />}
    </main>
  );
}