/**
 * Lightweight Web Audio synthesizer for playful tabletop toy sound effects.
 * Zero external audio assets; gracefully no-ops when muted or unsupported.
 */

let sharedAudioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;

  if (!sharedAudioContext) {
    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return null;
    try {
      sharedAudioContext = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {
      // Ignore autoplay resume errors
    });
  }

  return sharedAudioContext;
};

const playTone = (
  ctx: AudioContext,
  options: {
    freq: number;
    endFreq?: number;
    startOffset: number;
    duration: number;
    type: OscillatorType;
    peakGain: number;
  }
) => {
  const now = ctx.currentTime + options.startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type;
  osc.frequency.setValueAtTime(options.freq, now);
  if (options.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.endFreq),
      now + options.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(options.peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + options.duration + 0.02);
};

/** Crisp wooden puzzle-piece tap/clack. */
export const playTileTap = (muted: boolean): void => {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 520,
    endFreq: 260,
    startOffset: 0,
    duration: 0.06,
    type: 'triangle',
    peakGain: 0.14,
  });
};

/** Playful short mechanical chirp while inspecting a piece. */
export const playMachineWhir = (muted: boolean): void => {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 300,
    endFreq: 440,
    startOffset: 0.04,
    duration: 0.12,
    type: 'sine',
    peakGain: 0.07,
  });
  playTone(ctx, {
    freq: 440,
    endFreq: 360,
    startOffset: 0.16,
    duration: 0.11,
    type: 'sine',
    peakGain: 0.06,
  });
};

/** Cheerful ascending two-note marimba chime for ACCEPTED. */
export const playAccepted = (muted: boolean): void => {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 523.25, // C5
    startOffset: 0,
    duration: 0.16,
    type: 'sine',
    peakGain: 0.15,
  });
  playTone(ctx, {
    freq: 783.99, // G5
    startOffset: 0.09,
    duration: 0.24,
    type: 'triangle',
    peakGain: 0.15,
  });
};

/** Comical descending wooden boop for REJECTED. */
export const playRejected = (muted: boolean): void => {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, {
    freq: 310,
    endFreq: 220,
    startOffset: 0,
    duration: 0.13,
    type: 'triangle',
    peakGain: 0.14,
  });
  playTone(ctx, {
    freq: 220,
    endFreq: 165,
    startOffset: 0.1,
    duration: 0.18,
    type: 'triangle',
    peakGain: 0.13,
  });
};

/** Joyful 4-note toy fanfare when cracking the Final Exam. */
export const playVictory = (muted: boolean): void => {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(ctx, {
      freq,
      startOffset: idx * 0.085,
      duration: idx === notes.length - 1 ? 0.32 : 0.15,
      type: idx === notes.length - 1 ? 'triangle' : 'sine',
      peakGain: 0.14,
    });
  });
};
