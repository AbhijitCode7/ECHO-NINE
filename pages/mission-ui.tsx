import { lazy, Suspense, useId, useMemo, type ReactNode } from "react";
import { motion } from "motion/react";
import { SUBSYSTEMS } from "@/data/mission";
import { cn } from "@/lib/utils";
import type { TelemetryPoint } from "@/hooks/useTelemetry";

const TelemetryLineChart = lazy(() => import("@/pages/TelemetryLineChart"));
export { RadarScope } from "@/components/hud/RadarScope";

export function PageHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[.28em] text-hud">{eyebrow}</p>
        <h1 className="mt-2 font-heading text-2xl tracking-tight text-ink sm:text-3xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, detail, children, className }: { title?: string; detail?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden border border-white/10 bg-panel/65 shadow-[0_18px_60px_rgba(0,0,0,.16)]", className)}>
      {title && (
        <header className="flex items-center justify-between border-b border-white/[.08] px-4 py-3">
          <span className="font-mono text-[10px] uppercase tracking-[.2em] text-dim">{title}</span>
          {detail && <span className="font-mono text-[10px] text-hud">{detail}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Metric({ label, value, suffix, tone = "hud" }: { label: string; value: string; suffix?: string; tone?: "hud" | "warn" | "crit" | "ink" }) {
  const toneClass = { hud: "text-hud", warn: "text-warn", crit: "text-crit", ink: "text-ink" }[tone];
  return (
    <div className="border-l border-white/10 px-3 py-2 first:border-l-0">
      <p className="font-mono text-[9px] uppercase tracking-[.18em] text-dim">{label}</p>
      <p className={cn("mt-1 font-heading text-lg tabular-nums", toneClass)}>{value}<span className="ml-1 text-[10px] text-dim">{suffix}</span></p>
    </div>
  );
}

export function Sparkline({ values, color = "var(--hud)" }: { values: number[]; color?: string }) {
  const gradientId = `spark-${useId().replace(/:/g, "")}`;
  const points = useMemo(() => {
    if (!values.length) return "0,20 100,20";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    return values.map((value, index) => `${(index / Math.max(1, values.length - 1)) * 100},${36 - ((value - min) / range) * 31}`).join(" ");
  }, [values]);

  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-14 w-full overflow-visible" aria-hidden="true">
      <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop stopColor={color} stopOpacity=".28"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
      <polyline points={`0,40 ${points} 100,40`} fill={`url(#${gradientId})`} stroke="none"/>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
    </svg>
  );
}

export function TelemetryChart({ data, dataKey, color }: { data: TelemetryPoint[]; dataKey: "snr" | "power" | "temperatureK" | "velocity"; color: string }) {
  return <Suspense fallback={<div className="h-24 animate-pulse bg-white/[.02]"/>}><TelemetryLineChart data={data} dataKey={dataKey} color={color}/></Suspense>;
}

export function Subsystems() {
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
      {SUBSYSTEMS.map((system) => {
        const statusClass = system.status === "CRITICAL" ? "text-crit" : system.status === "CAUTION" ? "text-warn" : "text-ok";
        return (
          <div key={system.id} className="border border-white/[.08] bg-black/10 p-3">
            <div className="flex justify-between gap-3 font-mono text-[10px]">
              <span className="text-ink">{system.code} · {system.name}</span>
              <span className={statusClass}>{system.status}</span>
            </div>
            <div className="mt-3 h-1 overflow-hidden bg-white/10"><motion.div initial={{ width: 0 }} animate={{ width: `${system.health}%` }} transition={{ duration: .7 }} className={cn("h-full", system.status === "CRITICAL" ? "bg-crit" : system.status === "CAUTION" ? "bg-warn" : "bg-ok")}/></div>
            <p className="mt-2 font-mono text-[9px] text-dim">{system.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
