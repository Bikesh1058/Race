// High-Octane Festival Racing HUD for Apex Horizon: Overdrive
// Features real-time WASD interactive driving cluster, dynamic stunt & drift banners,
// high-speed warp vignette, digital instrument cluster, radar minimap, and nitro gauge

import React from "react";
import { Zap, Camera, Play, Flag, Trophy, Flame, Sparkles, Navigation, Menu } from "lucide-react";
import type { GameTelemetrySnapshot } from "../game/engine/GameEngine";
import type { InputState } from "../game/engine/InputManager";

interface RacingHUDProps {
  telemetry: GameTelemetrySnapshot;
  onPause: () => void;
  onCameraToggle: () => void;
  onMenu?: () => void;
  onVirtualInput?: (key: keyof InputState, value: boolean) => void;
  useMph?: boolean;
}

export const RacingHUD: React.FC<RacingHUDProps> = ({
  telemetry,
  onPause,
  onCameraToggle,
  onMenu,
  onVirtualInput,
  useMph = false,
}) => {
  const { physics, race, cameraMode } = telemetry;
  const isCountdown = race.state === "COUNTDOWN";
  const isFreeRoam = race.eventTitle.includes("Free Roam");

  const displaySpeed = useMph ? physics.speedMph : physics.speedKmh;
  const speedUnit = useMph ? "MPH" : "KM/H";

  // Tachometer percentage (0 to 100%)
  const rpmPercent = Math.min(100, Math.max(0, ((physics.rpm - 850) / 7950) * 100));
  const isRedline = physics.rpm > 7500;

  // High speed visual FX intensity
  const highSpeedThreshold = 220;
  const isHighSpeed = physics.speedKmh > highSpeedThreshold || physics.isNitroActive;

  // Format time mm:ss.cc
  const formatTime = (secs: number) => {
    if (!secs || secs === Infinity) return "--:--.--";
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    const wholeSecs = Math.floor(rem);
    const hundredths = Math.floor((rem - wholeSecs) * 100);
    return `${mins.toString().padStart(2, "0")}:${wholeSecs.toString().padStart(2, "0")}.${hundredths.toString().padStart(2, "0")}`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden font-sans">
      {/* 0. HIGH SPEED VIGNETTE & NITRO SPEED-WARP OVERLAY */}
      {isHighSpeed && (
        <div
          className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${physics.isNitroActive
              ? "opacity-60 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,240,255,0.25)_80%,rgba(0,100,255,0.45)_100%)] shadow-[inset_0_0_80px_rgba(0,229,255,0.5)]"
              : "opacity-40 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.6)_100%)]"
            }`}
        />
      )}

      {/* 1. COUNTDOWN DISPLAY (3... 2... 1... GO!) */}
      {isCountdown && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center animate-bounce">
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold block mb-2 drop-shadow">
              {race.eventTitle}
            </span>
            <div className="text-8xl md:text-9xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-400 to-amber-300 drop-shadow-[0_10px_35px_rgba(255,0,119,0.8)]">
              {race.countdownNumber === 0 ? "GO!" : race.countdownNumber}
            </div>
          </div>
        </div>
      )}

      {/* 2. TOP HEADER BAR: RACE STANDINGS, EVENT TITLE & TIMERS */}
      <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
        {/* Left: Position & Lap Counter */}
        <div className="flex items-center gap-3">
          {!isFreeRoam && (
            <div className="festival-panel px-4 py-2.5 rounded-lg flex items-center gap-3 border border-pink-500/30">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl md:text-4xl font-black italic tracking-tight text-white font-speed">
                  {race.playerPosition}
                </span>
                <span className="text-xs text-pink-400 font-bold tracking-wider">
                  / {race.totalRacers}
                </span>
              </div>
              <div className="h-7 w-[1px] bg-white/15" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                  LAP
                </div>
                <div className="text-base md:text-lg font-bold text-white tracking-wide">
                  {race.currentLap}{" "}
                  <span className="text-xs text-slate-500 font-normal">
                    / {race.totalLaps}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Event Title Pill */}
          <div className="festival-panel px-3.5 py-2 rounded-lg hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Flag className="w-3.5 h-3.5 text-cyan-400" />
            <span className="truncate max-w-[220px]">{race.eventTitle}</span>
          </div>
        </div>

        {/* Center: DYNAMIC FESTIVAL STUNT & DRIFT BANNER */}
        <div className="flex flex-col items-center">
          {/* Active Stunt Alert (Jump, Boost Pad, Speed Trap) */}
          {physics.lastStuntText && (
            <div className="animate-bounce mb-1">
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-pink-600 border border-amber-300 shadow-[0_0_25px_rgba(255,180,0,0.8)]">
                <Sparkles className="w-4 h-4 text-yellow-200 animate-spin" />
                <span className="text-xs md:text-sm font-black tracking-widest text-white uppercase italic drop-shadow">
                  {physics.lastStuntText}
                </span>
              </div>
            </div>
          )}

          {/* Active Drift Scoring */}
          {physics.isDrifting && (
            <div className="flex flex-col items-center animate-nitro-glow">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600/90 to-pink-600/90 border border-pink-400 shadow-[0_0_20px_rgba(255,0,119,0.5)]">
                <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
                <span className="text-xs font-black tracking-widest text-white uppercase italic">
                  DRIFT +{physics.driftScore}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] font-bold text-cyan-300">
                  x{physics.driftMultiplier.toFixed(1)}
                </span>
              </div>
              <span className="text-[10px] text-pink-300 font-bold tracking-widest uppercase mt-0.5">
                {physics.driftAngleDeg}° SLIDE ANGLE
              </span>
            </div>
          )}

          {/* Airborne Stunt Meter */}
          {physics.isAirborne && (
            <div className="flex items-center gap-1 text-[11px] font-black text-cyan-300 tracking-wider uppercase animate-pulse mt-1">
              <Navigation className="w-3.5 h-3.5" /> AIRTIME {physics.airTime.toFixed(1)}s
            </div>
          )}
        </div>

        {/* Right: Race Time, Best Lap, Pause Button */}
        <div className="flex items-center gap-3">
          <div className="festival-panel px-4 py-2 rounded-lg text-right">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex items-center justify-end gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> TIME
            </div>
            <div className="text-xl md:text-2xl font-bold tracking-tight text-white font-mono">
              {formatTime(race.raceTimeSeconds)}
            </div>
            {!isFreeRoam && (
              <div className="text-[11px] text-slate-400 font-mono">
                BEST: {formatTime(race.bestLapSeconds)}
              </div>
            )}
          </div>

          {onMenu && (
            <button
              type="button"
              onClick={onMenu}
              className="festival-panel pointer-events-auto px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all border border-white/10 hover:border-cyan-400"
              title="Open Festival Menu (Garage / Events)"
            >
              <Menu className="w-4 h-4 text-cyan-400" />
              <span>MENU</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPause}
            className="festival-panel pointer-events-auto p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            title="Pause Race (ESC)"
          >
            <Play className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>

      {/* 3. BOTTOM-LEFT: RADAR MINIMAP & CAMERA TOGGLE */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-3">
        {/* Radar Minimap */}
        <div className="festival-panel p-2.5 rounded-xl w-36 h-36 md:w-44 md:h-44 relative flex items-center justify-center border border-cyan-500/25 shadow-2xl">
          <div className="absolute inset-4 rounded-full border border-cyan-500/20" />
          <div className="absolute inset-10 rounded-full border border-cyan-500/10" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-[1px] bg-cyan-500/10" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-full w-[1px] bg-cyan-500/10" />
          </div>

          {/* Minimap blips */}
          {telemetry.opponentPositions.map((opp, idx) => {
            const relX = -(opp.x - physics.posX) * 0.35;
            const relZ = (opp.z - physics.posZ) * 0.35;
            const clampX = Math.max(-58, Math.min(58, relX));
            const clampZ = Math.max(-58, Math.min(58, -relZ));

            if (opp.isPlayer) {
              return (
                <div
                  key="player-blip"
                  className="absolute z-10 w-3.5 h-3.5 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_12px_#00f0ff]"
                  style={{
                    transform: `translate(${clampX}px, ${clampZ}px) rotate(${-(physics.headingRad * 180) / Math.PI}deg)`,
                  }}
                />
              );
            }
            return (
              <div
                key={`opp-${idx}`}
                className="absolute w-2.5 h-2.5 rounded-full bg-rose-500 border border-white/60 shadow-[0_0_8px_#ff0055]"
                style={{
                  transform: `translate(${clampX}px, ${clampZ}px)`,
                }}
              />
            );
          })}

          <div className="absolute bottom-1.5 left-2 text-[9px] font-bold text-cyan-400/80 tracking-widest uppercase">
            RADAR GPS
          </div>
        </div>

        {/* Camera Toggle Button */}
        <button
          type="button"
          onClick={onCameraToggle}
          className="festival-panel pointer-events-auto px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-cyan-400 active:scale-95 transition-all w-fit"
        >
          <Camera className="w-3.5 h-3.5 text-cyan-400" />
          <span>VIEW: {cameraMode} (C)</span>
        </button>
      </div>

      {/* 4. BOTTOM-CENTER: INTERACTIVE WASD DRIVING CLUSTER */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-auto select-none z-30">
        {/* Top row: W - UP / ACCELERATE */}
        <div className="flex gap-1.5">
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("throttle", true)}
            onMouseUp={() => onVirtualInput?.("throttle", false)}
            onMouseLeave={() => onVirtualInput?.("throttle", false)}
            onTouchStart={() => onVirtualInput?.("throttle", true)}
            onTouchEnd={() => onVirtualInput?.("throttle", false)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-lg border flex flex-col items-center justify-center font-mono font-black text-sm md:text-base cursor-pointer transition-all active:scale-90 ${physics.throttle > 0
                ? "bg-emerald-500 text-black border-emerald-300 shadow-[0_0_20px_#10b981] scale-95"
                : "bg-black/80 text-white border-white/30 hover:border-emerald-400 backdrop-blur-md"
              }`}
            title="W or Up Arrow: Accelerate Forward"
          >
            <span className="leading-none">W</span>
            <span className="text-[8px] md:text-[9px] uppercase font-bold tracking-tighter text-emerald-300 -mt-0.5 font-sans">
              ▲ UP
            </span>
          </button>
        </div>

        {/* Middle row: A - LEFT, S - DOWN, D - RIGHT */}
        <div className="flex gap-1.5">
          {/* A - LEFT */}
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("steeringLeft", true)}
            onMouseUp={() => onVirtualInput?.("steeringLeft", false)}
            onMouseLeave={() => onVirtualInput?.("steeringLeft", false)}
            onTouchStart={() => onVirtualInput?.("steeringLeft", true)}
            onTouchEnd={() => onVirtualInput?.("steeringLeft", false)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-lg border flex flex-col items-center justify-center font-mono font-black text-sm md:text-base cursor-pointer transition-all active:scale-90 ${physics.steerAngle < 0
                ? "bg-cyan-500 text-black border-cyan-300 shadow-[0_0_20px_#00f0ff] scale-95"
                : "bg-black/80 text-white border-white/30 hover:border-cyan-400 backdrop-blur-md"
              }`}
            title="A or Left Arrow: Steer Left"
          >
            <span className="leading-none">A</span>
            <span className="text-[8px] md:text-[9px] uppercase font-bold tracking-tighter text-cyan-300 -mt-0.5 font-sans">
              ◀ LEFT
            </span>
          </button>

          {/* S - DOWN / BRAKE & REVERSE */}
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("brake", true)}
            onMouseUp={() => onVirtualInput?.("brake", false)}
            onMouseLeave={() => onVirtualInput?.("brake", false)}
            onTouchStart={() => onVirtualInput?.("brake", true)}
            onTouchEnd={() => onVirtualInput?.("brake", false)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-lg border flex flex-col items-center justify-center font-mono font-black text-sm md:text-base cursor-pointer transition-all active:scale-90 ${physics.brake > 0
                ? "bg-rose-500 text-white border-rose-300 shadow-[0_0_20px_#ff0055] scale-95"
                : "bg-black/80 text-white border-white/30 hover:border-rose-400 backdrop-blur-md"
              }`}
            title="S or Down Arrow: Brake / Reverse Backward"
          >
            <span className="leading-none">S</span>
            <span className="text-[8px] md:text-[9px] uppercase font-bold tracking-tighter text-rose-300 -mt-0.5 font-sans">
              ▼ DOWN
            </span>
          </button>

          {/* D - RIGHT */}
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("steeringRight", true)}
            onMouseUp={() => onVirtualInput?.("steeringRight", false)}
            onMouseLeave={() => onVirtualInput?.("steeringRight", false)}
            onTouchStart={() => onVirtualInput?.("steeringRight", true)}
            onTouchEnd={() => onVirtualInput?.("steeringRight", false)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-lg border flex flex-col items-center justify-center font-mono font-black text-sm md:text-base cursor-pointer transition-all active:scale-90 ${physics.steerAngle > 0
                ? "bg-cyan-500 text-black border-cyan-300 shadow-[0_0_20px_#00f0ff] scale-95"
                : "bg-black/80 text-white border-white/30 hover:border-cyan-400 backdrop-blur-md"
              }`}
            title="D or Right Arrow: Steer Right"
          >
            <span className="leading-none">D</span>
            <span className="text-[8px] md:text-[9px] uppercase font-bold tracking-tighter text-cyan-300 -mt-0.5 font-sans">
              ▶ RIGHT
            </span>
          </button>
        </div>

        {/* Bottom row: SHIFT: NITRO and SPACE: HANDBRAKE */}
        <div className="flex gap-1.5 mt-0.5">
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("nitro", true)}
            onMouseUp={() => onVirtualInput?.("nitro", false)}
            onMouseLeave={() => onVirtualInput?.("nitro", false)}
            onTouchStart={() => onVirtualInput?.("nitro", true)}
            onTouchEnd={() => onVirtualInput?.("nitro", false)}
            className={`px-3.5 h-7 rounded-md border flex items-center justify-center font-mono font-bold text-[10px] cursor-pointer transition-all active:scale-95 ${physics.isNitroActive
                ? "bg-cyan-400 text-black border-white shadow-[0_0_15px_#00e5ff]"
                : "bg-black/80 text-slate-300 border-white/20 hover:border-cyan-400"
              }`}
          >
            SHIFT: NITRO
          </button>
          <button
            type="button"
            onMouseDown={() => onVirtualInput?.("handbrake", true)}
            onMouseUp={() => onVirtualInput?.("handbrake", false)}
            onMouseLeave={() => onVirtualInput?.("handbrake", false)}
            onTouchStart={() => onVirtualInput?.("handbrake", true)}
            onTouchEnd={() => onVirtualInput?.("handbrake", false)}
            className={`px-4 h-7 rounded-md border flex items-center justify-center font-mono font-bold text-[10px] cursor-pointer transition-all active:scale-95 ${physics.isDrifting
                ? "bg-pink-500 text-white border-white shadow-[0_0_15px_#ff007f]"
                : "bg-black/80 text-slate-300 border-white/20 hover:border-pink-400"
              }`}
          >
            SPACE: HANDBRAKE
          </button>
        </div>
      </div>

      {/* 5. BOTTOM-RIGHT: DIGITAL SPEEDOMETER, RPM CLUSTER & NITRO GAUGE */}
      <div className="absolute bottom-6 right-6 flex flex-col items-end">
        <div className="festival-panel-accent p-5 rounded-2xl flex flex-col items-center min-w-[200px] md:min-w-[240px] shadow-[0_12px_40px_rgba(0,0,0,0.8)] border border-cyan-400/40">
          {/* RPM Bar */}
          <div className="w-full mb-3">
            <div className="flex justify-between items-center mb-1 text-[10px] font-bold text-slate-400">
              <span className="font-mono">RPM x1000</span>
              <span
                className={`font-mono font-bold ${isRedline ? "text-rose-500 animate-pulse" : "text-slate-300"
                  }`}
              >
                {physics.rpm}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-white/10 p-[1px]">
              <div
                className={`h-full rounded-full transition-all duration-75 ${isRedline
                    ? "bg-gradient-to-r from-amber-400 to-rose-500 shadow-[0_0_12px_#ff0055]"
                    : "bg-gradient-to-r from-cyan-400 via-sky-400 to-pink-500"
                  }`}
                style={{ width: `${rpmPercent}%` }}
              />
            </div>
          </div>

          {/* Large Digital Speed & Gear */}
          <div className="flex items-baseline justify-center gap-4 my-1">
            {/* Gear Indicator */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                GEAR
              </span>
              <span
                className={`text-3xl md:text-4xl font-black font-speed leading-none ${physics.gear === -1 ? "text-rose-400" : "text-amber-400"
                  }`}
              >
                {physics.gear === -1 ? "R" : physics.gear}
              </span>
            </div>

            {/* Huge Speed Number */}
            <div className="flex items-baseline">
              <span className="text-6xl md:text-7xl font-black italic tracking-tighter text-white font-speed leading-none drop-shadow-md">
                {displaySpeed}
              </span>
              <span className="text-xs md:text-sm font-bold text-cyan-400 ml-1.5 uppercase tracking-widest">
                {speedUnit}
              </span>
            </div>
          </div>

          {/* Nitro Overdrive Gauge */}
          <div className="w-full mt-3 pt-3 border-t border-white/10">
            <div className="flex justify-between items-center text-[10px] font-bold tracking-wider mb-1">
              <span className="flex items-center gap-1 text-cyan-300 uppercase">
                <Zap className="w-3 h-3 text-cyan-400 fill-current" /> NITRO (SHIFT)
              </span>
              <span
                className={`font-mono ${physics.isNitroActive
                    ? "text-cyan-400 font-extrabold animate-pulse"
                    : "text-slate-400"
                  }`}
              >
                {physics.nitroPercent}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-900 border border-cyan-500/30 overflow-hidden p-[1px]">
              <div
                className={`h-full rounded-full transition-all duration-75 ${physics.isNitroActive
                    ? "bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 shadow-[0_0_15px_#00f0ff]"
                    : "bg-cyan-500/80"
                  }`}
                style={{ width: `${physics.nitroPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
