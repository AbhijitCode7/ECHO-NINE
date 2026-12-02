import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, type TooltipContentProps } from "recharts";
import type { TelemetryPoint } from "@/hooks/useTelemetry";

type TelemetryKey = "snr" | "power" | "temperatureK" | "velocity";

const METRIC_FORMAT: Record<TelemetryKey, { unit: string; digits: number }> = {
  snr: { unit: "dB", digits: 1 },
  power: { unit: "W", digits: 1 },
  temperatureK: { unit: "K", digits: 1 },
  velocity: { unit: "km/s", digits: 3 },
};

type TelemetryTooltipProps = TooltipContentProps & {
  dataKey: TelemetryKey;
  color: string;
  dismissed: boolean;
};

function TelemetryTooltip({ active, label, payload, dataKey, color, dismissed }: TelemetryTooltipProps) {
  const rawValue = payload[0]?.value;
  const value = rawValue == null ? Number.NaN : Number(rawValue);
  const visible = Boolean(active && !dismissed && Number.isFinite(value));
  const format = METRIC_FORMAT[dataKey];

  return (
    <motion.div
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -3 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="flex h-[22px] w-full min-w-0 items-center justify-between gap-2 overflow-hidden border border-white/10 bg-[#08111d]/95 px-2 font-mono text-[9px] leading-3 shadow-[0_4px_12px_rgba(0,0,0,.24)]"
      aria-hidden={!visible}
    >
      <span className="min-w-0 truncate text-[#91a4b8]">{visible ? String(label ?? "LIVE SAMPLE") : ""}</span>
      <span className="shrink-0" style={{ color }}>{visible ? `${value.toFixed(format.digits)} ${format.unit}` : ""}</span>
    </motion.div>
  );
}

export default function TelemetryLineChart({ data, dataKey, color }: { data: TelemetryPoint[]; dataKey: TelemetryKey; color: string }) {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const dismissTooltip = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };
    window.addEventListener("keydown", dismissTooltip);
    return () => window.removeEventListener("keydown", dismissTooltip);
  }, []);

  const content = (props: TooltipContentProps) => <TelemetryTooltip {...props} dataKey={dataKey} color={color} dismissed={dismissed} />;

  return (
    <div className="h-24 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 29, right: 4, bottom: 0, left: 4 }} onMouseMove={() => setDismissed(false)}>
          <XAxis dataKey="label" hide />
          <Tooltip
            content={content}
            position={{ x: 8, y: 3 }}
            allowEscapeViewBox={{ x: false, y: false }}
            animationDuration={150}
            wrapperStyle={{
              width: "calc(100% - 16px)",
              pointerEvents: "none",
              // Keep the wrapper present so the custom content can animate out on pointer leave.
              visibility: "visible",
              zIndex: 2,
            }}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={1.7}
            dot={false}
            activeDot={{ r: 3, fill: color, stroke: "#08111d" }}
            isAnimationActive
            animationDuration={400}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
