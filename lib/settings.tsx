import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { configureSfx } from "@/lib/sfx";

export type Accent = "cyan" | "amber" | "red";

export const ACCENTS: Record<Accent, { hex: string; label: string; status: string }> = {
  cyan: { hex: "#00F0FF", label: "Cyan", status: "TACTICAL NOMINAL" },
  amber: { hex: "#FFB703", label: "Amber", status: "TELEMETRY CAUTION" },
  red: { hex: "#FF2E63", label: "Red Alert", status: "SIGNAL ANOMALY" },
};

export const ACCENT_ORDER: Accent[] = ["cyan", "amber", "red"];

export interface Settings {
  accent: Accent;
  nightOps: boolean;
  crt: boolean;
  sound: boolean;
  volume: number;
  bootOnStart: boolean;
}

const DEFAULTS: Settings = { accent: "cyan", nightOps: false, crt: true, sound: true, volume: 0.5, bootOnStart: true };
const STORAGE_KEY = "echo9:settings";

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return DEFAULTS;
  }
}

interface SettingsCtx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  accentHex: string;
  booting: boolean;
  replayBoot: () => void;
  finishBoot: () => void;
}

const Ctx = createContext<SettingsCtx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load);
  const [booting, setBooting] = useState<boolean>(() => load().bootOnStart);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = settings.accent;
    root.dataset.night = String(settings.nightOps);
    configureSfx(settings.sound, settings.volume);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setSettings(DEFAULTS), []);
  const replayBoot = useCallback(() => setBooting(true), []);
  const finishBoot = useCallback(() => setBooting(false), []);

  const value = useMemo<SettingsCtx>(
    () => ({ settings, update, reset, accentHex: ACCENTS[settings.accent].hex, booting, replayBoot, finishBoot }),
    [settings, update, reset, booting, replayBoot, finishBoot],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSettings must be used inside SettingsProvider");
  return v;
}