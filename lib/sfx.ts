// Tiny Web Audio synth for HUD micro-feedback. Silent no-op when muted or unsupported.
let ctx: AudioContext | null = null;
let enabled = true;
let volume = 0.5;

export function configureSfx(on: boolean, vol: number) {
  enabled = on;
  volume = vol;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const C = W.AudioContext ?? W.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", gain = 0.05, delay = 0, slideTo?: number) {
  if (!enabled || volume <= 0) return;
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const peak = gain * volume * 2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    /* ignore */
  }
}

export const sfx = {
  click: () => tone(1480, 0.04, "square", 0.012),
  nav: () => {
    tone(740, 0.06, "sine", 0.04);
    tone(1110, 0.09, "sine", 0.035, 0.05);
  },
  toggle: () => tone(980, 0.07, "triangle", 0.045, 0, 1320),
  type: () => tone(2100 + Math.random() * 500, 0.014, "square", 0.008),
  ping: () => {
    tone(1760, 0.7, "sine", 0.05, 0, 1180);
    tone(1760, 0.5, "sine", 0.018, 0.35, 1180);
  },
  success: () => {
    tone(660, 0.08, "sine", 0.045);
    tone(990, 0.08, "sine", 0.045, 0.08);
    tone(1320, 0.16, "sine", 0.045, 0.16);
  },
  error: () => {
    tone(220, 0.16, "sawtooth", 0.035);
    tone(180, 0.22, "sawtooth", 0.035, 0.12);
  },
  decode: () => {
    for (let i = 0; i < 6; i++) tone(400 + i * 180, 0.05, "square", 0.015, i * 0.06);
  },
  boot: () => {
    tone(110, 1.1, "sine", 0.06, 0, 440);
    tone(1320, 0.12, "sine", 0.03, 0.9);
  },
  transmission: () => {
    const seq = [880, 0, 880, 880, 0, 1320, 0, 660, 660, 0, 1760];
    seq.forEach((f, i) => f && tone(f, 0.11, "sine", 0.04, i * 0.14));
  },
};
