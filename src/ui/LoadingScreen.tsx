interface LoadingScreenProps {
  progress: number;
  status: string;
  error?: string | null;
}

function LoadingScreen({
  progress,
  status,
  error,
}: LoadingScreenProps) {
  return (
    <main className="loading-screen">
      <div className="loading-shell">
        <div className="loading-eyebrow">
          MILESTONE 01
        </div>

        <h1>
          REALISTIC RACING
        </h1>

        <p className="loading-description">
          Establishing the
          rendering foundation.
        </p>

        <div className="loading-progress">
          <div
            className="loading-progress-fill"
            style={{
              width: `${Math.max(
                0,
                Math.min(
                  100,
                  progress,
                ),
              )}%`,
            }}
          />
        </div>

        <div className="loading-meta">
          <span>
            {status}
          </span>

          <span>
            {Math.round(progress)}%
          </span>
        </div>

        {error && (
          <div className="loading-error">
            <strong>
              Renderer initialization
              failed.
            </strong>

            <span>
              {error}
            </span>
          </div>
        )}
      </div>
    </main>
  );
}

export default LoadingScreen;