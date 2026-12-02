import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ARCHIVE, DECODED_MESSAGES } from "@/data/mission";
import { PageHeading, Panel } from "@/pages/mission-ui";

type Entry = { text: string; kind?: "command" | "alert" };
const replies: Record<string, string[]> = {
  help: ["AVAILABLE COMMANDS", "HELP · STATUS · SCAN · TRACE · DECODE · MAP · ARCHIVE · CLEAR"],
  status: ["ORPHEUS-9 / CARRIER LOCK", "DSN-14 LINK: NOMINAL · ONE-WAY LIGHT TIME 14H 30M", "RTG OUTPUT 187.3 W · BUS 30.1 V", "UNREGISTERED FIRMWARE BUILD 9.0.0"],
  scan: ["WIDEBAND SCAN 14.800–14.840 GHz", "CARRIER 8.4207 GHz: LOCKED", "HARMONIC 14.821 GHz: STRUCTURED NINE-PULSE PATTERN", "SOURCE OFFSET: +13.7 AU FROM EPHEMERIS"],
  trace: ["TRIANGULATION COMPLETE · 3 DSN STATIONS", "GOLDSTONE / CANBERRA / MADRID", "ORIGIN: 118.3 AU · ANOMALY-ALPHA", "CONFIDENCE 71% · SOLUTION STABLE"],
  decode: [`FRAME ${DECODED_MESSAGES[1].frame} RECOVERED`, DECODED_MESSAGES[1].plaintext],
  map: ["HELIOCENTRIC J2000 · CONTACTS: 09", "ORPHEUS-9: 104.62 AU · BEARING 322°", "ANOMALY-ALPHA: 118.3 AU · BEARING 331°", "USE DEEP SPACE RADAR FOR CONTACT DETAILS"],
  archive: ["CLASSIFIED INDEX · LOCAL RECORDS", ...ARCHIVE.slice(0, 5).map((record) => `${record.id} · ${record.title}`)],
  echo: ["ACOUSTIC TRACE FOUND IN THE CARRIER", "IT IS USING YOUR CALL SIGN."],
  "09": ["NINE OF NINE FRAMES RECOVERED", "THE OTHERS ARE STILL LISTENING."],
};

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([
    { text: "ECHO//NINE COMMAND CONSOLE · BUILD 9.0.0" },
    { text: "Local mission simulation. Type HELP to list commands." },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const bottom = useRef<HTMLDivElement>(null);
  const commandInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      commandInput.current?.focus({ preventScroll: true });
    }
  }, []);

  const run = (event: FormEvent) => {
    event.preventDefault();
    const raw = input.trim();
    const command = raw.toLowerCase();
    if (!command) return;
    setHistoryIndex(-1);
    if (command === "clear") {
      setEntries([]);
      setHistory([]);
    } else {
      setHistory((current) => [...current, raw]);
      const response: Entry[] = replies[command]
        ? replies[command].map((text) => ({ text }))
        : [{ text: `UNKNOWN COMMAND: ${raw.toUpperCase()} · TYPE HELP`, kind: "alert" }];
      setEntries((current) => [...current, { text: `ops@dss-14:~$ ${raw}`, kind: "command" }, ...response]);
    }
    setInput("");
  };

  const browseHistory = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      const index = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(index);
      setInput(history[index]);
    }
    if (event.key === "ArrowDown" && historyIndex >= 0) {
      event.preventDefault();
      const index = historyIndex + 1;
      setHistoryIndex(index >= history.length ? -1 : index);
      setInput(index >= history.length ? "" : history[index]);
    }
  };

  return (
    <>
      <PageHeading eyebrow="Module 04 · command" title="Flight command terminal">
        <span className="font-mono text-[10px] uppercase tracking-widest text-warn">SIMULATION MODE · NO UPLINK</span>
      </PageHeading>
      <Panel title="DSN-14 SECURE CONSOLE" detail="LOCAL MOCK">
        <div className="bg-[#02060c] p-5">
          <div className="h-[min(55vh,480px)] min-h-72 space-y-2 overflow-y-auto font-mono text-xs leading-6 text-[#b7d7dc] sm:text-sm">
            {entries.map((entry, index) => (
              <p key={`${index}-${entry.text}`} className={entry.kind === "command" ? "text-hud" : entry.kind === "alert" ? "text-warn" : ""}>
                {entry.text}
              </p>
            ))}
            <div ref={bottom} />
          </div>
          <form onSubmit={run} className="mt-3 flex min-w-0 border-t border-hud/20 pt-4 focus-within:border-hud/45">
            <label htmlFor="terminal-command" className="flex min-h-11 min-w-0 flex-1 cursor-text items-center">
              <span className="shrink-0 whitespace-nowrap pr-2 font-mono text-hud">ops@dss-14:~$</span>
              <input
                id="terminal-command"
                ref={commandInput}
                type="text"
                value={input}
                onKeyDown={browseHistory}
                onChange={(event) => setInput(event.target.value)}
                className="peer min-h-11 min-w-0 flex-1 cursor-text bg-transparent font-mono text-sm text-ink outline-none placeholder:text-dim"
                aria-label="Terminal command"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="send"
              />
              <span aria-hidden="true" className="peer-focus:opacity-0 ml-1 h-5 w-2 shrink-0 bg-hud/80" />
            </label>
          </form>
          <p className="mt-3 font-mono text-[9px] text-dim">↑ / ↓ command history · Enter to execute · CLEAR to reset</p>
        </div>
      </Panel>
      <p className="mt-4 font-mono text-[10px] text-dim">Responses use local mock records. No network or spacecraft connection is made.</p>
    </>
  );
}
