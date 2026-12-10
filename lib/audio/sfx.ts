"use client";

export type BgmTheme = "lobby" | "dpib" | "titl" | "tp";

let audioCtx: AudioContext | null = null;
let bgmTimer: ReturnType<typeof setInterval> | null = null;
let noiseBuffer: AudioBuffer | null = null;
let currentTheme: BgmTheme = "lobby";
let stepCounter = 0;
let globalMuted = false;
let bgmPlaying = false;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribeAudio(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAudioState() {
  return { muted: globalMuted, playing: bgmPlaying, theme: currentTheme };
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const bufferSize = ctx.sampleRate * 0.25;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainVal = 0.14,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playKick(ctx: AudioContext, vol = 0.22) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(148, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
}

function playSnare(ctx: AudioContext, vol = 0.09) {
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(1400, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.1);
}

function playHiHat(ctx: AudioContext, vol = 0.04) {
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(6500, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.04);
}

// High-energy upbeat anime/arcade synthwave 16-step patterns (~138–146 BPM!)
const TRACKS: Record<
  BgmTheme,
  { tempoMs: number; lead: number[]; arp: number[]; bass: number[]; wave: OscillatorType }
> = {
  lobby: {
    tempoMs: 112, // ~134 BPM 16th-note groove!
    wave: "square",
    lead: [523.25, 0, 659.25, 783.99, 0, 1046.5, 987.77, 783.99, 880, 0, 783.99, 659.25, 783.99, 0, 1046.5, 0],
    arp: [261.63, 329.63, 392.0, 523.25, 293.66, 369.99, 440.0, 587.33, 349.23, 440.0, 523.25, 698.46, 392.0, 493.88, 587.33, 783.99],
    bass: [130.81, 0, 130.81, 261.63, 146.83, 0, 146.83, 293.66, 174.61, 0, 174.61, 349.23, 196.0, 0, 196.0, 392.0],
  },
  dpib: {
    tempoMs: 116,
    wave: "triangle",
    lead: [659.25, 0, 783.99, 880, 1046.5, 0, 880, 783.99, 659.25, 783.99, 0, 1046.5, 1174.66, 1046.5, 880, 0],
    arp: [261.63, 329.63, 392.0, 523.25, 329.63, 392.0, 523.25, 659.25, 349.23, 440.0, 523.25, 698.46, 392.0, 493.88, 587.33, 783.99],
    bass: [130.81, 0, 196.0, 130.81, 164.81, 0, 246.94, 164.81, 174.61, 0, 261.63, 174.61, 196.0, 0, 293.66, 196.0],
  },
  titl: {
    tempoMs: 105, // Fast electric esports beat!
    wave: "sawtooth",
    lead: [659.25, 659.25, 0, 783.99, 987.77, 0, 880, 783.99, 659.25, 0, 783.99, 987.77, 1318.5, 0, 1174.66, 987.77],
    arp: [329.63, 392.0, 493.88, 659.25, 293.66, 369.99, 440.0, 587.33, 261.63, 329.63, 392.0, 523.25, 392.0, 493.88, 587.33, 783.99],
    bass: [164.81, 164.81, 329.63, 0, 146.83, 146.83, 293.66, 0, 130.81, 130.81, 261.63, 0, 196.0, 196.0, 392.0, 0],
  },
  tp: {
    tempoMs: 108, // Punchy driving mechanical beat!
    wave: "square",
    lead: [587.33, 0, 659.25, 783.99, 880, 0, 1046.5, 880, 783.99, 0, 659.25, 783.99, 1174.66, 0, 1046.5, 880],
    arp: [220.0, 261.63, 329.63, 440.0, 293.66, 349.23, 440.0, 587.33, 261.63, 329.63, 392.0, 523.25, 329.63, 392.0, 493.88, 659.25],
    bass: [110.0, 0, 220.0, 110.0, 146.83, 0, 293.66, 146.83, 130.81, 0, 261.63, 130.81, 164.81, 0, 329.63, 164.81],
  },
};

function tickBgm() {
  if (globalMuted) return;
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") return;

  const track = TRACKS[currentTheme];
  const step = stepCounter % 16;

  // Energetic 4-on-the-floor kick + snare + 16th hi-hat
  if (step % 4 === 0) playKick(ctx, 0.17);
  if (step === 4 || step === 12) playSnare(ctx, 0.065);
  if (step % 2 === 0) playHiHat(ctx, step % 4 === 2 ? 0.045 : 0.022);

  // Pumping synth bass
  const bassFreq = track.bass[step];
  if (bassFreq > 0) {
    playTone(bassFreq, 0.11, "triangle", 0.085);
  }

  // Sparkly background arpeggio
  const arpFreq = track.arp[step];
  if (arpFreq > 0) {
    playTone(arpFreq, 0.08, "sine", 0.026);
  }

  // Heroic upbeat lead melody
  const leadFreq = track.lead[step];
  if (leadFreq > 0) {
    const leadVol = track.wave === "triangle" ? 0.065 : 0.034;
    playTone(leadFreq, 0.14, track.wave, leadVol);
  }

  stepCounter++;
}

export function startBgm(theme?: BgmTheme) {
  if (theme) currentTheme = theme;
  const ctx = getCtx();
  if (!ctx) return;

  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }

  if (globalMuted) {
    bgmPlaying = false;
    notify();
    return;
  }

  bgmPlaying = true;
  const track = TRACKS[currentTheme];
  bgmTimer = setInterval(tickBgm, track.tempoMs);
  notify();
}

export function stopBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  bgmPlaying = false;
  notify();
}

export function setBgmTheme(theme: BgmTheme) {
  if (currentTheme === theme && bgmPlaying) return;
  currentTheme = theme;
  if (bgmPlaying && !globalMuted) {
    startBgm(theme);
  } else {
    notify();
  }
}

export function toggleGlobalMute(): boolean {
  globalMuted = !globalMuted;
  if (globalMuted) {
    stopBgm();
  } else {
    startBgm(currentTheme);
    gameSfx.click(false);
  }
  notify();
  return globalMuted;
}

export const gameSfx = {
  click(muted = false) {
    if (muted || globalMuted) return;
    playTone(680, 0.055, "triangle", 0.14);
  },
  start(muted = false) {
    if (muted || globalMuted) return;
    playTone(523.25, 0.08, "triangle", 0.16, 0);
    playTone(659.25, 0.08, "triangle", 0.16, 0.07);
    playTone(783.99, 0.09, "triangle", 0.18, 0.14);
    playTone(1046.5, 0.2, "triangle", 0.2, 0.21);
  },
  correct(muted = false) {
    if (muted || globalMuted) return;
    playTone(783.99, 0.1, "triangle", 0.2, 0);
    playTone(1174.66, 0.22, "triangle", 0.22, 0.08);
  },
  wrong(muted = false) {
    if (muted || globalMuted) return;
    playTone(195, 0.15, "sawtooth", 0.15, 0);
    playTone(135, 0.24, "sawtooth", 0.16, 0.12);
  },
  win(muted = false) {
    if (muted || globalMuted) return;
    playTone(523.25, 0.11, "triangle", 0.2, 0);
    playTone(659.25, 0.11, "triangle", 0.2, 0.09);
    playTone(783.99, 0.12, "triangle", 0.21, 0.18);
    playTone(1046.5, 0.15, "triangle", 0.22, 0.28);
    playTone(1318.5, 0.36, "triangle", 0.24, 0.42);
  },
};
