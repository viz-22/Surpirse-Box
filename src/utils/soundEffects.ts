let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  peakGain: number,
  volume: number,
  muted: boolean,
  delaySec = 0,
  endFreq?: number,
): void {
  if (muted || volume <= 0.01) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration * 0.85);
    }

    const scaledPeak = Math.max(0.001, peakGain * volume);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(scaledPeak, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore restricted audio environments
  }
}

export function playEnvelopeOpen(muted: boolean, volume = 0.7): void {
  playTone(523.25, 0.28, 'sine', 0.07, volume, muted, 0);
  playTone(659.25, 0.3, 'sine', 0.07, volume, muted, 0.08);
  playTone(783.99, 0.42, 'triangle', 0.08, volume, muted, 0.16);
}

export function playDodgeChime(muted: boolean, volume = 0.7): void {
  playTone(520, 0.14, 'sine', 0.06, volume, muted, 0, 760);
}

export function playCryReaction(muted: boolean, volume = 0.7): void {
  playTone(392, 0.22, 'triangle', 0.06, volume, muted, 0, 311.13);
  playTone(311.13, 0.28, 'triangle', 0.055, volume, muted, 0.16, 261.63);
}

export function playCelebrationChord(muted: boolean, volume = 0.7): void {
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.72, 'triangle', 0.085, volume, muted, idx * 0.08);
  });
}

export function playCardFlip(muted: boolean, volume = 0.7): void {
  playTone(620, 0.1, 'sine', 0.04, volume, muted, 0, 880);
}

export function playStarChime(muted: boolean, volume = 0.7): void {
  playTone(880, 0.26, 'sine', 0.055, volume, muted, 0);
  playTone(1318.5, 0.35, 'sine', 0.04, volume, muted, 0.07);
}

export function playGiftOpen(muted: boolean, volume = 0.7): void {
  const sparkle = [587.33, 739.99, 880, 1174.66];
  sparkle.forEach((freq, idx) => {
    playTone(freq, 0.45, 'sine', 0.07, volume, muted, idx * 0.07);
  });
}

export function playMeterBreak(muted: boolean, volume = 0.7): void {
  const burst = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  burst.forEach((freq, idx) => {
    playTone(freq, 0.55, 'triangle', 0.08, volume, muted, idx * 0.055);
  });
}
