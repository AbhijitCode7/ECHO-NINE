import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { sfx } from "@/lib/sfx";
import { PageHeading, Panel, Sparkline } from "@/pages/mission-ui";

const PATTERNS = [
  { name: "Nine-pulse carrier" },
  { name: "Repeating sequence" },
  { name: "Navigation frame" },
];

const FINAL_MESSAGE = "WE HAVE BEEN LISTENING.\nYOU WERE NEVER ALONE.";
const SAMPLE_COUNT = 180;

interface ParameterSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  disabled: boolean;
  onChange: (value: number) => void;
}

function ParameterSlider({ label, value, min, max, step, suffix, disabled, onChange }: ParameterSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-dim">
        <span>{label}</span>
        <span className="text-hud">{value}{suffix}</span>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="hud-range mt-3 disabled:cursor-not-allowed disabled:opacity-40"
        style={{ ["--pct" as string]: `${percentage}%` }}
      />
    </label>
  );
}

export default function Signal() {
  const [frequency, setFrequency] = useState(1.15);
  const [amplitude, setAmplitude] = useState(56);
  const [noise, setNoise] = useState(18);
  const [pattern, setPattern] = useState(0);
  const [decoding, setDecoding] = useState(false);
  const [decoded, setDecoded] = useState(false);
  const [decodeProgress, setDecodeProgress] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [status, setStatus] = useState("SIGNAL LOCKED · ANALYSIS READY");

  const samples = useMemo(() => Array.from({ length: SAMPLE_COUNT }, (_, index) => {
    const t = index / (SAMPLE_COUNT - 1);
    const phaseAngle = 2 * Math.PI * frequency * (2.1 * t);
    let signal: number;

    if (pattern === 0) {
      const pulsePhase = (t * 9) % 1;
      const pulseDistance = Math.min(pulsePhase, 1 - pulsePhase);
      const envelope = Math.exp(-Math.pow(pulseDistance / 0.2, 2));
      signal = Math.sin(phaseAngle) * (0.2 + envelope * 0.8);
    } else if (pattern === 1) {
      signal = Math.sin(phaseAngle) * 0.68
        + Math.sin(phaseAngle * 2) * 0.22
        + Math.sin(phaseAngle * 4) * 0.1;
    } else {
      const chirpAngle = 2 * Math.PI * frequency * (1.7 * t + 2.8 * t * t);
      signal = Math.sin(chirpAngle) * 0.82 + Math.sin(chirpAngle * 2) * 0.18;
    }

    // Deterministic interference makes the noise slider repeatable across renders.
    const interference = Math.sin(index * 17.17 + frequency) * Math.cos(index * 3.71 + pattern) * (noise / 100) * 0.48;
    return 100 + (signal + interference) * amplitude * 0.68;
  }), [frequency, amplitude, noise, pattern]);

  const waveform = useMemo(
    () => samples.map((value, index) => `${(index / (samples.length - 1)) * 1000},${200 - value}`).join(" "),
    [samples],
  );
  const historySamples = useMemo(() => samples.filter((_, index) => index % 3 === 0), [samples]);

  const dominantBin = Math.round(8 + ((frequency - 0.5) / 1.5) * 47 + pattern * 2);
  const peakFrequency = (14.818 + (dominantBin / 71) * 0.006).toFixed(3);
  const spectrum = useMemo(() => Array.from({ length: 72 }, (_, index) => {
    const distance = index - dominantBin;
    const carrierPeak = Math.exp(-Math.pow(distance / 4.2, 2)) * amplitude * 0.68;
    const harmonicBin = (dominantBin * 2 + pattern * 3) % 72;
    const harmonic = Math.exp(-Math.pow((index - harmonicBin) / 3.2, 2)) * amplitude * (pattern === 1 ? 0.2 : 0.11);
    const noiseFloor = (noise / 100) * 10 * (0.35 + Math.pow(Math.sin(index * 1.37 + frequency), 2) * 0.65);
    return Math.min(96, 3 + carrierPeak + harmonic + noiseFloor);
  }), [dominantBin, amplitude, noise, pattern, frequency]);

  const decodePhases = useMemo(() => [
    { label: "FRAME SYNCHRONIZATION ACQUIRED", progress: 16 },
    { label: `ISOLATING CARRIER · ${frequency.toFixed(2)}× OFFSET`, progress: 36 },
    { label: "NINE-PULSE PATTERN DETECTED", progress: 59 },
    { label: "RECONSTRUCTING FICTIONAL TRANSMISSION", progress: 82 },
    { label: "CHECKSUM VERIFIED · FRAME ASSEMBLED", progress: 96 },
  ], [frequency]);

  useEffect(() => {
    if (!decoding) return;

    let phase = 0;
    const showPhase = (index: number) => {
      setStatus(decodePhases[index].label);
      setDecodeProgress(decodePhases[index].progress);
    };
    showPhase(0);

    const timer = window.setInterval(() => {
      phase += 1;
      if (phase < decodePhases.length) {
        showPhase(phase);
        return;
      }

      window.clearInterval(timer);
      setDecoding(false);
      setDecoded(true);
      setDecodeProgress(100);
      setStatus("TRANSMISSION RECOVERED · CHECKSUM VERIFIED");
      sfx.success();
    }, 650);

    return () => window.clearInterval(timer);
  }, [decoding, decodePhases]);

  useEffect(() => {
    if (!decoded) return;

    const timer = window.setInterval(() => {
      setVisibleChars((current) => {
        if (current >= FINAL_MESSAGE.length) {
          window.clearInterval(timer);
          return current;
        }
        return Math.min(FINAL_MESSAGE.length, current + 2);
      });
    }, 28);

    return () => window.clearInterval(timer);
  }, [decoded]);

  const resetDecodedState = (nextStatus: string) => {
    setDecoded(false);
    setVisibleChars(0);
    setDecodeProgress(0);
    setStatus(nextStatus);
  };

  const updateParameter = (setter: (value: number) => void) => (value: number) => {
    setter(value);
    resetDecodedState("PARAMETERS UPDATED · ANALYSIS READY");
  };

  const runDecode = () => {
    if (decoding) return;
    resetDecodedState("SYNCHRONIZATION REQUESTED");
    setDecoding(true);
    sfx.decode();
  };

  const selectPattern = (value: number) => {
    setPattern(value);
    resetDecodedState("PATTERN SELECTED · ANALYSIS READY");
  };

  const signalStrength = Math.round(amplitude * (1 - noise / 200));

  return (
    <>
      <PageHeading eyebrow="Module 03 · signal analysis" title="A voice inside the carrier">
        <span className="font-mono text-[10px] text-warn">14.821 GHz · UNREGISTERED HARMONIC</span>
      </PageHeading>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
        <div className="space-y-5">
          <Panel title="DEMODULATED CARRIER" detail="PHASE LOCKED · 8.4207 GHz">
            <div className="relative p-4 sm:p-6">
              <div className="absolute inset-0 hud-lines opacity-25" />
              <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="relative h-52 w-full" role="img" aria-label={`Simulated ${PATTERNS[pattern].name} waveform with ${noise}% noise`}>
                <line x1="0" y1="100" x2="1000" y2="100" stroke="var(--hud)" strokeOpacity=".18" />
                <polyline points={waveform} fill="none" stroke="var(--hud)" strokeWidth="2" vectorEffect="non-scaling-stroke" className="signal-trace" />
              </svg>
              <div className="flex justify-between font-mono text-[9px] text-dim"><span>−2.4 ms</span><span>TIME DOMAIN / 24 kHz</span><span>+2.4 ms</span></div>
            </div>
          </Panel>

          <Panel title="FREQUENCY SPECTRUM" detail="FFT · 72 BINS">
            <div className="p-4">
              <div className="flex h-32 items-end gap-1 border-b border-hud/20" role="img" aria-label={`Dynamic frequency spectrum. Dominant peak at ${peakFrequency} gigahertz.`}>
                {spectrum.map((value, index) => {
                  const isDominant = index === dominantBin;
                  return (
                    <div
                      key={index}
                      className={`min-w-0 flex-1 transition-[height,opacity,background-color] duration-300 ${isDominant ? "bg-warn shadow-[0_0_9px_rgba(255,181,71,.5)]" : "bg-hud/70"}`}
                      style={{ height: `${value}%`, opacity: isDominant ? 1 : 0.3 + value / 140 }}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between font-mono text-[9px] text-dim"><span>14.818 GHz</span><span>{peakFrequency} GHz · DOMINANT</span><span>14.824 GHz</span></div>
            </div>
          </Panel>

          <Panel title="SIGNAL HISTORY" detail="LAST 60 SECONDS">
            <div className="p-4">
              <Sparkline values={historySamples} color="#ffb547" />
              <div className="flex justify-between font-mono text-[9px] text-dim"><span>−60 s</span><span>−30 s</span><span>NOW · LOCKED</span></div>
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="ANALYSIS PARAMETERS" detail="LOCAL SIMULATION">
            <div className="space-y-6 p-5">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">
                Signal pattern
                <select value={pattern} disabled={decoding} onChange={(event) => selectPattern(Number(event.target.value))} className="mt-2 block h-11 w-full border border-white/10 bg-void px-3 text-ink disabled:opacity-50">
                  {PATTERNS.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
                </select>
              </label>

              <ParameterSlider label="Frequency" value={frequency} min={0.5} max={2} step={0.05} suffix="×" disabled={decoding} onChange={updateParameter(setFrequency)} />
              <ParameterSlider label="Amplitude" value={amplitude} min={15} max={90} step={1} suffix="%" disabled={decoding} onChange={updateParameter(setAmplitude)} />
              <ParameterSlider label="Signal noise" value={noise} min={0} max={80} step={1} suffix="%" disabled={decoding} onChange={updateParameter(setNoise)} />

              <div className="border-t border-white/10 pt-4">
                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-dim">
                  <span>Signal strength</span><span className="text-hud">{signalStrength}%</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden bg-white/10">
                  <motion.div animate={{ width: `${signalStrength}%` }} transition={{ duration: 0.25 }} className="h-full bg-hud shadow-[0_0_8px_var(--hud-glow)]" />
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="flex justify-between gap-3 font-mono text-[9px] uppercase tracking-widest text-dim">
                  <span>Analysis status</span><span className="tabular-nums text-hud">{decodeProgress}%</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden bg-white/10" role="progressbar" aria-label="Transmission decoding progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={decodeProgress}>
                  <motion.div animate={{ width: `${decodeProgress}%` }} transition={{ duration: 0.35 }} className="h-full bg-hud" />
                </div>
                <p aria-live="polite" className={`mt-2 min-h-4 font-mono text-[10px] leading-4 ${decoding ? "text-warn" : decoded ? "text-ok" : "text-hud"}`}>{status}</p>
                <button onClick={runDecode} disabled={decoding} className="mt-3 min-h-11 w-full border border-hud/50 bg-hud/[.08] font-mono text-xs uppercase tracking-[.2em] text-hud transition-colors hover:bg-hud/15 disabled:cursor-not-allowed disabled:opacity-50">
                  {decoding ? "Decoding transmission…" : decoded ? "Decode again" : "Decode transmission"}
                </button>
              </div>
            </div>
          </Panel>

          <Panel title="RECOVERED TRANSMISSION" detail={decoded ? "FRAME 000009 · VERIFIED" : "ENCRYPTED"}>
            <div className="min-h-44 p-5">
              <p className="font-mono text-[9px] uppercase tracking-widest text-dim">{PATTERNS[pattern].name}</p>
              {decoded ? (
                <p className="mt-4 min-h-[84px] whitespace-pre-line border-l-2 border-hud/50 bg-black/20 p-4 font-mono text-sm leading-7 text-ink">
                  {FINAL_MESSAGE.slice(0, visibleChars)}
                  {visibleChars < FINAL_MESSAGE.length && <span aria-hidden="true" className="caret-blink text-hud">█</span>}
                </p>
              ) : decoding ? (
                <div className="mt-6 flex min-h-[52px] items-start gap-2 font-mono text-[10px] leading-5 text-warn">
                  <span className="mt-1 size-2 shrink-0 animate-pulse rounded-full bg-warn" />
                  <span>{status}</span>
                </div>
              ) : (
                <div className="mt-6 flex min-h-[52px] items-start gap-2 font-mono text-[11px] text-dim">
                  <span className="mt-1 size-2 shrink-0 animate-pulse rounded-full bg-warn" />
                  <span>Awaiting decode sequence</span>
                </div>
              )}
              <p className="mt-4 font-mono text-[9px] text-dim">Fictional signal simulation · no scientific decoding performed.</p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
