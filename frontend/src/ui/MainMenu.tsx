// AAA Opening Screen & Main Menu for Apex Horizon: Overdrive
// Combining Forza Horizon Festival vibrancy with GTA VI urban street aesthetics

import React from "react";
import {
  Play,
  Compass,
  Home,
  Sliders,
  Coins,
  Award,
  Globe,
  Sparkles,
  Zap,
} from "lucide-react";

import { progression } from "../data/progression";
import { audio } from "../game/audio/SoundEngine";

interface MainMenuProps {
  onQuickPlay: () => void;
  onOpenGarage: () => void;
  onOpenEvents: () => void;
  onOpenFreeRoam: () => void;
  onOpenSettings: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onQuickPlay,
  onOpenGarage,
  onOpenEvents,
  onOpenFreeRoam,
  onOpenSettings,
}) => {
  const saveData = progression.getData();

  const handleAction = (cb: () => void) => {
    audio.playUiClick();
    cb();
  };

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10 select-none font-sans overflow-hidden">
      {/* 1. TOP HEADER: FESTIVAL IDENTITY & PLAYER PROGRESSION STATUS */}
      <div className="flex items-center justify-between pointer-events-auto">
        {/* Brand Micro-Tag */}
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-cyan-400 drop-shadow">
            APEX HORIZON // SEASON 01
          </span>
        </div>

        {/* Player Profile & Economy Bar */}
        <div className="flex items-center gap-3">
          {/* Level Pill */}
          <div className="festival-panel px-3.5 py-1.5 rounded-xl flex items-center gap-2 border border-pink-500/30">
            <Award className="w-4 h-4 text-pink-400" />
            <div className="text-left">
              <span className="text-[9px] text-pink-300 font-bold uppercase tracking-wider block leading-none">
                LEVEL
              </span>
              <span className="text-sm font-black text-white font-speed leading-none">
                {saveData.playerLevel}
              </span>
            </div>
          </div>

          {/* Credits Pill */}
          <div className="festival-panel px-4 py-1.5 rounded-xl flex items-center gap-2.5 border border-amber-500/30 shadow-[0_4px_18px_rgba(255,183,0,0.15)]">
            <Coins className="w-4 h-4 text-amber-400" />
            <div className="text-left">
              <span className="text-[9px] text-amber-300 font-bold uppercase tracking-wider block leading-none">
                CREDITS
              </span>
              <span className="text-sm font-black text-white font-mono leading-none">
                CR {saveData.credits.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CENTER-LEFT: MAJESTIC LOGO & NAVIGATION MENU */}
      <div className="pointer-events-auto max-w-xl my-auto">
        {/* Original Game Logo */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 border border-white/15 text-slate-300 text-[10px] font-extrabold uppercase tracking-widest mb-3 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>FESTIVAL & URBAN STREET RACING</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300 font-speed drop-shadow-[0_8px_25px_rgba(0,0,0,0.9)] leading-none">
            APEX HORIZON
          </h1>

          <div className="flex items-center gap-3 mt-1.5">
            <div className="h-[2px] w-12 bg-pink-500" />
            <span className="text-xl sm:text-2xl font-black italic tracking-widest text-pink-500 font-speed drop-shadow-[0_0_15px_#ff0077]">
              OVERDRIVE
            </span>
            <div className="h-[2px] flex-1 bg-gradient-to-r from-pink-500/80 to-transparent" />
          </div>
        </div>

        {/* Menu Navigation Buttons */}
        <div className="flex flex-col gap-3 max-w-sm">
          {/* Continue / Quick Race Button */}
          <button
            type="button"
            onClick={() => handleAction(onQuickPlay)}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white font-black text-base italic tracking-wider flex items-center justify-between hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_8px_30px_rgba(255,0,119,0.5)] group"
          >
            <div className="flex items-center gap-3">
              <Play className="w-5 h-5 fill-current text-white group-hover:scale-110 transition-transform" />
              <span>ENTER FESTIVAL</span>
            </div>
            <Zap className="w-4 h-4 text-amber-200 animate-pulse" />
          </button>

          {/* Autoshow & Garage */}
          <button
            type="button"
            onClick={() => handleAction(onOpenGarage)}
            className="festival-panel w-full py-3.5 px-6 rounded-2xl text-slate-200 font-bold text-sm tracking-wide flex items-center gap-3 hover:bg-white/10 hover:text-cyan-300 border border-white/10 active:scale-[0.98] transition-all"
          >
            <Home className="w-4 h-4 text-cyan-400" />
            <span>AUTOSHOW & GARAGE</span>
          </button>

          {/* Race Events Selector */}
          <button
            type="button"
            onClick={() => handleAction(onOpenEvents)}
            className="festival-panel w-full py-3.5 px-6 rounded-2xl text-slate-200 font-bold text-sm tracking-wide flex items-center gap-3 hover:bg-white/10 hover:text-pink-300 border border-white/10 active:scale-[0.98] transition-all"
          >
            <Compass className="w-4 h-4 text-pink-400" />
            <span>EVENT CATALOG</span>
          </button>

          {/* Free Roam */}
          <button
            type="button"
            onClick={() => handleAction(onOpenFreeRoam)}
            className="festival-panel w-full py-3.5 px-6 rounded-2xl text-slate-200 font-bold text-sm tracking-wide flex items-center gap-3 hover:bg-white/10 hover:text-emerald-300 border border-white/10 active:scale-[0.98] transition-all"
          >
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>OPEN WORLD FREE ROAM</span>
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={() => handleAction(onOpenSettings)}
            className="festival-panel w-full py-3 px-6 rounded-2xl text-slate-400 font-bold text-xs uppercase tracking-wider flex items-center gap-3 hover:bg-white/10 hover:text-white border border-white/5 active:scale-[0.98] transition-all"
          >
            <Sliders className="w-4 h-4 text-slate-400" />
            <span>SETTINGS & AUDIO</span>
          </button>
        </div>
      </div>

      {/* 3. BOTTOM FOOTER: CONTROLS & ENGINE BADGE */}
      <div className="flex items-end justify-between pointer-events-auto text-[11px] text-slate-400 font-semibold">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
            <b className="text-white">WASD / ARROWS</b> DRIVE
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-cyan-300">
            <b className="text-white">SPACE</b> DRIFT
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-pink-300">
            <b className="text-white">SHIFT</b> NITRO
          </span>
        </div>

        <div className="text-right text-[10px] text-slate-500 uppercase tracking-widest hidden sm:block">
          PLAYCANVAS 3D ENGINE • WEBGPU ACCELERATED
        </div>
      </div>
    </div>
  );
};
