// Event Selection Screen for Apex Horizon: Overdrive
// Select between Festival Circuits, Vice City Street Races, Coastal Sprints, and Drift Arenas

import React, { useState } from "react";
import {
  ChevronLeft,
  Trophy,
  Coins,
  Zap,
  ArrowRight,
} from "lucide-react";

import { RACE_EVENTS, type RaceEventDefinition } from "../game/racing/RaceEvents";
import { progression } from "../data/progression";
import { audio } from "../game/audio/SoundEngine";

interface EventSelectorProps {
  onSelectEvent: (event: RaceEventDefinition) => void;
  onBack: () => void;
}

export const EventSelector: React.FC<EventSelectorProps> = ({
  onSelectEvent,
  onBack,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentEvent = RACE_EVENTS[selectedIdx];
  const saveData = progression.getData();

  const handleStart = () => {
    audio.playUiClick();
    onSelectEvent(currentEvent);
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 md:p-8 select-none font-sans overflow-hidden bg-gradient-to-t from-black/90 via-black/40 to-black/80 backdrop-blur-sm">
      {/* 1. TOP HEADER */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            audio.playUiClick();
            onBack();
          }}
          className="festival-panel px-4 py-2 rounded-xl text-sm font-bold text-slate-200 flex items-center gap-2 hover:bg-white/10 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-4 h-4 text-pink-500" />
          <span>BACK</span>
        </button>

        <div className="text-center">
          <span className="text-[10px] text-pink-500 font-extrabold tracking-widest uppercase block">
            HORIZON FESTIVAL ROSTER
          </span>
          <h1 className="text-2xl md:text-4xl font-black italic tracking-tight text-white font-speed">
            SELECT RACING EVENT
          </h1>
        </div>

        {/* Currency Pill */}
        <div className="festival-panel px-4 py-2 rounded-xl flex items-center gap-2 border border-amber-500/30">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="font-mono font-bold text-amber-300 text-sm">
            CR {saveData.credits.toLocaleString()}
          </span>
        </div>
      </div>

      {/* 2. EVENT CARDS HORIZONTAL SCROLLER */}
      <div className="flex items-center gap-4 overflow-x-auto py-4 px-2 no-scrollbar">
        {RACE_EVENTS.map((ev, idx) => {
          const isSelected = idx === selectedIdx;
          const record = saveData.eventRecords[ev.id];
          return (
            <div
              key={ev.id}
              onClick={() => {
                audio.playUiClick();
                setSelectedIdx(idx);
              }}
              className={`cursor-pointer min-w-[280px] md:min-w-[320px] p-5 rounded-2xl transition-all duration-200 flex flex-col justify-between border ${
                isSelected
                  ? "festival-panel-accent scale-105 border-cyan-400 shadow-[0_12px_40px_rgba(0,240,255,0.25)]"
                  : "festival-panel hover:bg-white/10 border-white/10 opacity-75 hover:opacity-100"
              }`}
            >
              <div>
                {/* Badges */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-md bg-pink-500/20 text-pink-300 text-[10px] font-extrabold tracking-widest uppercase border border-pink-400/30">
                    {ev.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {ev.biome}
                  </span>
                </div>

                <h3 className="text-xl font-black italic text-white font-speed mb-2 leading-tight">
                  {ev.title}
                </h3>

                <p className="text-xs text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                  {ev.description}
                </p>
              </div>

              {/* Event Meta */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-slate-400">
                <div className="flex items-center gap-1.5 text-amber-400 font-mono">
                  <Coins className="w-3.5 h-3.5" />
                  <span>+CR {ev.rewards.credits.toLocaleString()}</span>
                </div>

                {record && (
                  <div className="flex items-center gap-1 text-cyan-300 text-[10px]">
                    <Trophy className="w-3 h-3" />
                    <span>BEST #{record.bestPosition}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. BOTTOM EVENT DETAIL BAR & LAUNCH BUTTON */}
      <div className="festival-panel p-5 rounded-3xl border border-white/15 flex flex-wrap items-center justify-between gap-4 max-w-4xl mx-auto w-full shadow-2xl">
        <div className="flex items-center gap-6">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              DIFFICULTY
            </div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
              <Zap className="w-3.5 h-3.5 text-pink-400" />
              <span>{currentEvent.difficulty}</span>
            </div>
          </div>

          <div className="h-8 w-[1px] bg-white/10" />

          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              LAPS & OPPONENTS
            </div>
            <div className="text-sm font-bold text-white mt-0.5">
              {currentEvent.laps} LAPS • {currentEvent.opponentCount} OPPONENTS
            </div>
          </div>

          <div className="h-8 w-[1px] bg-white/10 hidden sm:block" />

          <div className="hidden sm:block">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              TIME & WEATHER
            </div>
            <div className="text-sm font-bold text-cyan-300 mt-0.5 uppercase tracking-wide">
              {currentEvent.timeOfDay} // {currentEvent.weather}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white font-extrabold flex items-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-[0_6px_25px_rgba(255,0,119,0.5)]"
        >
          <span>ENTER RACE</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
