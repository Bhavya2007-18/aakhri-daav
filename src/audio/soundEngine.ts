/**
 * Procedural Web Audio sound engine for AAKHRI DAAV.
 * Phase 4 upgrades:
 * - Low-HP dynamic heartbeat (accelerates with psychological pressure)
 * - Tension-reactive room ambience + audible opponent breathing
 * - Pre-shot silence ducking for dramatic contrast
 * - Distinct shell-specific foley (live, double-damage bass, poison hiss, delayed fuse, shield clang)
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientStarted = false;
  private muted = false;
  private volume = 0.65;

  private heartbeatTimer: number | null = null;
  private breathTimer: number | null = null;
  private currentPressure = 20;
  private heartbeatActive = false;
  private breathingActive = false;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.5);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.ambientStarted) {
      this.startAmbience();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMasterGain();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.volume > 0 && this.muted) this.muted = false;
    this.syncMasterGain();
  }

  /** Modulates room tension, low-HP heartbeat, and audible opponent breathing from GameState. */
  public syncTension(pressure: number, playerHp: number, dealerHp: number, isPlaying: boolean): void {
    this.currentPressure = pressure;

    if (this.ctx && this.droneFilter) {
      const targetCutoff = 95 + (pressure / 100) * 145;
      this.droneFilter.frequency.setTargetAtTime(targetCutoff, this.ctx.currentTime, 0.4);
    }

    const wantHeartbeat = isPlaying && (playerHp <= 1 || pressure >= 80);
    if (wantHeartbeat && !this.heartbeatActive) {
      this.heartbeatActive = true;
      this.scheduleHeartbeat();
    } else if (!wantHeartbeat && this.heartbeatActive) {
      this.heartbeatActive = false;
      if (this.heartbeatTimer !== null) {
        clearTimeout(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
    }

    const wantBreathing = isPlaying && (pressure >= 65 || dealerHp <= 1);
    if (wantBreathing && !this.breathingActive) {
      this.breathingActive = true;
      this.scheduleBreath();
    } else if (!wantBreathing && this.breathingActive) {
      this.breathingActive = false;
      if (this.breathTimer !== null) {
        clearTimeout(this.breathTimer);
        this.breathTimer = null;
      }
    }
  }

  /** Brief dramatic silence before critical shots so the blast lands heavier. */
  public duckAmbienceForBeat(durationMs = 240): void {
    if (!this.ctx || !this.ambientGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0.015, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(0.14, now + durationMs / 1000, 0.22);
  }

  private scheduleHeartbeat(): void {
    if (!this.heartbeatActive) return;
    this.playHeartbeatThump();
    const intervalMs = Math.max(520, 960 - this.currentPressure * 3.8);
    this.heartbeatTimer = window.setTimeout(() => this.scheduleHeartbeat(), intervalMs);
  }

  private playHeartbeatThump(): void {
    if (!this.ctx || !this.masterGain || this.muted || document.hidden) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach((offset, beat) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(beat === 0 ? 64 : 52, now + offset);
      osc.frequency.exponentialRampToValueAtTime(30, now + offset + 0.12);
      gain.gain.setValueAtTime(beat === 0 ? 0.24 : 0.15, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  private scheduleBreath(): void {
    if (!this.breathingActive) return;
    this.playOpponentBreath();
    this.breathTimer = window.setTimeout(() => this.scheduleBreath(), 3200 + Math.random() * 1400);
  }

  private playOpponentBreath(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted || document.hidden) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 540;
    filter.Q.value = 2.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.3);
  }

  private syncMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = white * 0.55 + last * 1.4;
    }
    return buffer;
  }

  private startAmbience(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    this.ambientStarted = true;

    const now = this.ctx.currentTime;
    const ambient = this.ctx.createGain();
    ambient.gain.setValueAtTime(0.001, now);
    ambient.gain.exponentialRampToValueAtTime(0.14, now + 1.8);
    ambient.connect(this.masterGain);
    this.ambientGain = ambient;

    const drone = this.ctx.createOscillator();
    drone.type = 'triangle';
    drone.frequency.value = 52;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 110;
    this.droneFilter = droneFilter;
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.28;
    drone.connect(droneFilter).connect(droneGain).connect(ambient);
    drone.start(now);

    const air = this.ctx.createBufferSource();
    air.buffer = this.noiseBuffer;
    air.loop = true;
    const airFilter = this.ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 190;
    airFilter.Q.value = 1.4;
    const fanModGain = this.ctx.createGain();
    fanModGain.gain.value = 0.22;
    const fanLfo = this.ctx.createOscillator();
    fanLfo.type = 'sine';
    fanLfo.frequency.value = 0.72;
    const fanLfoDepth = this.ctx.createGain();
    fanLfoDepth.gain.value = 0.08;
    fanLfo.connect(fanLfoDepth).connect(fanModGain.gain);

    air.connect(airFilter).connect(fanModGain).connect(ambient);
    air.start(now);
    fanLfo.start(now);
  }

  public playUiClick(pitch = 420): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playHover(): void {
    this.playUiClick(280);
  }

  /** Shell-specific shotgun blasts (live, double heavy bass, poison hiss). */
  public playShotLive(variant: 'live' | 'double' | 'poison' = 'live'): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    this.duckAmbienceForBeat(320);
    const now = this.ctx.currentTime;
    const isHeavy = variant === 'double';

    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(isHeavy ? 180 : 145, now);
    thump.frequency.exponentialRampToValueAtTime(isHeavy ? 22 : 28, now + (isHeavy ? 0.52 : 0.34));
    thumpGain.gain.setValueAtTime(isHeavy ? 1.15 : 0.9, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + (isHeavy ? 0.62 : 0.42));
    thump.connect(thumpGain).connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.65);

    const blast = this.ctx.createBufferSource();
    blast.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isHeavy ? 4200 : 3400, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + (isHeavy ? 0.85 : 0.65));
    const blastGain = this.ctx.createGain();
    blastGain.gain.setValueAtTime(isHeavy ? 1.05 : 0.92, now);
    blastGain.gain.exponentialRampToValueAtTime(0.001, now + (isHeavy ? 0.9 : 0.72));
    blast.connect(filter).connect(blastGain).connect(this.masterGain);
    blast.start(now);
    blast.stop(now + 0.94);

    if (variant === 'poison') {
      const hiss = this.ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2400;
      const hissGain = this.ctx.createGain();
      hissGain.gain.setValueAtTime(0.24, now + 0.12);
      hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      hiss.connect(hp).connect(hissGain).connect(this.masterGain);
      hiss.start(now + 0.12);
      hiss.stop(now + 0.78);
    }
  }

  /** Resonant oxidized brass clang when Shield absorbs a hit. */
  public playShieldBlock(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [520, 790, 1240].forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.35);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public playShotBlank(isDelayed = false): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const hammer = this.ctx.createOscillator();
    const hammerGain = this.ctx.createGain();
    hammer.type = 'square';
    hammer.frequency.setValueAtTime(isDelayed ? 1180 : 1650, now);
    hammer.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    hammerGain.gain.setValueAtTime(0.24, now);
    hammerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 2.2;

    hammer.connect(filter).connect(hammerGain).connect(this.masterGain);
    hammer.start(now);
    hammer.stop(now + 0.05);

    if (isDelayed) {
      // Metallic fuse ticks
      this.scheduleBrassClink(0.12, 1320);
      this.scheduleBrassClink(0.24, 1520);
    }
  }

  public playTacticalItem(): void {
    this.scheduleBrassClink(0, 740);
    this.scheduleBrassClink(0.07, 1080);
  }

  public playReload(shellCount = 4): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const count = Math.min(6, Math.max(2, shellCount));
    for (let i = 0; i < count; i++) {
      this.scheduleBrassClink(i * 0.09, 640 + i * 35);
    }
    this.schedulePumpRack(count * 0.09 + 0.08);
  }

  public playEject(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.schedulePumpRack(0);
    this.scheduleBrassClink(0.16, 860);
  }

  public playCigarette(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    this.scheduleBrassClink(0, 1450);

    const inhale = this.ctx.createBufferSource();
    inhale.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now + 0.08);
    filter.frequency.linearRampToValueAtTime(1600, now + 0.45);
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

    inhale.connect(filter).connect(gain).connect(this.masterGain);
    inhale.start(now + 0.08);
    inhale.stop(now + 0.6);
  }

  public playPeek(isLive: boolean | null): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const baseFreq = isLive === true ? 235 : isLive === false ? 392 : 311;
    osc.frequency.setValueAtTime(baseFreq * 0.92, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public playGameOver(playerWon: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = playerWon ? [220, 277.18, 329.63] : [146.83, 155.56, 110];
    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = playerWon ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = playerWon ? 900 : 420;
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.08 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.connect(filter).connect(gain).connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + 1.55);
    });
  }

  private scheduleBrassClink(delaySec: number, freq: number): void {
    if (!this.ctx || !this.masterGain) return;
    const start = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.06);
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
    osc.connect(gain).connect(this.masterGain);
    osc.start(start);
    osc.stop(start + 0.1);
  }

  private schedulePumpRack(delaySec: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delaySec;
    [0, 0.11].forEach((offset, step) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = step === 0 ? 1100 : 1550;
      filter.Q.value = 2.5;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.28, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.085);
      src.connect(filter).connect(gain).connect(this.masterGain);
      src.start(start + offset);
      src.stop(start + offset + 0.09);
    });
  }

  public dispose(): void {
    this.heartbeatActive = false;
    this.breathingActive = false;
    if (this.heartbeatTimer !== null) clearTimeout(this.heartbeatTimer);
    if (this.breathTimer !== null) clearTimeout(this.breathTimer);
    if (this.ambientGain && this.ctx) this.ambientGain.disconnect();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.droneFilter = null;
      this.ambientStarted = false;
    }
  }
}

export const soundEngine = new SoundEngine();
