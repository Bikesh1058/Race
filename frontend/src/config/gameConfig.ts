export const GAME_CONFIG = {
  rendering: {
    exposure: 1.0,

    clearColor: [0.48, 0.63, 0.75, 1.0] as const,

    antialias: true,

    powerPreference: "high-performance" as const,

    maxDevicePixelRatio: 2,

    shadowsEnabled: true,
  },

  camera: {
    fov: 65,
    nearClip: 0.1,
    farClip: 5000,

    chaseHeight: 3.2,
    chaseDistance: 8.5,

    followSharpness: 7.5,

    lookAtHeight: 1.15,
  },

  world: {
    groundSize: 2000,

    fogStart: 120,
    fogEnd: 850,

    environmentRadius: 500,
  },

  debug: {
    enabled: import.meta.env.DEV,
  },
} as const;