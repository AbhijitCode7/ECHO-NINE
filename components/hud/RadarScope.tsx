import { useId, useState } from "react";
import { CELESTIAL, type CelestialObject } from "@/data/mission";
import { seeded } from "@/lib/format";

const makeRandom = seeded(918);
const stars = Array.from({ length: 54 }, (_, index) => ({
  x: makeRandom() * 600,
  y: makeRandom() * 600,
  radius: makeRandom() * 1.3 + .35,
  opacity: makeRandom() * .36 + .12,
  pulse: index % 7 === 0,
}));
const contacts = CELESTIAL.filter((body) => body.kind !== "belt");
const CONTACT_LABELS = ["orpheus", "anomaly"] as const;
const LABEL_FONT_SIZE = 10;
const LABEL_HALF_HEIGHT = 7;
const LABEL_GAP = 6;

function layoutContactLabels(zoom: number) {
  const labels = CONTACT_LABELS.map((id) => {
    const body = contacts.find((contact) => contact.id === id)!;
    const angle = body.angle * Math.PI / 180;
    const markerRadius = Math.min(Math.sqrt(body.au) * 20 + 14, 260) * zoom;
    const halfWidth = body.name.length * LABEL_FONT_SIZE * .3;
    const radialTextExtent = halfWidth * Math.abs(Math.cos(angle)) + LABEL_HALF_HEIGHT * Math.abs(Math.sin(angle));
    const markerClearance = (body.size + 7) * zoom;
    const safeRadius = 260 - Math.hypot(halfWidth, LABEL_HALF_HEIGHT) - 5;
    const radius = Math.max(0, Math.min(markerRadius - radialTextExtent - markerClearance - LABEL_GAP, safeRadius));

    return { body, angle, radius, halfWidth, halfHeight: LABEL_HALF_HEIGHT };
  });

  const [orpheus, anomaly] = labels;
  const orpheusX = 300 + Math.cos(orpheus.angle) * orpheus.radius;
  const orpheusY = 300 + Math.sin(orpheus.angle) * orpheus.radius;
  const anomalyX = 300 + Math.cos(anomaly.angle) * anomaly.radius;
  const anomalyY = 300 + Math.sin(anomaly.angle) * anomaly.radius;
  const horizontalGap = Math.max(
    anomalyX - anomaly.halfWidth - (orpheusX + orpheus.halfWidth),
    orpheusX - orpheus.halfWidth - (anomalyX + anomaly.halfWidth),
  );
  const verticalGap = anomalyY - anomaly.halfHeight - (orpheusY + orpheus.halfHeight);

  // Keep the nearby pair vertically separated by moving the lower label inward along its own orbital ray.
  if (horizontalGap < LABEL_GAP && verticalGap < LABEL_GAP && Math.sin(anomaly.angle) < 0) {
    const targetY = orpheusY + orpheus.halfHeight + LABEL_GAP + anomaly.halfHeight;
    anomaly.radius = Math.max(0, Math.min(anomaly.radius, (targetY - 300) / Math.sin(anomaly.angle)));
  }

  return labels.map(({ body, angle, radius }) => ({
    body,
    x: 300 + Math.cos(angle) * radius,
    y: 300 + Math.sin(angle) * radius,
  }));
}

export function RadarScope() {
  const radarClipId = `radar-clip-${useId().replace(/:/g, "")}`;
  const [selected, setSelected] = useState<CelestialObject>(CELESTIAL.find((body) => body.id === "orpheus")!);
  const [zoom, setZoom] = useState(1);
  const zoomTransform = `translate(300 300) scale(${zoom}) translate(-300 -300)`;

  const position = (body: CelestialObject) => {
    const radius = Math.min(Math.sqrt(body.au) * 20 + 14, 260);
    const angle = body.angle * Math.PI / 180;
    return { x: 300 + Math.cos(angle) * radius, y: 300 + Math.sin(angle) * radius };
  };

  const craft = position(contacts.find((body) => body.id === "orpheus")!);
  const anomaly = position(contacts.find((body) => body.id === "anomaly")!);
  const contactLabels = layoutContactLabels(zoom);
  const details = [
    { label: "DISTANCE", value: `${selected.au.toFixed(2)} AU` },
    { label: "RA / DEC", value: `${(12 + Math.abs(selected.angle / 15)).toFixed(2)}h / ${(-28.9 + selected.angle / 90).toFixed(1)}°` },
    { label: "RANGE", value: `${Math.max(1, Math.round(selected.au * 499))} light-min` },
    ...selected.data,
  ];

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_250px]">
      <div className="relative min-h-[390px] bg-[#030814] p-4">
        <div className="absolute right-5 top-5 z-10 flex gap-1">
          <button aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(.65, +(value - .15).toFixed(2)))} className="size-10 border border-hud/30 bg-void/90 font-mono text-lg text-hud hover:bg-hud/10">−</button>
          <button aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.6, +(value + .15).toFixed(2)))} className="size-10 border border-hud/30 bg-void/90 font-mono text-lg text-hud hover:bg-hud/10">+</button>
        </div>

        <svg viewBox="0 0 600 600" className="h-full max-h-[520px] w-full" role="group" aria-label="Interactive deep-space radar">
          <defs>
            <radialGradient id="radarGlow"><stop stopColor="var(--hud)" stopOpacity=".18"/><stop offset="1" stopColor="var(--hud)" stopOpacity="0"/></radialGradient>
            <filter id="radarBlur"><feGaussianBlur stdDeviation="3"/></filter>
            <clipPath id={radarClipId} clipPathUnits="userSpaceOnUse"><circle cx="300" cy="300" r="260"/></clipPath>
          </defs>
          <g clipPath={`url(#${radarClipId})`}>
            <circle cx="300" cy="300" r="260" fill="url(#radarGlow)" opacity=".4"/>

            <g transform={zoomTransform}>
              {stars.map((star, index) => <circle key={index} cx={star.x} cy={star.y} r={star.radius} fill="#dce8f2" opacity={star.opacity} className={star.pulse ? "pulse-soft" : undefined} style={{ animationDelay: `${index % 7 * .3}s` }}/>) }
              {[65, 130, 195].map((radius) => (
                <g key={radius}>
                  <circle cx="300" cy="300" r={radius} fill="none" stroke="var(--hud)" strokeOpacity=".16"/>
                  <text x="304" y={296 - radius} fill="#6d8195" fontSize="8" fontFamily="monospace">{Math.round((radius - 14) ** 2 / 400)} AU</text>
                </g>
              ))}
              {CELESTIAL.filter((body) => body.kind === "planet").map((body) => <circle key={`orbit-${body.id}`} cx="300" cy="300" r={Math.sqrt(body.au) * 20 + 14} fill="none" stroke="var(--hud)" strokeOpacity=".08" strokeDasharray="2 8"/>)}
              {[0, 45, 90, 135].map((angle) => <path key={angle} d="M300 40V560M40 300H560" transform={`rotate(${angle} 300 300)`} stroke="var(--hud)" strokeOpacity=".1"/>)}
            </g>

            <g className="radar-sweep"><path d="M300 300 L300 40 A260 260 0 0 1 485 485 Z" fill="var(--hud)" opacity=".1"/><path d="M300 300 L300 40" stroke="var(--hud)" strokeWidth="2" opacity=".7"/></g>

            <g transform={zoomTransform}>
              <path d={`M300 300 L${craft.x} ${craft.y} L${anomaly.x} ${anomaly.y}`} fill="none" stroke="#ff4757" strokeOpacity=".5" strokeDasharray="4 6" className="dash-flow"/>
              <circle cx="300" cy="300" r="5" fill="#ffd27a" filter="url(#radarBlur)"/>
              {contacts.map((body) => {
                const { x, y } = position(body);
                const active = selected.id === body.id;
                return (
                  <g key={body.id} role="button" tabIndex={0} aria-label={`Select ${body.name}`} aria-pressed={active} className="cursor-pointer outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-hud" onClick={() => setSelected(body)} onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(body);
                    }
                  }}>
                    <circle cx={x} cy={y} r={active ? body.size + 7 : body.size + 3} fill={body.color} opacity={active ? .2 : .08} className={body.kind === "anomaly" ? "pulse-soft" : undefined}/>
                    <circle cx={x} cy={y} r={Math.max(body.size, 2)} fill={body.color} stroke={active ? "white" : "none"}/>
                    {body.id !== "orpheus" && body.id !== "anomaly" && <text x={x + 8} y={y - 8} fill={active ? "white" : "#91a4b8"} fontSize="10" fontFamily="monospace">{body.name}</text>}
                  </g>
                );
              })}
            </g>

            {contactLabels.map(({ body, x, y }) => (
              <text key={`label-${body.id}`} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill={selected.id === body.id ? "white" : "#91a4b8"} fontSize={LABEL_FONT_SIZE} fontFamily="monospace">{body.name}</text>
            ))}

            <text x="304" y="54" fill="#6d8195" fontSize="8" fontFamily="monospace">151 AU</text>
          </g>
          <circle cx="300" cy="300" r="260" fill="none" stroke="var(--hud)" strokeOpacity=".2"/>
        </svg>
        <div className="absolute bottom-4 left-4 border border-hud/20 bg-void/85 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-dim">Scale 1:{Math.round(100 / zoom)} · select a contact</div>
      </div>

      <aside className="border-t border-white/10 p-5 lg:border-l lg:border-t-0">
        <p className="font-mono text-[10px] tracking-[.2em] text-hud">{selected.designation}</p>
        <h3 className="mt-2 font-heading text-lg text-ink">{selected.name}</h3>
        <p className="mt-4 text-sm leading-6 text-dim">{selected.description}</p>
        <dl className="mt-6 space-y-3">
          {details.map((item) => <div key={item.label} className="flex justify-between gap-2 border-b border-white/[.07] pb-2 font-mono text-[10px]"><dt className="uppercase text-dim">{item.label}</dt><dd className="text-right text-ink">{item.value}</dd></div>)}
        </dl>
      </aside>
    </div>
  );
}
