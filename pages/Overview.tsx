import { useEffect, useState } from "react";
import { EVENT_POOL, INITIAL_EVENTS, type EventLevel } from "@/data/mission";
import { useTelemetry } from "@/hooks/useTelemetry";
import { PageHeading, Panel, Metric, TelemetryChart, Subsystems, RadarScope } from "@/pages/mission-ui";

const eventTone: Record<EventLevel, string> = { INFO: "text-hud", WARN: "text-warn", CRIT: "text-crit", SIG: "text-crit" };

export default function Overview() {
  const telemetry = useTelemetry();
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [alerts, setAlerts] = useState(INITIAL_EVENTS.filter((event) => event.level !== "INFO"));
  useEffect(() => {
    const timer = window.setInterval(() => {
      const event = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
      setEvents((current) => [event, ...current].slice(0, 8));
      if (event.level !== "INFO") setAlerts((current) => [event, ...current].slice(0, 4));
    }, 24000);
    return () => window.clearInterval(timer);
  }, []);

  return <>
    <PageHeading eyebrow="Module 01 · 2096 flight overview" title="The signal is no longer silent">
      <button onClick={telemetry.boost} className="min-h-10 border border-hud/40 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-hud transition-colors hover:bg-hud/10">Request high-rate burst</button>
    </PageHeading>
    <div className="space-y-5">
      <Panel title="ORPHEUS-9 · SPACECRAFT STATUS" detail="MISSION ACTIVE · DSS-14 LOCK">
        <div className="grid grid-cols-2 divide-x divide-y divide-white/[.08] sm:grid-cols-3 xl:grid-cols-6">
          <Metric label="Distance from Earth" value={(telemetry.distanceKm / 149_597_870.7).toFixed(2)} suffix="AU"/>
          <Metric label="Velocity" value={telemetry.velocity.toFixed(3)} suffix="km/s"/>
          <Metric label="RTG power" value={telemetry.power.toFixed(1)} suffix="W" tone="warn"/>
          <Metric label="Hull integrity" value={telemetry.hullIntegrity.toFixed(1)} suffix="%" tone="ink"/>
          <Metric label="Carrier SNR" value={telemetry.snr.toFixed(1)} suffix="dB"/>
          <Metric label="Last comm" value={`${Math.floor((Date.now() - telemetry.lastCommAt) / 1000)}s`} suffix="ago" tone="ink"/>
        </div>
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel title="CARRIER SNR" detail={`${telemetry.snr.toFixed(1)} dB`}><div className="p-3"><TelemetryChart data={telemetry.history} dataKey="snr" color="var(--hud)"/><p className="font-mono text-[9px] text-dim">60 SAMPLES · DSS-14 LOCK STABLE</p></div></Panel>
        <Panel title="RTG OUTPUT" detail={`${telemetry.power.toFixed(1)} W`}><div className="p-3"><TelemetryChart data={telemetry.history} dataKey="power" color="#ffb547"/><p className="font-mono text-[9px] text-dim">DECAY MODEL · EXPECTED</p></div></Panel>
        <Panel title="HULL TEMPERATURE" detail={`${telemetry.temperatureK.toFixed(1)} K`}><div className="p-3"><TelemetryChart data={telemetry.history} dataKey="temperatureK" color="#7bb8da"/><p className="font-mono text-[9px] text-dim">THERMAL ENVELOPE · NOMINAL</p></div></Panel>
        <Panel title="VELOCITY" detail={`${telemetry.velocity.toFixed(3)} km/s`}><div className="p-3"><TelemetryChart data={telemetry.history} dataKey="velocity" color="#8ad8ad"/><p className="font-mono text-[9px] text-dim">HELIOCENTRIC · OUTBOUND</p></div></Panel>
      </div>
      <Panel title="SPACE RADAR · HELIOCENTRIC VIEW" detail="SELECT A CONTACT"><RadarScope/></Panel>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
        <Panel title="RECENT MISSION EVENTS" detail="LIVE FEED"><div className="divide-y divide-white/[.07]">{events.map((event,index)=><div key={`${event.source}-${index}`} className="flex flex-wrap items-start gap-3 px-4 py-3 font-mono text-[10px]"><span className={eventTone[event.level]}>[{event.level}]</span><span className="w-16 shrink-0 text-dim">{event.source}</span><span className="min-w-0 flex-1 text-ink/80">{event.msg}</span><span className="ml-auto text-[9px] text-dim">T−{index+1}m</span></div>)}</div></Panel>
        <div className="space-y-5">
          <Panel title="ACTIVE ALERTS" detail={`${alerts.length} UNACKNOWLEDGED`}><div className="divide-y divide-white/[.07]">{alerts.map((alert,index)=><div key={`${alert.source}-${index}`} className="flex gap-3 p-3"><span className={`font-mono text-[9px] ${eventTone[alert.level]}`}>{alert.level}</span><div className="min-w-0 flex-1"><p className="font-mono text-[9px] text-dim">{alert.source}</p><p className="mt-1 text-xs leading-5 text-ink">{alert.msg}</p></div><button aria-label={`Acknowledge ${alert.source} alert`} onClick={()=>setAlerts((current)=>current.filter((_,i)=>i!==index))} className="min-h-9 px-2 font-mono text-[9px] text-hud hover:bg-hud/10">ACK</button></div>)}{alerts.length===0&&<p className="p-4 font-mono text-xs text-ok">All current alerts acknowledged.</p>}</div></Panel>
          <Panel title="SUBSYSTEM HEALTH" detail="7 ONLINE"><div className="p-3"><Subsystems/></div></Panel>
        </div>
      </div>
    </div>
  </>;
}
