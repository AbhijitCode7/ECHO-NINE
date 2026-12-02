import { useEffect, useMemo, useState } from "react";
import { ARCHIVE, type ArchiveRecord, type RecordType } from "@/data/mission";
import { PageHeading, Panel } from "@/pages/mission-ui";

const RECORD_TYPES = ["ALL", "TRANSMISSION", "REPORT", "EVIDENCE"] as const;

function EvidenceMark({ record }: { record: ArchiveRecord }) {
  if (record.type === "EVIDENCE" && record.title.toLowerCase().includes("optical")) {
    return (
      <div className="grid aspect-[16/7] place-items-center overflow-hidden border border-hud/15 bg-[#060e1b]">
        <svg viewBox="0 0 600 240" className="h-full w-full" role="img" aria-label="Reconstructed optical evidence frame">
          <defs><pattern id="evidence-stars" width="65" height="55" patternUnits="userSpaceOnUse"><circle cx="10" cy="11" r="1" fill="#8db4ca"/><circle cx="44" cy="32" r=".7" fill="#8db4ca"/><circle cx="27" cy="47" r=".5" fill="#8db4ca"/></pattern></defs>
          <rect width="600" height="240" fill="url(#evidence-stars)"/>
          <path d="M170 190 252 61l95 128 56-86 82 87Z" fill="#203449" stroke="#00e5ff" strokeOpacity=".65"/>
          <text x="22" y="28" fill="#8ba1b5" fontSize="10" fontFamily="monospace">NAC FRAME · RECONSTRUCTED</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="border border-hud/15 bg-black/20 p-4">
      <div className="flex h-16 items-center gap-1" aria-hidden="true">
        {Array.from({ length: 64 }, (_, index) => <i key={index} className="flex-1 bg-hud/60" style={{ height: `${18 + Math.abs(Math.sin((index + record.integrity) * .45) * 75)}%` }}/>) }
      </div>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-dim">{record.type === "TRANSMISSION" ? "Recovered waveform · local reconstruction" : "Document spectral signature · local mock"}</p>
    </div>
  );
}

export default function Archive() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<typeof RECORD_TYPES[number]>("ALL");
  const [selected, setSelected] = useState<ArchiveRecord>(ARCHIVE[0]);
  const filtered = useMemo(() => ARCHIVE.filter((record) => {
    const matchesType = type === "ALL" || record.type === type as RecordType;
    const searchableText = [record.id, record.title, record.origin, record.summary, ...record.tags].join(" ").toLowerCase();
    return matchesType && searchableText.includes(query.trim().toLowerCase());
  }), [query, type]);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((record) => record.id === selected.id)) {
      setSelected(filtered[0]);
    }
  }, [filtered, selected.id]);

  return (
    <>
      <PageHeading eyebrow="Module 05 · evidence archive" title="Classified mission record">
        <span className="font-mono text-[10px] uppercase tracking-widest text-crit">Clearance level 9</span>
      </PageHeading>
      <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <Panel title="RECORD INDEX" detail={`${filtered.length} / ${ARCHIVE.length} FILES`}>
          <div className="space-y-3 border-b border-white/[.08] p-3">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records, origins, tags…" aria-label="Search archive" className="h-11 w-full border border-white/10 bg-void px-3 font-mono text-xs text-ink placeholder:text-dim focus:border-hud/50 focus:outline-none"/>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter archive by record type">
              {RECORD_TYPES.map((item) => <button key={item} aria-pressed={type === item} onClick={() => setType(item)} className={`min-h-9 border px-2 font-mono text-[9px] tracking-wider ${type === item ? "border-hud/60 bg-hud/10 text-hud" : "border-white/10 text-dim hover:text-ink"}`}>{item}</button>)}
            </div>
          </div>
          <div className="max-h-[560px] overflow-auto">
            {filtered.map((record) => (
              <button key={record.id} aria-pressed={record.id === selected.id} onClick={() => setSelected(record)} className={`block w-full border-b border-white/[.07] p-4 text-left transition-colors ${record.id === selected.id ? "bg-hud/[.07]" : "hover:bg-white/[.03]"}`}>
                <p className="font-mono text-[10px] text-hud">{record.id} · {record.date}</p>
                <p className="mt-1 text-sm text-ink">{record.title}</p>
                <p className="mt-1 font-mono text-[9px] text-dim">{record.clearance} · {record.size}</p>
              </button>
            ))}
            {filtered.length === 0 && <p className="p-6 font-mono text-xs text-dim">No records match this search.</p>}
          </div>
        </Panel>

        {filtered.length === 0 ? <Panel title="NO MATCHING RECORD" detail="ARCHIVE FILTERED"><p className="p-6 font-mono text-xs text-dim">Adjust the search or record type filter to inspect evidence.</p></Panel> : <Panel title={selected.type} detail={selected.clearance}>
          <article className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap gap-2">
              <span className="border border-crit/30 px-2 py-1 font-mono text-[9px] tracking-widest text-crit">CLASSIFIED</span>
              <span className="border border-hud/25 px-2 py-1 font-mono text-[9px] tracking-widest text-hud">{selected.type === "TRANSMISSION" ? "DECRYPTED" : "RESTRICTED"}</span>
              <span className="border border-white/10 px-2 py-1 font-mono text-[9px] tracking-widest text-dim">INTEGRITY {selected.integrity}%</span>
            </div>
            <EvidenceMark record={selected}/>
            <div>
              <p className="font-mono text-[10px] tracking-widest text-hud">{selected.origin} · {selected.date}</p>
              <h2 className="mt-3 font-heading text-xl text-ink">{selected.title}</h2>
              <p className="mt-4 leading-7 text-dim">{selected.summary}</p>
            </div>
            <div className="space-y-4 border-t border-white/10 pt-5 text-sm leading-7 text-ink">
              {selected.body.map((paragraph, index) => <p key={index}>{paragraph.replace(/\[\[/g, "").replace(/\]\]/g, "")}</p>)}
            </div>
            <div className="flex flex-wrap gap-2">{selected.tags.map((tag) => <span key={tag} className="font-mono text-[9px] uppercase text-dim">#{tag}</span>)}</div>
          </article>
        </Panel>}
      </div>
    </>
  );
}
