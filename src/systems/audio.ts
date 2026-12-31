import { DEFAULT_SETTINGS, GameSettings } from './storage';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private ambientGain: GainNode | null = null;
  private ambientRunning = false;
  private ambientTimer: number | null = null;

  public updateSettings(next: GameSettings): void {
    const ambientChanged = this.settings.ambientEnabled !== next.ambientEnabled;
    this.settings = { ...next };

    if (ambientChanged) {
      if (next.ambientEnabled) {
        this.startAmbient();
      } else {
        this.stopAmbient();
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAudio(): void {
    const ctx = this.ensureContext();
    if (ctx && this.settings.ambientEnabled && !this.ambientRunning) {
      this.startAmbient();
    }
  }

  public startAmbient(): void {
    if (!this.settings.ambientEnabled || this.ambientRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambientRunning = true;
    const master = ctx.createGain();
    master.gain.value = 0.045;
    master.connect(ctx.destination);
    this.ambientGain = master;

    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    let step = 0;

    const scheduleChime = () => {
      if (!this.ambientRunning || !this.ctx || !this.ambientGain) return;
      const now = this.ctx.currentTime;
      const freq = notes[(step * 3 + Math.floor(Math.random() * 2)) % notes.length];
      step++;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + 2.9);

      this.ambientTimer = window.setTimeout(
        scheduleChime,
        2400 + Math.random() * 1800
      );
    };

    scheduleChime();
  }

  public stopAmbient(): void {
    this.ambientRunning = false;
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ambientGain) {
      try {
        this.ambientGain.disconnect();
      } catch {
        // ignore
      }
      this.ambientGain = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    slideTo?: number
  ): void {
    if (!this.settings.sfxEnabled) return;
    const volumeScale = Math.max(0, Math.min(1, this.settings.sfxVolume ?? 1));
    const effectiveVolume = volume * volumeScale;
    if (effectiveVolume <= 0.0002) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(effectiveVolume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0.08, 'triangle', 0.1, 0, 720);
  }

  public playStep(): void {
    this.playTone(130 + Math.random() * 35, 0.045, 'triangle', 0.035, 0, 80);
  }

  public playInteract(): void {
    this.playTone(440, 0.11, 'sine', 0.11, 0);
    this.playTone(660, 0.14, 'sine', 0.1, 0.07);
  }

  public playSuccess(): void {
    this.playTone(523.25, 0.15, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.15, 'triangle', 0.13, 0.1);
    this.playTone(783.99, 0.28, 'sine', 0.14, 0.2);
  }

  public playError(): void {
    this.playTone(240, 0.16, 'sawtooth', 0.08, 0, 175);
  }

  public playPortal(): void {
    this.playTone(260, 0.45, 'sine', 0.13, 0, 880);
    this.playTone(520, 0.4, 'triangle', 0.09, 0.08, 1040);
  }

  public playArtifact(): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => this.playTone(n, 0.22, 'sine', 0.12, idx * 0.08));
  }

  public playCrystalFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => this.playTone(n, 0.35, 'triangle', 0.14, idx * 0.09));
  }

  public playIceMelt(): void {
    this.playTone(190, 0.3, 'sine', 0.09, 0, 110);
    this.playTone(420, 0.22, 'triangle', 0.06, 0.09, 310);
  }
}

export const soundEngine = new SoundEngine();
