import { useCallback, useEffect, useRef, useState } from "react";
import { AU_KM, utcClock } from "@/lib/format";

export interface TelemetryPoint {
  i: number;
  label: string;
  snr: number;
  drift: number;
  power: number;
  rx: number;
  velocity: number;
  temperatureK: number;
}

export interface Telemetry {
  distanceKm: number;
  velocity: number;
  power: number;
  busV: number;
  snr: number;
  rx: number;
  drift: number;
  hullK: number;
  hullIntegrity: number;
  temperatureK: number;
  lastCommAt: number;
  wheel: number;
  fuel: number;
  history: TelemetryPoint[];
}

const walk = (v: number, target: number, amp: number, pull = 0.15) => v + (target - v) * pull + (Math.random() - 0.5) * amp;

function seed(): Telemetry {
  const now = Date.now();
  const history: TelemetryPoint[] = [];
  let snr = 4.2, drift = 0, power = 187.3, rx = -158.4, velocity = 16.942, temperatureK = 41.8;
  for (let i = 0; i < 60; i++) {
    snr = walk(snr, 4.2, 0.9);
    drift = walk(drift, 0, 2.4);
    power = walk(power, 187.3, 0.35);
    rx = walk(rx, -158.4, 0.7);
    velocity = walk(velocity, 16.942, 0.002);
    temperatureK = walk(temperatureK, 41.8, 0.16);
    history.push({ i, label: utcClock(new Date(now - (60 - i) * 1000)), snr, drift, power, rx, velocity, temperatureK });
  }
  return {
    distanceKm: 104.62 * AU_KM, velocity, power, busV: 30.1, snr, rx, drift, hullK: temperatureK, hullIntegrity: 86.2, temperatureK, lastCommAt: now, wheel: 3120, fuel: 11.42, history,
  };
}

/** Live-ticking local telemetry stream. `boost()` simulates a short high-rate burst. */
export function useTelemetry() {
  const [t, setT] = useState<Telemetry>(seed);
  const boostRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      setT((p) => {
        const b = boostRef.current > 0 ? 6 : 0;
        if (boostRef.current > 0) boostRef.current -= 1;
        const last = p.history[p.history.length - 1];
        const snr = walk(p.snr, 4.2 + b, 0.9, b ? 0.5 : 0.15);
        const drift = walk(p.drift, 0, 2.4);
        const power = walk(p.power, 187.3, 0.35);
        const rx = walk(p.rx, -158.4 + b, 0.7, b ? 0.5 : 0.15);
        const velocity = walk(p.velocity, 16.942, 0.001);
        const temperatureK = walk(p.temperatureK, 41.8, 0.14);
        const point: TelemetryPoint = { i: last.i + 1, label: utcClock(new Date()), snr, drift, power, rx, velocity, temperatureK };
        return {
          distanceKm: p.distanceKm + p.velocity * 1.5,
          velocity,
          power,
          busV: walk(p.busV, 30.1, 0.04),
          snr,
          rx,
          drift,
          hullK: temperatureK,
          hullIntegrity: p.hullIntegrity,
          temperatureK,
          lastCommAt: Math.random() < 0.06 ? Date.now() : p.lastCommAt,
          wheel: Math.round(walk(p.wheel, 3120, 8)),
          fuel: p.fuel,
          history: [...p.history.slice(1), point],
        };
      });
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const boost = useCallback(() => {
    boostRef.current = 8;
  }, []);

  return { ...t, boost };
}
