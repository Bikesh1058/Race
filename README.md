# APEX HORIZON: OVERDRIVE
### AAA Open-World Festival & Urban Street Racing Game

Inspired by the festival atmosphere of **Forza Horizon** and the cinematic street racing of **GTA VI**.

---

## 📁 Clean Folder Structure

```
D:\Race\
├── frontend/               # Full Browser Game Client (React 19, PlayCanvas 3D, Vite, Tailwind v4)
│   ├── src/
│   │   ├── game/
│   │   │   ├── physics/    # Realistic 1480kg mass, weight transfer (dive/squat/roll), Pacejka slip
│   │   │   ├── vehicles/   # 3D Sculpted sports cars, 5-spoke alloy rims, calipers, LED lights
│   │   │   ├── world/      # Downtown Skyscrapers, Elevated Highway bridges, Festival Arena, Docks
│   │   │   ├── racing/     # Open World Free Roam, Checkpoints, Laps, AI Opponents, Leaderboards
│   │   │   ├── camera/     # Dynamic Chase Camera with speed FOV warp, drift counter-angle, hood cam
│   │   │   ├── audio/      # 100% Web Audio API procedural engine revs, turbo flutter, drift screech
│   │   │   └── engine/     # PlayCanvas WebGPU / WebGL2 graphics engine & WASD input manager
│   │   ├── ui/             # Modern racing HUD, Garage customizer, Event selector, Results modal
│   │   ├── data/           # LocalStorage progression, XP, credits, vehicle upgrades
│   │   ├── App.tsx         # Root game application lifecycle
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   └── vite.config.ts
├── backend/                # Dedicated Game Backend Server (Native Node.js REST API)
│   ├── server.mjs          # API for leaderboards, cloud profiles, telemetry, health check
│   └── package.json
├── dev-all.mjs             # One-click runner to start both servers concurrently
├── package.json            # Root workspace scripts
└── README.md
```

---

## 🕹️ Driving Controls

| Key | Action | Details |
| :--- | :--- | :--- |
| **W** / **↑** | **Accelerate Forward** | Drives dual-clutch transmission, calculates flywheel RPM & torque |
| **S** / **↓** | **Foot Brake / Reverse** | Realistic brake dive, brightens rear LED brake lights, engages reverse when stopped |
| **A** / **←** | **Steer Left** | Front wheels turn up to 32°, centrifugal chassis body roll |
| **D** / **→** | **Steer Right** | Front wheels turn up to 32°, centrifugal chassis body roll |
| **SPACEBAR** | **Handbrake Drift** | Breaks rear tire traction for high-angle drifting and score multipliers |
| **SHIFT** / **N** | **Nitro Boost** | Dual cyan-blue exhaust flames, top-speed boost, camera FOV speed warp |
| **C** | **Change Camera** | Toggles between Dynamic Chase Cam and Cockpit / Hood View |
| **R** | **Reset Car** | Instantly resets car position upright onto track checkpoint |
| **ESC** / **P** | **Pause Game** | Opens in-race pause menu with settings, restart, and exit |

---

## 🚀 How to Run (Commands & Directories)

### Method 1: Start Both Frontend and Backend Simultaneously (Recommended)
Open a terminal in the root directory:
- **Directory:** `D:\Race`
- **Command:**
```bash
npm run dev:all
```
This automatically boots:
1. **Backend Server** on `http://localhost:5001`
2. **Frontend Game Client** on `http://localhost:5173` (or Vite's next available port)

---

### Method 2: Run Separately in Individual Terminals

#### Terminal 1 — Backend:
- **Directory:** `D:\Race\backend`
- **Command:**
```bash
node server.mjs
```
*(Or from root: `npm run dev:backend`)*
- Health check: `http://localhost:5001/api/health`
- Leaderboards: `http://localhost:5001/api/leaderboard`

#### Terminal 2 — Frontend:
- **Directory:** `D:\Race\frontend`
- **Command:**
```bash
npm run dev
```
*(Or from root: `npm run dev:frontend`)*
- Open your browser to the displayed localhost URL (e.g., `http://localhost:5173`).

---

### Production Build
From `D:\Race`:
```bash
npm run build
```
Compiles the production client into `D:\Race\frontend\dist/`.
