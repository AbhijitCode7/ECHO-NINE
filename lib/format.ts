import { useEffect, useState } from "react";

export const AU_KM = 149_597_870.7;
export const C_KMS = 299_792.458;
export const MISSION_CLOCK_EPOCH = Date.UTC(2096, 2, 11, 19, 3, 11);

export const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export function lightTime(km: number): string {
  const s = Math.floor(km / C_KMS);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
}

export function utcClock(d: Date): string {
  return d.toISOString().slice(11, 19);
}

export function utcDate(d: Date): string {
  return d.toISOString().slice(0, 10).replace(/-/g, ".");
}

/** Mission elapsed time since a UTC epoch (ms). */
export function met(now: number, epoch: number): string {
  const diff = Math.max(0, now - epoch);
  const days = Math.floor(diff / 86_400_000);
  const rem = diff % 86_400_000;
  const h = Math.floor(rem / 3_600_000);
  const m = Math.floor((rem % 3_600_000) / 60_000);
  const s = Math.floor((rem % 60_000) / 1000);
  return `${days.toLocaleString("en-US")}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** A local mission clock anchored to first acquisition in the fictional timeline. */
export function useMissionNow(intervalMs = 1000): number {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(MISSION_CLOCK_EPOCH);
  useEffect(() => {
    const tick = () => setNow(MISSION_CLOCK_EPOCH + Date.now() - startedAt);
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, startedAt]);
  return now;
}

/** Deterministic PRNG so starfields are stable across renders. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
