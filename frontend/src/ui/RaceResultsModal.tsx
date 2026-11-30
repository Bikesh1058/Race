// Post-Race Podium & Results Screen for Apex Horizon: Overdrive
// Displays finishing position, lap split times, XP gained, credits earned, and progression unlocks

import React from "react";
import { Trophy, Award, Coins, RotateCcw, ArrowRight, Home } from "lucide-react";
import type { RaceTelemetry } from "../game/racing/RaceManager";
import { audio } from "../game/audio/SoundEngine";

interface RaceResultsModalProps {
  telemetry: RaceTelemetry;
  creditsEarned: number;
  xpEarned: number;
  newLevel?: number;
  onContinue: () => void;
  onRestart: () => void;
  onGarage: () => void;
}

export const RaceResultsModal: React.FC<RaceResultsModalProps> = ({
  telemetry,
  creditsEarned,
  xpEarned,
  newLevel,
  onContinue,
  onRestart,
  onGarage,
}) => {
  const isPodium = telemetry.playerPosition <= 3;
  const isWinner = telemetry.playerPosition === 1;

  const formatTime = (secs: number) => {
    if (!secs || secs === Infinity) return "--:--.--";
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    const wholeSecs = Math.floor(rem);
    const hundredths = Math.floor((rem - wholeSecs) * 100);
    return `${mins.toString().padStart(2, "0")}:${wholeSecs.toString().padStart(2, "0")}.${hundredths.toString().padStart(2, "0")}`;
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-lg select-none font-sans p-4">
      <div className="festival-panel p-6 md:p-8 rounded-3xl w-full max-w-2xl border border-white/20 shadow-[0_25px_70px_rgba(0,0,0,0.95)] animate-in fade-in zoom-in-95 duration-200">
        {/* Banner Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-400 text-xs font-extrabold uppercase tracking-widest mb-2">
            <Trophy className="w-3.5 h-3.5 text-pink-400" />
            <span>EVENT COMPLETED</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter text-white font-speed">
            {isWinner ? "VICTORY! 1ST PLACE" : isPodium ? "PODIUM FINISH!" : "RACE FINISHED"}
          </h1>
          <p className="text-sm text-slate-400 font-medium">{telemetry.eventTitle}</p>
        </div>

        {/* Position & Time Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="festival-panel-accent p-4 rounded-xl text-center border border-cyan-400/40">
            <div className="text-[10px] text-cyan-300 font-bold uppercase tracking-widest mb-1">
              FINISHING POSITION
            </div>
            <div className="text-4xl font-black italic text-white font-speed">
              {telemetry.playerPosition}
              <span className="text-lg text-cyan-400 font-bold"> / {telemetry.totalRacers}</span>
            </div>
          </div>

          <div className="festival-panel p-4 rounded-xl text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">
              TOTAL RACE TIME
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {formatTime(telemetry.raceTimeSeconds)}
            </div>
          </div>

          <div className="festival-panel p-4 rounded-xl text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">
              BEST LAP TIME
            </div>
            <div className="text-2xl font-bold font-mono text-amber-300">
              {formatTime(telemetry.bestLapSeconds)}
            </div>
          </div>
        </div>

        {/* Rewards Section */}
        <div className="festival-panel p-4 rounded-xl mb-6 flex flex-wrap items-center justify-around gap-4 border border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                FESTIVAL CREDITS
              </div>
              <div className="text-xl font-black text-amber-400 font-mono">
                +CR {creditsEarned.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-pink-500/20 border border-pink-500/40 text-pink-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                EXPERIENCE XP
              </div>
              <div className="text-xl font-black text-pink-400 font-mono">
                +{xpEarned.toLocaleString()} XP
              </div>
            </div>
          </div>

          {newLevel && (
            <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black tracking-widest uppercase animate-bounce">
              LEVEL UP! LVL {newLevel}
            </div>
          )}
        </div>

        {/* Standings Table (Top 3) */}
        <div className="mb-6">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
            FINAL STANDINGS
          </div>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
            {telemetry.standings.slice(0, 5).map((racer) => (
              <div
                key={racer.id}
                className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-sm font-semibold ${
                  racer.isPlayer
                    ? "bg-cyan-500/20 border border-cyan-400/40 text-white"
                    : "bg-white/5 text-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center font-black font-speed text-base">
                    #{racer.position}
                  </span>
                  <span>{racer.name}</span>
                  <span className="text-xs text-slate-400 font-normal">({racer.carName})</span>
                </div>
                <div className="font-mono text-xs text-slate-300">
                  {racer.finished ? formatTime(racer.finishTime) : "+GAP"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              onRestart();
            }}
            className="py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2 hover:bg-white/10 active:scale-95 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RESTART</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              onGarage();
            }}
            className="py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2 hover:bg-white/10 active:scale-95 transition-all"
          >
            <Home className="w-4 h-4 text-purple-400" />
            <span>GARAGE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              onContinue();
            }}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-[0_4px_20px_rgba(255,0,119,0.4)]"
          >
            <span>CONTINUE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
