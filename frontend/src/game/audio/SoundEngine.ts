// Procedural Web Audio Engine for Apex Horizon
// High-fidelity sound effects and dynamic festival synthwave music without external audio dependencies

export interface AudioSettings {
  masterVolume: number; // 0 to 1
  engineVolume: number; // 0 to 1
  sfxVolume: number;    // 0 to 1
  musicVolume: number;  // 0 to 1
  muted: boolean;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  // Engine synthesizers
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineDistortion: WaveShaperNode | null = null;
  private isEngineRunning = false;

  // Tire squeal synthesizer
  private squealSource: AudioBufferSourceNode | null = null;
  private squealGain: GainNode | null = null;
  private squealFilter: BiquadFilterNode | null = null;

  // Nitro whoosh
  private nitroGain: GainNode | null = null;
  private nitroNoise: AudioBufferSourceNode | null = null;

  // Procedural Music Sequencer
  private musicInterval: number | null = null;
  private isMusicPlaying = false;
  private musicStep = 0;

  private settings: AudioSettings = {
    masterVolume: 0.8,
    engineVolume: 0.75,
    sfxVolume: 0.85,
    musicVolume: 0.5,
    muted: false,
  };

  private prevThrottle = 0;

  constructor() {
    // AudioContext will be initialized on user interaction (PlayCanvas or UI click)
  }

  public init(): void {
    if (this.ctx) return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.settings.muted ? 0 : this.settings.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Category Gains
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(this.settings.engineVolume, this.ctx.currentTime);
      this.engineGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.settings.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.settings.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.initEngineSynthesis();
      this.initTireSqueal();
      this.initNitroSound();
    } catch (e) {
      console.warn("Web Audio API not supported or blocked by browser policy:", e);
    }
  }

  public resume(): void {
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  // ---------------------------------------------------------
  // ENGINE SOUND SYNTHESIS
  // ---------------------------------------------------------
  private initEngineSynthesis(): void {
    if (!this.ctx || !this.engineGain) return;

    // Distortion curve for throaty exhaust growl
    this.engineDistortion = this.ctx.createWaveShaper();
    this.engineDistortion.curve = this.makeDistortionCurve(18) as any;
    this.engineDistortion.oversample = "2x";

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";
    this.engineFilter.frequency.setValueAtTime(450, this.ctx.currentTime);
    this.engineFilter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    // Osc 1: Sawtooth for high end mechanical roar
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = "sawtooth";
    this.engineOsc1.frequency.setValueAtTime(45, this.ctx.currentTime);

    // Osc 2: Triangle slightly detuned for deep rumble
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = "triangle";
    this.engineOsc2.frequency.setValueAtTime(90, this.ctx.currentTime);

    // Sub Osc: Sine wave for chest-thumping low end
    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = "sine";
    this.engineSubOsc.frequency.setValueAtTime(22.5, this.ctx.currentTime);

    const mixGain = this.ctx.createGain();
    mixGain.gain.setValueAtTime(0.25, this.ctx.currentTime);

    this.engineOsc1.connect(mixGain);
    this.engineOsc2.connect(mixGain);
    this.engineSubOsc.connect(mixGain);

    mixGain.connect(this.engineDistortion);
    this.engineDistortion.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSubOsc.start();
    this.isEngineRunning = true;
  }

  public updateEngine(rpm: number, throttle: number, isNitro: boolean): void {
    if (!this.ctx || !this.isEngineRunning || !this.engineOsc1 || !this.engineOsc2 || !this.engineSubOsc || !this.engineFilter) {
      return;
    }

    const t = this.ctx.currentTime;
    // Map RPM (800 - 8500) to audio frequency
    const normalizedRpm = Math.max(0, Math.min(1, (rpm - 800) / 7700));
    const baseFreq = 38 + normalizedRpm * 195;

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, t, 0.04);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, t, 0.04);
    this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, t, 0.04);

    // Filter opens with throttle and RPM
    const cutoff = 380 + throttle * 1200 + normalizedRpm * 1600 + (isNitro ? 600 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, t, 0.05);

    // Check for throttle release blow-off valve flutter
    if (this.prevThrottle > 0.7 && throttle < 0.2 && rpm > 4000) {
      this.playTurboBlowOff();
    }
    this.prevThrottle = throttle;
  }

  private playTurboBlowOff(): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.28;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(3200, t);
    filter.Q.setValueAtTime(4, t);
    filter.frequency.exponentialRampToValueAtTime(1400, t + 0.25);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
  }

  // ---------------------------------------------------------
  // TIRE SQUEAL / DRIFT NOISE
  // ---------------------------------------------------------
  private initTireSqueal(): void {
    if (!this.ctx || !this.sfxGain) return;

    // Continuous loop of shaped white noise
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.squealSource = this.ctx.createBufferSource();
    this.squealSource.buffer = buffer;
    this.squealSource.loop = true;

    this.squealFilter = this.ctx.createBiquadFilter();
    this.squealFilter.type = "bandpass";
    this.squealFilter.frequency.setValueAtTime(1800, this.ctx.currentTime);
    this.squealFilter.Q.setValueAtTime(6.0, this.ctx.currentTime);

    this.squealGain = this.ctx.createGain();
    this.squealGain.gain.setValueAtTime(0, this.ctx.currentTime);

    this.squealSource.connect(this.squealFilter);
    this.squealFilter.connect(this.squealGain);
    this.squealGain.connect(this.sfxGain);

    this.squealSource.start();
  }

  public updateTireSqueal(slipIntensity: number): void {
    if (!this.ctx || !this.squealGain || !this.squealFilter) return;

    const t = this.ctx.currentTime;
    const clampedSlip = Math.max(0, Math.min(1, slipIntensity));
    const targetGain = clampedSlip > 0.15 ? clampedSlip * 0.45 : 0;
    this.squealGain.gain.setTargetAtTime(targetGain, t, 0.04);

    const freq = 1400 + clampedSlip * 800;
    this.squealFilter.frequency.setTargetAtTime(freq, t, 0.05);
  }

  // ---------------------------------------------------------
  // NITRO SOUND
  // ---------------------------------------------------------
  private initNitroSound(): void {
    if (!this.ctx || !this.sfxGain) return;

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.nitroNoise = this.ctx.createBufferSource();
    this.nitroNoise.buffer = buffer;
    this.nitroNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.setValueAtTime(0, this.ctx.currentTime);

    this.nitroNoise.connect(filter);
    filter.connect(this.nitroGain);
    this.nitroGain.connect(this.sfxGain);

    this.nitroNoise.start();
  }

  public updateNitro(active: boolean): void {
    if (!this.ctx || !this.nitroGain) return;
    const t = this.ctx.currentTime;
    this.nitroGain.gain.setTargetAtTime(active ? 0.4 : 0, t, 0.08);
  }

  // ---------------------------------------------------------
  // EVENT SOUND EFFECTS
  // ---------------------------------------------------------
  public playCountdownBeep(isFinal: boolean): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isFinal ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isFinal ? 1320 : 660, t);
    if (isFinal) {
      osc.frequency.exponentialRampToValueAtTime(1760, t + 0.2);
    }

    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (isFinal ? 0.45 : 0.22));

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + (isFinal ? 0.5 : 0.25));
  }

  public playCheckpointPass(): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc2.type = "triangle";

    osc1.frequency.setValueAtTime(880, t);
    osc1.frequency.exponentialRampToValueAtTime(1760, t + 0.15);

    osc2.frequency.setValueAtTime(1320, t);
    osc2.frequency.exponentialRampToValueAtTime(2640, t + 0.18);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.25);
    osc2.stop(t + 0.25);
  }

  public playCollision(intensity = 0.5): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.12));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(280, t);

    const gain = this.ctx.createGain();
    const vol = Math.max(0.1, Math.min(0.65, intensity * 0.65));
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
  }

  public playFinishFanfare(): void {
    if (!this.ctx || !this.sfxGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playRampLaunch(): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(560, t + 0.35);

    gain.gain.setValueAtTime(0.45, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.5);
  }

  public playBoostPad(): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(1760, t + 0.25);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  public playSpeedTrap(): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(1760, t);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(3520, t);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.2);
    osc2.stop(t + 0.2);
  }

  public playUiClick(): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1100, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.05);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.06);
  }

  public playUiHover(): void {
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(720, t);

    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.04);
  }

  // ---------------------------------------------------------
  // PROCEDURAL SYNTHWAVE FESTIVAL SOUNDTRACK
  // ---------------------------------------------------------
  public startMusic(): void {
    if (this.isMusicPlaying || !this.ctx) return;
    this.isMusicPlaying = true;
    this.musicStep = 0;

    // 126 BPM 16th-note step sequencer
    const stepDurationMs = (60 / 126 / 4) * 1000;
    this.musicInterval = window.setInterval(() => {
      this.tickMusicStep();
    }, stepDurationMs);
  }

  public stopMusic(): void {
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.isMusicPlaying = false;
  }

  private tickMusicStep(): void {
    if (!this.ctx || !this.musicGain || !this.isMusicPlaying) return;

    const t = this.ctx.currentTime;
    const step = this.musicStep % 16;
    this.musicStep++;

    // Four on the floor kick (steps 0, 4, 8, 12)
    if (step % 4 === 0) {
      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();

      kickOsc.frequency.setValueAtTime(140, t);
      kickOsc.frequency.exponentialRampToValueAtTime(36, t + 0.08);

      kickGain.gain.setValueAtTime(0.45, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      kickOsc.connect(kickGain);
      kickGain.connect(this.musicGain);

      kickOsc.start(t);
      kickOsc.stop(t + 0.14);
    }

    // Hi-hat on offbeats (steps 2, 6, 10, 14)
    if (step % 4 === 2) {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }

      const hatSource = this.ctx.createBufferSource();
      hatSource.buffer = buffer;

      const hatFilter = this.ctx.createBiquadFilter();
      hatFilter.type = "highpass";
      hatFilter.frequency.setValueAtTime(6500, t);

      const hatGain = this.ctx.createGain();
      hatGain.gain.setValueAtTime(0.12, t);
      hatGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      hatSource.connect(hatFilter);
      hatFilter.connect(hatGain);
      hatGain.connect(this.musicGain);

      hatSource.start(t);
    }

    // Driving Synthwave Bassline (A minor -> F -> G -> Em)
    const chords = [55, 55, 43.65, 43.65, 49, 49, 41.2, 41.2]; // A1, F1, G1, E1
    const chordIndex = Math.floor((this.musicStep / 16) % chords.length);
    const bassFreq = chords[chordIndex] * (step % 2 === 0 ? 1 : 2);

    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    const bassFilter = this.ctx.createBiquadFilter();

    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(bassFreq, t);

    bassFilter.type = "lowpass";
    bassFilter.frequency.setValueAtTime(750, t);
    bassFilter.Q.setValueAtTime(3.5, t);

    bassGain.gain.setValueAtTime(0.18, t);
    bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.musicGain);

    bassOsc.start(t);
    bassOsc.stop(t + 0.11);
  }

  // ---------------------------------------------------------
  // SETTINGS & VOLUME CONTROLS
  // ---------------------------------------------------------
  public setSettings(settings: Partial<AudioSettings>): void {
    this.settings = { ...this.settings, ...settings };
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.settings.muted ? 0 : this.settings.masterVolume, t, 0.05);
    }
    if (this.engineGain) {
      this.engineGain.gain.setTargetAtTime(this.settings.engineVolume, t, 0.05);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, t, 0.05);
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.settings.musicVolume, t, 0.05);
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private makeDistortionCurve(amount: number): Float32Array {
    const k = amount;
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }
}

// Global singleton instance
export const audio = new SoundEngine();
