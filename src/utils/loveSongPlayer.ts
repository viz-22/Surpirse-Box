// Procedural Web Audio romantic soundtrack engine supporting Ambient Night Sky & "I Love You" Song modes

export interface LoveSongLyric {
  bar: number;
  text: string;
}

export const LOVE_SONG_LYRICS: LoveSongLyric[] = [
  { bar: 0, text: '♪ I love you, Raya, more than yesterday ♪' },
  { bar: 1, text: '♪ Every little smile takes my breath away ♪' },
  { bar: 2, text: '♪ I love you, Sweetheart, in every single way ♪' },
  { bar: 3, text: '♪ Babe, my heart chose you—forever and a day ♪' },
];

type MusicMode = 'ambient' | 'song';

const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7
  [130.81, 196.0, 220.0, 293.66], // C6sus4
];

const BASS_NOTES = [87.31, 73.42, 116.54, 130.81];

const SONG_MELODY_BARS: (number | null)[][] = [
  [523.25, 587.33, 698.46, null, 659.25, 587.33, 523.25, null],
  [440.0, 523.25, 587.33, null, 523.25, 440.0, 392.0, null],
  [466.16, 587.33, 698.46, 783.99, 698.46, null, 587.33, 523.25],
  [523.25, 587.33, 659.25, null, 783.99, 698.46, 587.33, 523.25],
];

const AMBIENT_CHIMES: (number | null)[][] = [
  [659.25, null, null, 523.25, null, null, 698.46, null],
  [587.33, null, null, 440.0, null, null, 523.25, null],
  [587.33, null, null, 466.16, null, null, 698.46, null],
  [659.25, null, null, 523.25, null, null, 783.99, null],
];

class LoveSongEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private playing = false;
  private muted = false;
  private volume = 0.7;
  private mode: MusicMode = 'ambient';
  private step = 0;
  private barListeners = new Set<(bar: number) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new Ctx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public onBarChange(listener: (bar: number) => void): () => void {
    this.barListeners.add(listener);
    return () => {
      this.barListeners.delete(listener);
    };
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  public getMode(): MusicMode {
    return this.mode;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(mode: MusicMode = 'song'): void {
    this.mode = mode;
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.ensureContext();
    this.scheduleNextTick();
    this.timerId = window.setInterval(() => {
      this.scheduleNextTick();
    }, 265);
  }

  public setMode(mode: MusicMode): void {
    this.mode = mode;
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleNextTick(): void {
    if (!this.playing) return;
    const barIndex = Math.floor(this.step / 8) % 4;
    const beatInBar = this.step % 8;

    if (beatInBar === 0) {
      this.barListeners.forEach((cb) => cb(barIndex));
    }

    if (!this.muted && this.volume > 0.01) {
      const ctx = this.ensureContext();
      if (ctx) {
        const now = ctx.currentTime;
        const v = this.volume;

        if (beatInBar === 0 || (this.mode === 'song' && beatInBar === 4)) {
          const chord = CHORDS[barIndex];
          const padGain = (this.mode === 'song' ? (beatInBar === 0 ? 0.032 : 0.02) : 0.018) * v;
          chord.forEach((freq) => {
            this.playTone(ctx, freq, now, 1.05, 'triangle', padGain);
          });
          if (this.mode === 'song') {
            this.playTone(
              ctx,
              BASS_NOTES[barIndex],
              now,
              0.85,
              'sine',
              (beatInBar === 0 ? 0.075 : 0.045) * v,
            );
          }
        }

        const melodyTable = this.mode === 'song' ? SONG_MELODY_BARS : AMBIENT_CHIMES;
        const melodyFreq = melodyTable[barIndex][beatInBar];
        if (melodyFreq) {
          const leadGain = (this.mode === 'song' ? 0.085 : 0.042) * v;
          this.playTone(ctx, melodyFreq, now, 0.45, 'sine', leadGain);
          if (this.mode === 'song') {
            this.playTone(ctx, melodyFreq * 2, now, 0.24, 'sine', 0.02 * v);
          }
        }
      }
    }

    this.step = (this.step + 1) % 32;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    } catch {
      // Ignore audio errors
    }
  }
}

export const loveSongPlayer = new LoveSongEngine();
