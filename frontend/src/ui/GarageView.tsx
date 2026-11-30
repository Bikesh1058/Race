// AAA 3D Vehicle Garage & Customization Center for Apex Horizon: Overdrive
// Vehicle Showroom, Paint Shop, Performance Tuning, and Vehicle Purchase

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Zap,
  Shield,
  Flame,
  Wrench,
  Palette,
  Coins,
  ArrowRight,
  Lock,
  Check,
  Sparkles,
} from "lucide-react";

import {
  VEHICLE_ROSTER,
  type CarModelDefinition,
  type VehicleCustomization,
  type VehiclePerformanceUpgrades,
  calculateUpgradedStats,
} from "../game/vehicles/VehicleRoster";
import { progression } from "../data/progression";
import { audio } from "../game/audio/SoundEngine";

interface GarageViewProps {
  initialCarId: string;
  onSelectCar: (car: CarModelDefinition) => void;
  onUpdatePaint: (color: string, finish: VehicleCustomization["finish"]) => void;
  onUpdateUpgrades: (upgrades: VehiclePerformanceUpgrades) => void;
  onStartEventSelect: () => void;
  onBackToMenu: () => void;
}

const COLOR_PALETTE = [
  { name: "Electric Cyan", hex: "#00e5ff" },
  { name: "Velocity Red", hex: "#ff1834" },
  { name: "Neon Purple", hex: "#8a00ff" },
  { name: "Amber Gold", hex: "#ffb700" },
  { name: "Synth Pink", hex: "#ff0077" },
  { name: "Racing Lime", hex: "#22c55e" },
  { name: "Ultra White", hex: "#f8fafc" },
  { name: "Phantom Black", hex: "#0a0c10" },
  { name: "Deep Navy", hex: "#0033aa" },
  { name: "Sunset Orange", hex: "#ff5500" },
];

const FINISH_TYPES: Array<VehicleCustomization["finish"]> = [
  "gloss",
  "metallic",
  "matte",
  "chrome",
  "iridescent",
];

export const GarageView: React.FC<GarageViewProps> = ({
  initialCarId,
  onSelectCar,
  onUpdatePaint,
  onUpdateUpgrades,
  onStartEventSelect,
  onBackToMenu,
}) => {
  const [activeTab, setActiveTab] = useState<"specs" | "paint" | "upgrades">("specs");

  // Find initial car index
  const initialIndex = Math.max(
    0,
    VEHICLE_ROSTER.findIndex((c) => c.id === initialCarId)
  );
  const [carIndex, setCarIndex] = useState(initialIndex);
  const currentCar = VEHICLE_ROSTER[carIndex];

  // Progression state
  const [saveData, setSaveData] = useState(() => progression.getData());

  const isUnlocked = saveData.unlockedCarIds.includes(currentCar.id);
  const isSelected = saveData.selectedCarId === currentCar.id;

  const currentCustom = progression.getCarCustomization(currentCar.id);
  const currentUpgrades = progression.getCarUpgrades(currentCar.id);
  const upgradedStats = calculateUpgradedStats(currentCar, currentUpgrades);

  const handleCarChange = (direction: -1 | 1) => {
    audio.playUiClick();
    const newIdx = (carIndex + direction + VEHICLE_ROSTER.length) % VEHICLE_ROSTER.length;
    setCarIndex(newIdx);
    const nextCar = VEHICLE_ROSTER[newIdx];
    onSelectCar(nextCar);
  };

  const handleColorChange = (hex: string) => {
    audio.playUiClick();
    progression.setCarCustomization(currentCar.id, {
      ...currentCustom,
      color: hex,
    });
    setSaveData(progression.getData());
    onUpdatePaint(hex, currentCustom.finish);
  };

  const handleFinishChange = (finish: VehicleCustomization["finish"]) => {
    audio.playUiClick();
    progression.setCarCustomization(currentCar.id, {
      ...currentCustom,
      finish,
    });
    setSaveData(progression.getData());
    onUpdatePaint(currentCustom.color, finish);
  };

  const handleUpgradePart = (part: keyof VehiclePerformanceUpgrades, cost: number) => {
    audio.playUiClick();
    const success = progression.upgradePart(currentCar.id, part, cost);
    if (success) {
      setSaveData(progression.getData());
      onUpdateUpgrades(progression.getCarUpgrades(currentCar.id));
    }
  };

  const handleBuyCar = () => {
    audio.playUiClick();
    const success = progression.unlockVehicle(currentCar.id, currentCar.price);
    if (success) {
      progression.setSelectedCar(currentCar.id);
      setSaveData(progression.getData());
      onSelectCar(currentCar);
    }
  };

  const handleSelectCar = () => {
    audio.playUiClick();
    progression.setSelectedCar(currentCar.id);
    setSaveData(progression.getData());
    onSelectCar(currentCar);
  };

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 md:p-6 select-none font-sans overflow-hidden">
      {/* 1. TOP HEADER: BACK BUTTON & PLAYER CURRENCY BAR */}
      <div className="flex items-center justify-between pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            audio.playUiClick();
            onBackToMenu();
          }}
          className="festival-panel px-4 py-2 rounded-xl text-sm font-bold text-slate-200 flex items-center gap-2 hover:bg-white/10 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-4 h-4 text-pink-500" />
          <span>MAIN MENU</span>
        </button>

        {/* Currency & Level Pill */}
        <div className="flex items-center gap-3">
          <div className="festival-panel px-4 py-2 rounded-xl flex items-center gap-2.5 border border-amber-500/30">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-bold text-amber-300 text-sm">
              CR {saveData.credits.toLocaleString()}
            </span>
          </div>

          <div className="festival-panel px-4 py-2 rounded-xl flex items-center gap-2 border border-pink-500/30">
            <span className="text-[10px] text-pink-400 font-extrabold tracking-widest uppercase">
              LVL {saveData.playerLevel}
            </span>
          </div>
        </div>
      </div>

      {/* 2. CAR NAVIGATION ARROWS (Center Screen Left & Right) */}
      <div className="flex items-center justify-between w-full pointer-events-auto px-2">
        <button
          type="button"
          onClick={() => handleCarChange(-1)}
          className="festival-panel p-3.5 rounded-full text-white hover:text-cyan-400 active:scale-90 transition-all shadow-xl hover:bg-cyan-500/20 border border-white/20"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => handleCarChange(1)}
          className="festival-panel p-3.5 rounded-full text-white hover:text-cyan-400 active:scale-90 transition-all shadow-xl hover:bg-cyan-500/20 border border-white/20"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* 3. BOTTOM PANEL: VEHICLE DETAILS, TABS (SPECS / PAINT / UPGRADES) */}
      <div className="pointer-events-auto w-full max-w-4xl mx-auto festival-panel p-5 md:p-6 rounded-3xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Car Name, Tier & Select Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold tracking-widest uppercase border border-cyan-400/30">
                {currentCar.category}
              </span>
              <span className="text-xs text-slate-400 tracking-wider font-semibold">
                {currentCar.brand}
              </span>
            </div>
            <h2 className="text-2xl md:text-4xl font-black italic tracking-tight text-white font-speed">
              {currentCar.name}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {isUnlocked ? (
              <button
                type="button"
                onClick={isSelected ? onStartEventSelect : handleSelectCar}
                className={`py-3 px-6 rounded-xl font-bold flex items-center gap-2 active:scale-95 transition-all shadow-lg ${
                  isSelected
                    ? "bg-gradient-to-r from-pink-600 to-rose-500 text-white shadow-pink-500/30 hover:brightness-110"
                    : "bg-white/10 text-slate-200 hover:bg-white/20 border border-white/20"
                }`}
              >
                {isSelected ? (
                  <>
                    <span>SELECT EVENT</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 text-cyan-400" />
                    <span>EQUIP VEHICLE</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled={saveData.credits < currentCar.price}
                onClick={handleBuyCar}
                className={`py-3 px-6 rounded-xl font-bold flex items-center gap-2 active:scale-95 transition-all shadow-lg ${
                  saveData.credits >= currentCar.price
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110"
                    : "bg-white/5 text-slate-500 cursor-not-allowed border border-white/5"
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>BUY FOR CR {currentCar.price.toLocaleString()}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher: Specs / Paint / Upgrades */}
        <div className="flex items-center gap-2 my-4">
          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              setActiveTab("specs");
            }}
            className={`py-2 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${
              activeTab === "specs"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            PERFORMANCE SPECS
          </button>
          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              setActiveTab("paint");
            }}
            className={`py-2 px-4 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 transition-all ${
              activeTab === "paint"
                ? "bg-pink-500/20 text-pink-300 border border-pink-400/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            PAINT & FINISH
          </button>
          <button
            type="button"
            onClick={() => {
              audio.playUiClick();
              setActiveTab("upgrades");
            }}
            className={`py-2 px-4 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 transition-all ${
              activeTab === "upgrades"
                ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            TUNING & UPGRADES
          </button>
        </div>

        {/* TAB 1: PERFORMANCE SPECS */}
        {activeTab === "specs" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Gauge className="w-3 h-3 text-cyan-400" /> TOP SPEED
              </div>
              <div className="text-xl font-black text-white font-speed">
                {upgradedStats.topSpeedKmh} <span className="text-xs font-normal text-slate-400">KM/H</span>
              </div>
            </div>

            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" /> ACCELERATION
              </div>
              <div className="text-xl font-black text-amber-300 font-speed">
                {upgradedStats.acceleration} <span className="text-xs font-normal text-slate-400">/ 10</span>
              </div>
            </div>

            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Shield className="w-3 h-3 text-emerald-400" /> HANDLING
              </div>
              <div className="text-xl font-black text-emerald-300 font-speed">
                {upgradedStats.handling} <span className="text-xs font-normal text-slate-400">/ 10</span>
              </div>
            </div>

            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Shield className="w-3 h-3 text-rose-400" /> BRAKING
              </div>
              <div className="text-xl font-black text-rose-300 font-speed">
                {upgradedStats.braking} <span className="text-xs font-normal text-slate-400">/ 10</span>
              </div>
            </div>

            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Flame className="w-3 h-3 text-purple-400" /> DRIFT
              </div>
              <div className="text-xl font-black text-purple-300 font-speed">
                {upgradedStats.driftCapability} <span className="text-xs font-normal text-slate-400">/ 10</span>
              </div>
            </div>

            <div className="festival-panel p-3 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-400" /> NITRO
              </div>
              <div className="text-xl font-black text-sky-300 font-speed">
                {upgradedStats.nitroBoost} <span className="text-xs font-normal text-slate-400">/ 10</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAINT & FINISH */}
        {activeTab === "paint" && (
          <div className="flex flex-col gap-4">
            {/* Color Swatches */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">
                BODY COLOR
              </span>
              <div className="flex flex-wrap gap-2.5">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorChange(c.hex)}
                    title={c.name}
                    className={`w-9 h-9 rounded-full transition-transform active:scale-90 border-2 ${
                      currentCustom.color.toLowerCase() === c.hex.toLowerCase()
                        ? "border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.7)]"
                        : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Finish Selector */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">
                SURFACE FINISH
              </span>
              <div className="flex flex-wrap gap-2">
                {FINISH_TYPES.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => handleFinishChange(f)}
                    className={`py-1.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                      currentCustom.finish === f
                        ? "bg-pink-500 text-white shadow-[0_0_12px_rgba(255,0,119,0.5)]"
                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PERFORMANCE TUNING UPGRADES */}
        {activeTab === "upgrades" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { id: "engineStage", name: "RACE ENGINE", stage: currentUpgrades.engineStage, cost: 7500 },
              { id: "turboStage", name: "TWIN TURBO", stage: currentUpgrades.turboStage, cost: 9500 },
              { id: "tireStage", name: "SEMI-SLICK TIRES", stage: currentUpgrades.tireStage, cost: 5000 },
              { id: "brakesStage", name: "CARBON BRAKES", stage: currentUpgrades.brakesStage, cost: 6000 },
              { id: "nitroStage", name: "NITRO CHARGER", stage: currentUpgrades.nitroStage, cost: 8000 },
            ].map((part) => {
              const isMax = part.stage >= 3;
              const canAfford = saveData.credits >= part.cost;
              return (
                <div key={part.id} className="festival-panel p-3 rounded-xl flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                      {part.name}
                    </div>
                    <div className="text-sm font-bold text-white mb-2">
                      STAGE {part.stage} / 3
                    </div>
                    {/* Stage Pips */}
                    <div className="flex gap-1 mb-3">
                      {[1, 2, 3].map((s) => (
                        <div
                          key={s}
                          className={`h-1.5 flex-1 rounded-full ${
                            part.stage >= s ? "bg-amber-400 shadow-[0_0_8px_#ffb700]" : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isMax || !canAfford}
                    onClick={() => handleUpgradePart(part.id as any, part.cost)}
                    className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                      isMax
                        ? "bg-emerald-500/20 text-emerald-300 cursor-default"
                        : canAfford
                        ? "bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-95"
                        : "bg-white/5 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    {isMax ? "MAXED" : `CR ${part.cost.toLocaleString()}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
