// Pause Menu Modal for Apex Horizon
// Allows players to resume, restart, open settings, or return to garage/menu

import React from "react";
import { Play, RotateCcw, Compass, Settings, Home } from "lucide-react";
import { audio } from "../game/audio/SoundEngine";

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onEventSelect: () => void;
  onGarage: () => void;
  onSettings: () => void;
  onMainMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestart,
  onEventSelect,
  onGarage,
  onSettings,
  onMainMenu,
}) => {
  const handleClick = (action: () => void) => {
    audio.playUiClick();
    action();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md select-none font-sans">
      <div className="festival-panel p-8 rounded-2xl w-full max-w-md border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-150">
        <div className="mb-6 text-center">
          <span className="text-[11px] font-extrabold tracking-widest text-pink-500 uppercase">
            RACE PAUSED
          </span>
          <h2 className="text-3xl font-black italic tracking-tight text-white font-speed mt-1">
            APEX HORIZON
          </h2>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => handleClick(onResume)}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold flex items-center justify-center gap-2.5 hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(255,0,119,0.4)]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>RESUME RACE (ESC)</span>
          </button>

          <button
            type="button"
            onClick={() => handleClick(onRestart)}
            className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2.5 hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RESTART EVENT</span>
          </button>

          <button
            type="button"
            onClick={() => handleClick(onEventSelect)}
            className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2.5 hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <Compass className="w-4 h-4 text-amber-400" />
            <span>CHANGE EVENT</span>
          </button>

          <button
            type="button"
            onClick={() => handleClick(onGarage)}
            className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2.5 hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <Home className="w-4 h-4 text-purple-400" />
            <span>RETURN TO GARAGE</span>
          </button>

          <button
            type="button"
            onClick={() => handleClick(onSettings)}
            className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold flex items-center justify-center gap-2.5 hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>SETTINGS & AUDIO</span>
          </button>

          <div className="h-[1px] bg-white/10 my-1" />

          <button
            type="button"
            onClick={() => handleClick(onMainMenu)}
            className="w-full py-2.5 px-4 rounded-xl text-xs text-slate-400 font-bold hover:text-rose-400 transition-colors uppercase tracking-wider"
          >
            QUIT TO MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
