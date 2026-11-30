# APEX HORIZON: OVERDRIVE
### Premium Open-World Festival & Urban Street Racing Experience

**APEX HORIZON: OVERDRIVE** is an open-world racing game designed for modern web browsers. It fuses the vibrant festival atmosphere and picturesque biomes of **Forza Horizon** with the cinematic nighttime street-racing culture and urban intensity of **GTA VI**.

Powered by the **PlayCanvas 3D Engine** (with WebGPU and WebGL2 acceleration), **React 19**, **Vite**, and **Tailwind CSS v4**.

---

## 🏎️ Key Features

### 1. Arcade-Simulation Vehicle Dynamics
- **Full Drivetrain Simulation:** 6-speed automatic transmission with RPM torque curves, realistic gear transitions, and redline limiter.
- **Speed-Sensitive Steering:** High agility at lower speeds for tight city 90-degree corners and stabilized steering at 380+ km/h.
- **Dynamic Drift Physics:** Handbrake slides (Spacebar) or high-speed weight transfers initiate sustained drifts with dynamic drift angle calculation, counter-steering stability, and real-time multiplier scoring (`x1.0` to `x5.0`).
- **Nitro Overdrive System:** Pressing `Shift` unleashes a forward burst of acceleration, higher top speed, FOV camera warp, and glowing cyan exhaust flames. Nitro drains under boost and regenerates through high-speed drafting and drift slides.

### 2. Four Diverse Biomes & Race Events
- **Horizon Festival Valley:** Sun-drenched asphalt, grandstands, hot air balloons, and pine-forested countryside.
  - *Event:* Horizon Festival Grand Circuit (Circuit race, 2 Laps, 5 Opponents).
- **Vice Neon City:** Wet asphalt with skyscraper canyons, glowing neon billboards, highway overpasses, and streetlamps.
  - *Event:* Vice City Midnight Overpass (Street Sprint, 5 Opponents, Midnight Neon Rain).
- **Pacific Coastal Highway:** Shimmering ocean coastline, palm trees, golden hour sunset, and cliffside curves.
  - *Event:* Pacific Horizon Coastline (Scenic Sprint, 4 Opponents).
- **Industrial District:** Container yards, shipping cranes, and tight technical drift arenas.
  - *Event:* Dockside Drift Syndicate (Drift Challenge, 3 Opponents).
- **Free Roam Mode:** Open-world exploration across interconnected routes with no timer or lap constraints.

### 3. Fictional Performance Vehicle Roster
- **Apex Vortex GT** (Hypercar) — 388 km/h flagship with quad-turbo hybrid powertrain and active carbon aero.
- **Solaris Spectre RS** (Supercar) — 352 km/h mid-engine naturally aspirated V10 apex hunter.
- **Shadow Drift TS-R** (Drift Beast) — 318 km/h twin-cam turbocharged street king built for high-angle slides.
- **Dominator 69 RT** (American Muscle) — 305 km/h supercharged 8.4L big-block V8 with brutal quarter-mile torque.
- **Neo Cyber X-1** (Prototype) — 425 km/h futuristic torque-vectored prototype with 1.9s 0-100 km/h acceleration.
- **Valley Stratos Rally** (Safari/Rally) — 285 km/h high-travel all-terrain safari beast for rugged countryside racing.

### 4. Interactive 3D Showroom & Tuning Garage
- **Turntable Orbit Camera:** Inspect every angle of your vehicle in real time.
- **Paint Shop:** Customize body paint in real time with 10 custom colors and 5 finishes (*Gloss, Matte, Metallic, Chrome, Iridescent*).
- **Performance Tuning:** Upgrade Engine, Twin-Turbo, Semi-Slick Tires, Carbon Brakes, and Nitro Overdrive stages to boost stats.
- **Vehicle Marketplace:** Unlock new performance vehicles using festival credits earned on the podium.

### 5. Procedural Web Audio Synthesizer
- **Zero External Audio Dependencies:** 100% synthesized procedural sound engine utilizing the Web Audio API.
- **Multi-Oscillator Engine Roar:** Harmonic pitch-bending keyed to engine RPM, throttle opening, and transmission shifts.
- **Turbo Blow-Off Valve:** Realistic atmospheric pressure flutter when lifting off high throttle.
- **Tire Squeal:** Bandpass-filtered white noise reacting to lateral slide angle.
- **Nitro Roar & Crash FX:** Low-frequency impact thuds and whooshes.
- **Dynamic Festival Synthwave Music:** Built-in 126 BPM step-sequenced electronic soundtrack with four-on-the-floor kick, synth basslines, and offbeat hi-hats.

### 6. Progression & Local Persistence
- Player Level & Experience Points (XP)
- Festival Credits currency (`CR`)
- Event podium records, personal best times, and lap times
- Automatic persistence via `localStorage`

---

## 🎮 Controls

| Action | Primary Key | Secondary Key |
| :--- | :--- | :--- |
| **Accelerate / Gas** | `W` | `Up Arrow` |
| **Brake / Reverse** | `S` | `Down Arrow` |
| **Steer Left** | `A` | `Left Arrow` |
| **Steer Right** | `D` | `Right Arrow` |
| **Handbrake / Drift** | `Spacebar` | — |
| **Nitro Overdrive** | `Shift` (Left or Right) | `N` |
| **Cycle Camera View** | `C` | — |
| **Reset Vehicle on Track** | `R` | — |
| **Pause Game** | `Escape` | `P` |

*Touch controls are automatically enabled on mobile and tablet devices with on-screen steering and pedal buttons.*

---

## 🛠️ Project Architecture

```
src/
├── app/
│   └── App.tsx                      # Root coordinator, screen state & WebGPU canvas bridge
├── data/
│   └── progression.ts               # Economy, XP, level, unlocked cars & localStorage persistence
├── game/
│   ├── audio/
│   │   └── SoundEngine.ts           # Web Audio API engine synthesis & dynamic synthwave music
│   ├── camera/
│   │   └── CameraManager.ts         # Chase cam with FOV warp, drift counter-angle, garage orbit
│   ├── engine/
│   │   ├── GameEngine.ts            # Central 3D PlayCanvas coordinator, tick loop, scene graph
│   │   └── InputManager.ts          # Keyboard, touch, and virtual input mapping
│   ├── physics/
│   │   └── VehiclePhysics.ts        # Arcade vehicle simulation, transmission, drift dynamics, nitro
│   ├── racing/
│   │   ├── AIOpponent.ts            # Dynamic AI drivers with spline following and lane shifting
│   │   ├── RaceEvents.ts            # Catalog of events (Circuit, Sprint, Street, Drift, Free Roam)
│   │   └── RaceManager.ts           # Race coordinator: countdown, checkpoints, standings, laps
│   ├── vehicles/
│   │   ├── VehicleManager.ts        # Vehicle entity manager (wheels, steering, flames, transforms)
│   │   ├── VehicleMeshBuilder.ts    # Procedural 3D car mesh construction & dynamic paint materials
│   │   └── VehicleRoster.ts         # Vehicle specs, upgrades, and tier definitions
│   └── world/
│       ├── TrackSpline.ts           # Parametric Catmull-Rom spline curves & checkpoint baking
│       └── WorldManager.ts          # Dynamic lighting, road mesh, and 4 biome scenery generators
├── ui/
│   ├── EventSelector.tsx            # Event catalog with biome tags, difficulty, and rewards
│   ├── GarageView.tsx               # 3D Autoshow showroom with paint shop and performance tuning
│   ├── LoadingScreen.tsx            # High-impact branded loading screen
│   ├── MainMenu.tsx                 # Opening screen with live 3D turntable backdrop
│   ├── PauseMenu.tsx                # In-race pause overlay
│   ├── RaceResultsModal.tsx         # Podium results, rewards payout, and standings
│   ├── RacingHUD.tsx                # Digital tachometer cluster, minimap radar, drift score popup
│   └── SettingsModal.tsx            # Audio mixers, speed units (KM/H vs MPH), and controls
├── index.css                        # Tailwind CSS v4 layers and custom festival animations
└── main.tsx                         # React 19 entry point
```

---

## 🚀 Running Locally

1. **Clone or enter the directory:**
   ```bash
   cd realistic-racing-game
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in your browser:**
   Open `http://localhost:5173` in any modern web browser supporting WebGL2 or WebGPU (Chrome, Edge, Firefox, Brave, Safari 18+).

5. **Build for production:**
   ```bash
   npm run build
   ```
