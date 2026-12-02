import { useEffect, useId, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { AudioWaveform, Bell, FolderLock, Gauge, History, Menu, Moon, Radar, Settings2, SquareTerminal, Sun, Volume2, VolumeX, X as Close } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ACCENTS, ACCENT_ORDER, useSettings } from "@/lib/settings";
import { sfx } from "@/lib/sfx";
import { met, useMissionNow, utcClock, utcDate } from "@/lib/format";
import { AOS_EPOCH, LAUNCH_EPOCH } from "@/data/mission";
import { StatusDot } from "@/components/hud/Panel";
import BootSequence from "@/components/hud/BootSequence";
import SettingsSheet from "@/components/hud/SettingsSheet";

export const NAV = [
  { to: "/", code: "01", label: "Overview", short: "Overview", icon: Gauge, id: "overview" },
  { to: "/radar", code: "02", label: "Deep Space Radar", short: "Radar", icon: Radar, id: "radar" },
  { to: "/signal", code: "03", label: "Signal Analysis", short: "Signal", icon: AudioWaveform, id: "signal" },
  { to: "/terminal", code: "04", label: "Command Terminal", short: "Terminal", icon: SquareTerminal, id: "terminal" },
  { to: "/archive", code: "05", label: "Evidence Archive", short: "Archive", icon: FolderLock, id: "archive" },
  { to: "/timeline", code: "06", label: "Mission Timeline", short: "Timeline", icon: History, id: "timeline" },
] as const;

function LogoMark() {
  const logoClipId = `logo-radar-clip-${useId().replace(/:/g, "")}`;

  return (
    <svg viewBox="0 0 40 40" className="size-9 text-hud" aria-hidden>
      <defs>
        <clipPath id={logoClipId} clipPathUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="18" />
        </clipPath>
      </defs>
      <circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeDasharray="3 3" />
      <g clipPath={`url(#${logoClipId})`}>
        <g className="spin-slow">
          <path d="M20 20 L38 20" stroke="currentColor" strokeWidth="1.4" />
        </g>
      </g>
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="20" cy="20" r="2.4" fill="currentColor" />
      <circle cx="31" cy="11" r="1.6" fill="#FF2E63" className="pulse-soft" />
    </svg>
  );
}

const TICKER = [
  "DSS-14 GOLDSTONE · TRACKING · ELEV 41°",
  "CARRIER 8.4207 GHz · LOCK",
  "HARMONIC 14.821 GHz · UNEXPLAINED",
  "ONE-WAY LIGHT TIME 14h 30m",
  "FIRMWARE 9.0.0 · NOT ON RECORD",
  "ANOMALY-ALPHA · 118.3 AU · CONF 71%",
  "RTG 187.3 W · BUS 30.1 V",
  "18 YEARS SILENT · NOW TRANSMITTING",
];

export default function Shell() {
  const { settings, update } = useSettings();
  const { pathname } = useLocation();
  const now = useMissionNow(1000);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const date = new Date(now);

  // Subtle global click tick for every interactive element.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("button, a, [role='button'], [role='tab']")) sfx.click();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const cycleAccent = () => {
    const next = ACCENT_ORDER[(ACCENT_ORDER.indexOf(settings.accent) + 1) % ACCENT_ORDER.length];
    update({ accent: next });
    sfx.toggle();
  };

  return (
    <div className={cn("relative min-h-dvh bg-void text-ink", settings.crt && "crt-flicker")}>
      <div aria-hidden className="pointer-events-none fixed inset-0 hud-grid opacity-70" />
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[60vh] bg-[radial-gradient(ellipse_at_top,var(--hud-glow),transparent_60%)] opacity-25" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-hud/20 bg-void/85 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
          <NavLink to="/" className="flex items-center gap-3" data-testid="brand-home-link" onClick={() => sfx.nav()}>
            <LogoMark />
            <div className="leading-tight">
              <div className="font-heading text-base font-bold tracking-[0.18em] text-ink hud-glow-text">
                ECHO<span className="text-hud">//</span>NINE
              </div>
              <div className="hidden font-mono text-[9px] uppercase tracking-[0.28em] text-dim sm:block">Deep Space Research Division</div>
            </div>
          </NavLink>

          <div
            className="ml-4 hidden items-center gap-2 border border-crit/40 bg-crit/[0.07] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-crit md:flex"
            data-testid="header-mission-status"
          >
            <StatusDot className="text-crit" />
            Signal Acquired · ORPHEUS-9
          </div>

          <div className="hidden border-l border-white/10 pl-3 font-mono text-[9px] uppercase tracking-[.16em] text-dim xl:block">Mission ID <span className="text-ink">E9-ORPHEUS-09</span></div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <div className="hidden text-right font-mono leading-tight xl:block">
              <div className="text-[9px] uppercase tracking-[0.22em] text-dim">Mission Elapsed</div>
              <div className="text-xs tabular-nums text-ink" data-testid="header-met">{met(now, LAUNCH_EPOCH)}</div>
            </div>
            <div className="hidden text-right font-mono leading-tight lg:block">
              <div className="text-[9px] uppercase tracking-[0.22em] text-dim">Since AOS</div>
              <div className="text-xs tabular-nums text-warn">{met(now, AOS_EPOCH)}</div>
            </div>
            <div className="hidden text-right font-mono leading-tight sm:block">
              <div className="text-[9px] uppercase tracking-[0.22em] text-dim">{utcDate(date)} UTC</div>
              <div className="text-sm tabular-nums text-hud" data-testid="header-utc-clock">{utcClock(date)}</div>
            </div>

            <div className="flex items-center gap-1 border-l border-white/10 pl-2 sm:pl-3">
              <button type="button" aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)} className="grid size-10 place-items-center border border-white/10 text-dim hover:border-hud/40 hover:text-hud lg:hidden">{mobileNavOpen ? <Close className="size-4"/> : <Menu className="size-4"/>}</button>
              <button type="button" aria-label="Show latest mission alert" onClick={() => toast.error("ANOMALY-ALPHA · signal source offset +13.7 AU", { description: "Triangulation confidence 71% · telemetry remains stable" })} className="relative grid size-10 place-items-center border border-white/10 text-dim hover:border-crit/50 hover:text-crit"><Bell className="size-4"/><span className="absolute right-2 top-2 size-1.5 rounded-full bg-crit"/></button>
              <IconToggle
                testId="accent-cycle-btn"
                label={`Accent: ${ACCENTS[settings.accent].label}`}
                className="max-[460px]:hidden"
                onClick={cycleAccent}
              >
                <span className="size-3 rotate-45 border border-hud bg-hud/40 shadow-[0_0_10px_var(--hud)]" />
              </IconToggle>
              <IconToggle
                testId="night-ops-toggle-btn"
                label={settings.nightOps ? "Disable night ops" : "Enable night ops"}
                active={settings.nightOps}
                className="max-[460px]:hidden"
                onClick={() => {
                  update({ nightOps: !settings.nightOps });
                  sfx.toggle();
                }}
              >
                {settings.nightOps ? <Moon className="size-4" /> : <Sun className="size-4" />}
              </IconToggle>
              <IconToggle
                testId="sound-toggle-btn"
                label={settings.sound ? "Mute sound" : "Unmute sound"}
                active={settings.sound}
                onClick={() => {
                  update({ sound: !settings.sound });
                  if (!settings.sound) setTimeout(() => sfx.toggle(), 30);
                }}
              >
                {settings.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </IconToggle>
              <IconToggle testId="settings-open-btn" label="Open HUD settings" className="max-[460px]:hidden" onClick={() => setSettingsOpen(true)}>
                <Settings2 className="size-4" />
              </IconToggle>
            </div>
          </div>
        </div>

        {/* Mobile / tablet nav */}
        <nav className={cn(mobileNavOpen ? "flex" : "hidden", "no-scrollbar flex-wrap gap-1 border-t border-white/5 px-3 py-2 lg:hidden")} aria-label="Primary">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              onClick={() => sfx.nav()}
              onClickCapture={() => setMobileNavOpen(false)}
              data-testid={`mobile-nav-${n.id}`}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-[background-color,border-color,color] duration-200",
                  isActive ? "border-hud/60 bg-hud/10 text-hud" : "border-white/10 text-dim hover:text-ink",
                )
              }
            >
              <n.icon className="size-3.5" />
              {n.short}
            </NavLink>
          ))}
          <button type="button" onClick={() => { setSettingsOpen(true); setMobileNavOpen(false); }} className="flex min-h-10 items-center gap-1.5 border border-white/10 px-3 font-mono text-[10px] uppercase tracking-wider text-dim hover:border-hud/40 hover:text-hud"><Settings2 className="size-3.5"/>Settings</button>
        </nav>
      </header>

      <div className="relative flex">
        {/* Side rail */}
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem-2rem)] w-64 shrink-0 flex-col border-r border-white/[0.06] bg-void/40 px-3 py-5 backdrop-blur-sm lg:flex">
          <div className="mb-3 px-3 font-mono text-[9px] uppercase tracking-[0.3em] text-dim">Mission Modules</div>
          <nav className="flex flex-col gap-1" aria-label="Primary">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                onClick={() => sfx.nav()}
                data-testid={`nav-${n.id}-btn`}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 border px-3 py-2.5 transition-[background-color,border-color,color] duration-200",
                    isActive
                      ? "border-hud/40 bg-hud/[0.08] text-hud"
                      : "border-transparent text-dim hover:border-white/10 hover:bg-white/[0.02] hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute -left-3 top-0 h-full w-[2px] bg-hud shadow-[0_0_12px_var(--hud)]"
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      />
                    )}
                    <span className="font-mono text-[10px] text-hud/60">{n.code}</span>
                    <n.icon className="size-4" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{n.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <button type="button" onClick={() => setSettingsOpen(true)} className="mt-2 flex items-center gap-3 border border-transparent px-3 py-2.5 text-dim transition-colors hover:border-white/10 hover:bg-white/[.02] hover:text-hud"><span className="font-mono text-[10px] text-hud/60">07</span><Settings2 className="size-4"/><span className="font-mono text-[11px] uppercase tracking-[0.14em]">System Settings</span></button>

          <div className="mt-auto space-y-3 border-t border-white/[0.06] px-3 pt-4 font-mono text-[10px] uppercase tracking-[0.18em]">
            <div className="flex items-center justify-between text-dim">
              <span>Uplink</span>
              <span className="text-ok">DSS-14</span>
            </div>
            <div className="flex items-center justify-between text-dim">
              <span>Palette</span>
              <span className="text-hud">{ACCENTS[settings.accent].status}</span>
            </div>
            <div className="flex items-center justify-between text-dim">
              <span>Clearance</span>
              <span className="text-warn">LEVEL 9</span>
            </div>
          </div>
        </aside>

        <main className="relative min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Status ticker */}
      <footer className="fixed inset-x-0 bottom-0 z-30 flex h-8 items-center overflow-hidden border-t border-hud/15 bg-void/90 backdrop-blur-md">
        <div className="z-10 flex h-full shrink-0 items-center gap-2 border-r border-hud/20 bg-void px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-hud">
          <StatusDot className="text-hud" /> Live
        </div>
        <div className="flex min-w-0 flex-1 overflow-hidden">
          <div className="marquee flex shrink-0 gap-10 whitespace-nowrap pl-6 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i}>
                <span className="mr-2 text-hud/60">◆</span>
                {t}
              </span>
            ))}
          </div>
        </div>
      </footer>

      {settings.crt && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]" data-testid="crt-overlay">
          <div className="crt-scanlines absolute inset-0 opacity-60" />
          <div className="crt-vignette absolute inset-0" />
          <div className="crt-bar absolute inset-x-0 top-0" />
        </div>
      )}

      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <BootSequence />
      <Toaster theme="dark" />
    </div>
  );
}

function IconToggle({
  children,
  label,
  onClick,
  active,
  testId,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  testId: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      data-testid={testId}
      aria-pressed={active}
      className={cn(
        "grid size-8 place-items-center border transition-[background-color,border-color,color] duration-200",
        active ? "border-hud/40 bg-hud/10 text-hud" : "border-white/10 text-dim hover:border-hud/40 hover:text-hud",
        className,
      )}
    >
      {children}
    </button>
  );
}
