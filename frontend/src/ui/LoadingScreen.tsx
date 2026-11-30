// High-Performance AAA Loading Screen for Apex Horizon: Overdrive

import React from "react";
import { Sparkles, AlertCircle } from "lucide-react";

interface LoadingScreenProps {
  progress: number;
  status: string;
  error?: string | null;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progress,
  status,
  error,
}) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#060709] select-none font-sans p-6">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-600/10 via-cyan-600/5 to-transparent pointer-events-none" />

      <div className="relative z-10 w-full max-w-md text-center">
        {/* Brand Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-extrabold uppercase tracking-widest text-cyan-400 mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>FESTIVAL & URBAN STREET RACING</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white font-speed mb-1 drop-shadow">
          APEX HORIZON
        </h1>
        <div className="text-xs font-black uppercase tracking-[0.3em] text-pink-500 mb-8">
          OVERDRIVE
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-900 border border-white/10 overflow-hidden p-[1px] mb-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-500 via-rose-400 to-cyan-400 shadow-[0_0_15px_rgba(255,0,119,0.8)] transition-all duration-300"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>

        {/* Status text */}
        <div className="flex justify-between items-center text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span className="truncate max-w-[280px]">{status}</span>
          <span className="font-mono text-cyan-400 font-bold">{Math.round(progress)}%</span>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2.5 text-left">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingScreen;
