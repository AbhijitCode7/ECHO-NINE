import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ACCENTS, ACCENT_ORDER, useSettings, type Settings } from "@/lib/settings";
import { sfx } from "@/lib/sfx";
import { HudButton, Label } from "@/components/hud/Panel";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TOGGLES: { key: keyof Pick<Settings, "nightOps" | "crt" | "sound" | "bootOnStart">; label: string; hint: string }[] = [
  { key: "nightOps", label: "Night Ops Mode", hint: "Dimmed surfaces, reduced glow" },
  { key: "crt", label: "CRT Effects", hint: "Scanlines, flicker, vignette" },
  { key: "sound", label: "UI Sound", hint: "Synthesized feedback tones" },
  { key: "bootOnStart", label: "Boot Intro On Load", hint: "Play kernel sequence at startup" },
];

export default function SettingsSheet({ open, onOpenChange }: Props) {
  const { settings, update, reset, replayBoot } = useSettings();

  return (
    <Sheet open={open} onOpenChange={(o) => onOpenChange(o)}>
      <SheetContent side="right" className="w-full border-l border-hud/25 bg-panel/95 backdrop-blur-xl sm:max-w-sm" data-testid="settings-sheet">
        <SheetHeader>
          <SheetTitle className="font-heading text-sm uppercase tracking-[0.2em] text-hud">HUD Configuration</SheetTitle>
          <SheetDescription className="text-xs text-dim">Preferences persist locally on this console.</SheetDescription>
        </SheetHeader>

        <div className="hud-scroll flex-1 space-y-7 overflow-y-auto px-4 pb-6">
          <div>
            <Label className="mb-3">Accent Palette</Label>
            <div className="grid gap-2">
              {ACCENT_ORDER.map((a) => (
                <button
                  key={a}
                  type="button"
                  data-testid={`theme-accent-${a}-btn`}
                  onClick={() => {
                    update({ accent: a });
                    sfx.toggle();
                  }}
                  className={cn(
                    "flex items-center gap-3 border px-3 py-2.5 text-left transition-[border-color,background-color] duration-200",
                    settings.accent === a ? "border-white/30 bg-white/[0.05]" : "border-white/10 hover:border-white/25",
                  )}
                >
                  <span className="size-3.5 rotate-45" style={{ background: ACCENTS[a].hex, boxShadow: `0 0 12px ${ACCENTS[a].hex}` }} />
                  <span className="flex-1">
                    <span className="block font-mono text-xs uppercase tracking-[0.16em] text-ink">{ACCENTS[a].label}</span>
                    <span className="block font-mono text-[10px] tracking-[0.14em] text-dim">{ACCENTS[a].status}</span>
                  </span>
                  {settings.accent === a && <span className="font-mono text-[10px] text-ink">ACTIVE</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-3">Display & Audio</Label>
            <div className="divide-y divide-white/[0.06] border border-white/10">
              {TOGGLES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="switch"
                  aria-checked={settings[t.key]}
                  data-testid={`setting-${t.key}-toggle`}
                  onClick={() => {
                    update({ [t.key]: !settings[t.key] } as Partial<Settings>);
                    sfx.toggle();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition-colors duration-200 hover:bg-white/[0.03]"
                >
                  <span>
                    <span className="block font-mono text-xs uppercase tracking-[0.14em] text-ink">{t.label}</span>
                    <span className="block text-[11px] text-dim">{t.hint}</span>
                  </span>
                  <span className={cn("relative h-4 w-8 border transition-colors duration-200", settings[t.key] ? "border-hud bg-hud/25" : "border-white/20")}>
                    <span
                      className={cn(
                        "absolute top-0.5 size-2.5 transition-[left,background-color] duration-200",
                        settings[t.key] ? "left-[18px] bg-hud" : "left-0.5 bg-dim",
                      )}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <Label>Volume</Label>
              <span className="font-mono text-xs tabular-nums text-hud">{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              aria-label="Volume"
              data-testid="setting-volume-slider"
              onChange={(e) => update({ volume: Number(e.target.value) })}
              onPointerUp={() => sfx.toggle()}
              className="hud-range"
              style={{ ["--pct" as string]: `${settings.volume * 100}%` }}
            />
          </div>

          <div className="grid gap-2">
            <HudButton
              size="md"
              data-testid="settings-replay-boot-btn"
              onClick={() => {
                onOpenChange(false);
                replayBoot();
              }}
            >
              Replay Boot Sequence
            </HudButton>
            <HudButton
              size="md"
              variant="warn"
              data-testid="settings-reset-btn"
              onClick={() => {
                reset();
                toast("Preferences restored to factory defaults");
              }}
            >
              Reset Preferences
            </HudButton>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
