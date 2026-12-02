import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSettings } from "@/lib/settings";
import { sfx } from "@/lib/sfx";
import { HudButton } from "@/components/hud/Panel";

const STEPS = [
  { text: "ECHO//NINE KERNEL v4.2.1 — COLD START", tag: "OK" },
  { text: "ESTABLISHING DEEP-SPACE RELAY · DSN GOLDSTONE DSS-14", tag: "OK" },
  { text: "CALIBRATING OPTICAL INTERFEROMETERS", tag: "99.8%" },
  { text: "RECEIVING CARRIER WAVE · 8.4207 GHz", tag: "LOCK" },
  { text: "DETECTING HARMONIC · 14.821 GHz", tag: "UNKNOWN" },
  { text: "DECRYPTING ORPHEUS-9 TRANSPONDER PACKET 0x09", tag: "VERIFIED" },
  { text: "MISSION CONTROL HUD SYNCHRONIZED", tag: "READY" },
];

export default function BootSequence() {
  const { booting, finishBoot } = useSettings();
  return <AnimatePresence>{booting && <BootScreen onDone={finishBoot} />}</AnimatePresence>;
}

function BootScreen({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setStep((s) => s + 1), step === 0 ? 450 : 420 + Math.random() * 260);
    return () => clearTimeout(id);
  }, [step, done]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || (e.key === "Enter" && done)) enter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  function enter() {
    sfx.boot();
    onDone();
  }

  const pct = Math.round((Math.min(step, STEPS.length) / STEPS.length) * 100);

  return (
    <motion.div
      data-testid="boot-sequence"
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#02050D] px-5"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(6px)" }}
      transition={{ duration: 0.6 }}
    >
      <div aria-hidden className="absolute inset-0 hud-lines opacity-60" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--hud-glow),transparent_55%)] opacity-30" />

      <div className="relative w-full max-w-2xl">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-dim">Deep Space Research Division</div>
            <motion.div
              initial={{ letterSpacing: "0.6em", opacity: 0 }}
              animate={{ letterSpacing: "0.18em", opacity: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 font-heading text-4xl font-bold text-ink hud-glow-text sm:text-6xl"
            >
              ECHO<span className="text-hud">//</span>NINE
            </motion.div>
          </div>
          <div className="hidden text-right font-mono text-[10px] uppercase tracking-[0.2em] text-dim sm:block">
            Target<br />
            <span className="text-hud">ORPHEUS-9</span>
          </div>
        </div>

        <div className="relative border border-hud/25 bg-void/70 p-4 font-mono text-[11px] sm:p-5 sm:text-xs">
          <ul className="space-y-2" data-testid="boot-log">
            {STEPS.slice(0, step).map((s, i) => (
              <motion.li
                key={s.text}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between gap-4"
              >
                <span className="text-ink/85">
                  <span className="mr-3 text-hud/50">{String(i + 1).padStart(2, "0")}</span>
                  {s.text}
                </span>
                <span className={s.tag === "UNKNOWN" ? "text-crit" : "text-hud"}>[{s.tag}]</span>
              </motion.li>
            ))}
            {!done && (
              <li className="text-hud">
                <span className="caret-blink">█</span>
              </li>
            )}
          </ul>

          <div className="mt-4 h-px w-full bg-white/10 sm:mt-5">
            <motion.div className="h-px bg-hud shadow-[0_0_12px_var(--hud)]" animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            <span>Synchronizing</span>
            <span className="tabular-nums text-hud">{pct}%</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 sm:mt-6">
          <HudButton variant="ghost" onClick={enter} data-testid="boot-skip-btn">
            Skip Boot [Esc]
          </HudButton>
          <AnimatePresence>
            {done && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <HudButton variant="solid" size="lg" onClick={enter} data-testid="boot-enter-btn">
                  Enter Mission Control
                </HudButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4 flex flex-col items-center text-center sm:mt-5">
          <span aria-hidden="true" className="mb-2 h-px w-10 bg-hud/45" />
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-dim sm:text-[10px]">
            Designed &amp; Developed by
          </p>
          <p className="mt-1 font-mono text-sm font-medium uppercase tracking-[0.22em] text-hud hud-glow-text sm:text-base">
            Abhijit Bora
          </p>
        </div>
      </div>
    </motion.div>
  );
}
