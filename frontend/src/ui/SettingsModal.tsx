// Settings & Audio Configuration Modal for Apex Horizon
// Sliders for Audio categories, Speed Units, and Controls Overview

import React, { useState } from "react";
import { Volume2, VolumeX, X, Sliders, RefreshCw } from "lucide-react";
import { audio, type AudioSettings } from "../game/audio/SoundEngine";
import { progression } from "../data/progression";

interface SettingsModalProps {
  onClose: () => void;
  useMph: boolean;
  onToggleSpeedUnit: (val: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  useMph,
  onToggleSpeedUnit,
}) => {
  const [settings, setSettings] = useState<AudioSettings>(() => audio.getSettings());

  const handleSliderChange = (key: keyof AudioSettings, val: number) => {
    const updated = { ...settings, [key]: val };
    setSettings(updated);
    audio.setSettings(updated);
    progression.updateAudioSettings(updated);
  };

  const handleMuteToggle = () => {
    audio.playUiClick();
    const updated = { ...settings, muted: !settings.muted };
    setSettings(updated);
    audio.setSettings(updated);
    progression.updateAudioSettings(updated);
  };

  const handleResetSave = () => {
    if (window.confirm("Are you sure you want to reset all player progress and return to default?")) {
      audio.playUiClick();
      progression.resetProgression();
      window.location.reload();
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md select-none font-sans p-4">
      <div className="festival-panel p-6 md:p-8 rounded-3xl w-full max-w-lg border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold tracking-tight text-white uppercase">
              SETTINGS & AUDIO
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio Volume Controls */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              AUDIO MUTE
            </span>
            <button
              type="button"
              onClick={handleMuteToggle}
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all ${
                settings.muted ? "bg-rose-500/20 text-rose-300 border border-rose-400/40" : "bg-white/10 text-white"
              }`}
            >
              {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{settings.muted ? "MUTED" : "UNMUTED"}</span>
            </button>
          </div>

          {/* Master Volume */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>MASTER VOLUME</span>
              <span className="font-mono">{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.masterVolume}
              onChange={(e) => handleSliderChange("masterVolume", parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-white/10 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Engine Roar Volume */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>ENGINE EXHAUST ROAR</span>
              <span className="font-mono">{Math.round(settings.engineVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.engineVolume}
              onChange={(e) => handleSliderChange("engineVolume", parseFloat(e.target.value))}
              className="w-full accent-pink-500 bg-white/10 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sound Effects Volume */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>TIRE DRIFT & CRASH SFX</span>
              <span className="font-mono">{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              onChange={(e) => handleSliderChange("sfxVolume", parseFloat(e.target.value))}
              className="w-full accent-amber-400 bg-white/10 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Festival Synthwave Music */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>FESTIVAL SYNTHWAVE SOUNDTRACK</span>
              <span className="font-mono">{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.musicVolume}
              onChange={(e) => handleSliderChange("musicVolume", parseFloat(e.target.value))}
              className="w-full accent-purple-400 bg-white/10 h-1.5 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Speedometer Unit Toggle */}
        <div className="pt-4 border-t border-white/10 mb-6 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            SPEED UNITS
          </span>
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                audio.playUiClick();
                onToggleSpeedUnit(false);
              }}
              className={`py-1 px-3 rounded-lg text-xs font-bold uppercase transition-all ${
                !useMph ? "bg-cyan-500 text-slate-950 font-black shadow" : "text-slate-400"
              }`}
            >
              KM/H
            </button>
            <button
              type="button"
              onClick={() => {
                audio.playUiClick();
                onToggleSpeedUnit(true);
              }}
              className={`py-1 px-3 rounded-lg text-xs font-bold uppercase transition-all ${
                useMph ? "bg-cyan-500 text-slate-950 font-black shadow" : "text-slate-400"
              }`}
            >
              MPH
            </button>
          </div>
        </div>

        {/* Controls Reference */}
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 mb-6 text-xs text-slate-300 flex flex-col gap-1.5">
          <div className="font-bold text-white uppercase text-[10px] tracking-wider mb-0.5">
            CONTROLS QUICK REFERENCE
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Drive / Reverse</span>
            <span className="font-bold text-slate-200">W / S or Up / Down</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Steering</span>
            <span className="font-bold text-slate-200">A / D or Left / Right</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Handbrake / Drift Slide</span>
            <span className="font-bold text-cyan-300">SPACEBAR</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Nitro Overdrive Boost</span>
            <span className="font-bold text-cyan-300">SHIFT</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Switch Camera View</span>
            <span className="font-bold text-slate-200">C</span>
          </div>
        </div>

        {/* Reset Save Button */}
        <button
          type="button"
          onClick={handleResetSave}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 flex items-center justify-center gap-2 transition-colors uppercase tracking-wider"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>RESET PROGRESSION SAVE</span>
        </button>
      </div>
    </div>
  );
};
