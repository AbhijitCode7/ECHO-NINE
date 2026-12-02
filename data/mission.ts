// All mission data is local fiction. ORPHEUS-9: launched 2070, lost 2078, spoke again 2096 after 18 years.

export const LAUNCH_EPOCH = Date.UTC(2070, 7, 19, 11, 42, 7);
export const LOS_EPOCH = Date.UTC(2078, 2, 9, 4, 17, 52);
export const AOS_EPOCH = Date.UTC(2096, 2, 11, 19, 3, 11);

export type EventLevel = "INFO" | "WARN" | "CRIT" | "SIG";

export interface MissionEvent {
  id: string;
  ts: number;
  level: EventLevel;
  source: string;
  msg: string;
  ack?: boolean;
}

export const EVENT_POOL: Omit<MissionEvent, "id" | "ts">[] = [
  { level: "INFO", source: "DSS-14", msg: "Carrier lock maintained · Doppler residual 0.31 Hz" },
  { level: "SIG", source: "RX-CHAIN", msg: "9-pulse burst detected at 14.821 GHz harmonic" },
  { level: "WARN", source: "THERMAL", msg: "Bus heater duty cycle at 87% — margin narrowing" },
  { level: "INFO", source: "ADCS", msg: "Sun sensor reacquired · attitude error 0.08°" },
  { level: "SIG", source: "DECODER", msg: "Frame sync word 0x1ACFFC1D matched (unregistered VCID 9)" },
  { level: "WARN", source: "POWER", msg: "RTG output decay 0.02 W above model prediction" },
  { level: "INFO", source: "C&DH", msg: "Onboard clock offset +41d 06h 12m vs. ephemeris" },
  { level: "CRIT", source: "NAV", msg: "Signal origin offset +13.7 AU from spacecraft ephemeris" },
  { level: "INFO", source: "DSS-43", msg: "Canberra 70m on standby · elevation 22°" },
  { level: "SIG", source: "SPECTRUM", msg: "Non-thermal sideband at ±1.618 kHz — structured" },
  { level: "WARN", source: "PROP", msg: "Hydrazine line temp 3.1 K below minimum" },
  { level: "INFO", source: "HGA", msg: "High-gain antenna pointing error 0.04°" },
];

export const INITIAL_EVENTS: Omit<MissionEvent, "id" | "ts">[] = [
  { level: "SIG", source: "DSS-14", msg: "Carrier reacquired — ORPHEUS-9 transponder ID 0x09 confirmed" },
  { level: "CRIT", source: "NAV", msg: "Ephemeris mismatch: source not at predicted position" },
  { level: "WARN", source: "C&DH", msg: "Firmware build 9.0.0 reported — no such build on record" },
  { level: "INFO", source: "POWER", msg: "RTG output 187.3 W · bus 30.1 V nominal" },
  { level: "INFO", source: "ADCS", msg: "Three-axis stabilisation active (wheels 1, 3, 4)" },
  { level: "SIG", source: "DECODER", msg: "Partial plaintext recovered from frame 000004" },
];

export type SubsystemStatus = "NOMINAL" | "CAUTION" | "CRITICAL";

export interface Subsystem {
  id: string;
  code: string;
  name: string;
  health: number;
  status: SubsystemStatus;
  detail: string;
}

export const SUBSYSTEMS: Subsystem[] = [
  { id: "pwr", code: "EPS", name: "Power · RTG ×3", health: 81, status: "NOMINAL", detail: "187.3 W · 30.1 V bus" },
  { id: "com", code: "TTC", name: "Comms · HGA 3.7m", health: 94, status: "NOMINAL", detail: "X-band 8.4207 GHz" },
  { id: "adc", code: "ADCS", name: "Attitude Control", health: 72, status: "CAUTION", detail: "Wheel 2 offline" },
  { id: "thm", code: "TCS", name: "Thermal Control", health: 64, status: "CAUTION", detail: "Heater duty 87%" },
  { id: "cdh", code: "C&DH", name: "Flight Computer", health: 58, status: "CRITICAL", detail: "Unknown firmware 9.0.0" },
  { id: "prp", code: "PROP", name: "Propulsion", health: 77, status: "NOMINAL", detail: "N₂H₄ 11.42 kg" },
  { id: "sci", code: "SCI", name: "Science Payload", health: 69, status: "CAUTION", detail: "MAG + PWS active" },
];

export type CelestialKind = "star" | "planet" | "dwarf" | "belt" | "craft" | "anomaly";

export interface CelestialObject {
  id: string;
  name: string;
  designation: string;
  kind: CelestialKind;
  au: number;
  angle: number;
  size: number;
  color: string;
  description: string;
  data: { label: string; value: string }[];
}

export const CELESTIAL: CelestialObject[] = [
  {
    id: "sol", name: "SOL", designation: "G2V MAIN SEQUENCE", kind: "star", au: 0, angle: 0, size: 9, color: "#FFD27A",
    description: "Barycentric reference. All ephemerides on this display are heliocentric ecliptic (J2000).",
    data: [{ label: "Mass", value: "1.989e30 kg" }, { label: "Luminosity", value: "3.828e26 W" }, { label: "Frame", value: "HCI J2000" }],
  },
  {
    id: "earth", name: "EARTH", designation: "DSN GROUND SEGMENT", kind: "planet", au: 1, angle: 200, size: 4.5, color: "#4FC3F7",
    description: "Home of the Deep Space Network. Goldstone DSS-14 first received the ORPHEUS-9 carrier on 2096.03.11.",
    data: [{ label: "Stations", value: "DSS-14 / 43 / 63" }, { label: "Aperture", value: "70 m" }, { label: "Uplink", value: "7.145 GHz" }],
  },
  {
    id: "mars", name: "MARS", designation: "PLANET IV", kind: "planet", au: 1.52, angle: 20, size: 3.2, color: "#FF7043",
    description: "Inner-system reference body. Not involved in the ORPHEUS-9 trajectory.",
    data: [{ label: "Orbit", value: "1.524 AU" }, { label: "Period", value: "686.9 d" }, { label: "Light time", value: "12.6 min" }],
  },
  {
    id: "jupiter", name: "JUPITER", designation: "PLANET V · ASSIST 2072", kind: "planet", au: 5.2, angle: 250, size: 7, color: "#E0B07A",
    description: "First gravity assist. Closest approach 2072.02.07 at 412,000 km, Δv +10.2 km/s.",
    data: [{ label: "Orbit", value: "5.203 AU" }, { label: "Assist Δv", value: "+10.2 km/s" }, { label: "Flyby alt.", value: "412,000 km" }],
  },
  {
    id: "saturn", name: "SATURN", designation: "PLANET VI · FLYBY 2074", kind: "planet", au: 9.54, angle: 285, size: 6, color: "#F2D49B",
    description: "Ring-plane crossing and second assist. Imaging campaign produced 14,212 frames.",
    data: [{ label: "Orbit", value: "9.537 AU" }, { label: "Assist Δv", value: "+3.8 km/s" }, { label: "Frames", value: "14,212" }],
  },
  {
    id: "uranus", name: "URANUS", designation: "PLANET VII", kind: "planet", au: 19.2, angle: 160, size: 5, color: "#7FE3E0",
    description: "Outer-system reference body.",
    data: [{ label: "Orbit", value: "19.19 AU" }, { label: "Period", value: "84.0 yr" }, { label: "Light time", value: "2h 39m" }],
  },
  {
    id: "neptune", name: "NEPTUNE", designation: "PLANET VIII", kind: "planet", au: 30.1, angle: 110, size: 5, color: "#5C7CFA",
    description: "ORPHEUS-9 crossed Neptune's orbital distance on 2076.04.17.",
    data: [{ label: "Orbit", value: "30.07 AU" }, { label: "Crossing", value: "2076.04.17" }, { label: "Light time", value: "4h 10m" }],
  },
  {
    id: "pluto", name: "PLUTO", designation: "134340 · DWARF", kind: "dwarf", au: 34.6, angle: 60, size: 2.6, color: "#C9B8A6",
    description: "Kuiper Belt dwarf planet. Distant observation only.",
    data: [{ label: "Distance", value: "34.6 AU" }, { label: "Class", value: "Plutino" }, { label: "Period", value: "247.9 yr" }],
  },
  {
    id: "kuiper", name: "KUIPER BELT", designation: "TRANS-NEPTUNIAN REGION", kind: "belt", au: 40, angle: 0, size: 0, color: "#94A3B8",
    description: "ORPHEUS-9 surveyed KBO-ARIADNE here in 2077 before losing contact at 47.8 AU in 2078.",
    data: [{ label: "Extent", value: "30 – 50 AU" }, { label: "Survey", value: "2076 – 2077" }, { label: "Target", value: "KBO-ARIADNE" }],
  },
  {
    id: "orpheus", name: "ORPHEUS-9", designation: "NSSDC 2070-051A", kind: "craft", au: 104.62, angle: 322, size: 4, color: "#00F0FF",
    description: "Predicted position from 2078 ephemeris propagation. Transponder is alive — but the signal is not coming from here.",
    data: [{ label: "Distance", value: "104.62 AU" }, { label: "Velocity", value: "16.94 km/s" }, { label: "Light time", value: "14h 30m" }, { label: "RA / DEC", value: "17h 42m / −28.9°" }],
  },
  {
    id: "anomaly", name: "ANOMALY-ALPHA", designation: "UNIDENTIFIED SIGNAL SOURCE", kind: "anomaly", au: 118.3, angle: 331, size: 5, color: "#FF2E63",
    description: "Triangulated origin of the ORPHEUS-9 carrier. 13.7 AU beyond the spacecraft, just inside the heliopause. Nothing known is there.",
    data: [{ label: "Distance", value: "118.3 AU (est.)" }, { label: "Offset", value: "+13.7 AU" }, { label: "Confidence", value: "71%" }, { label: "Class", value: "UNKNOWN" }],
  },
];

export type RecordType = "TRANSMISSION" | "REPORT" | "EVIDENCE";
export type Clearance = "CONFIDENTIAL" | "SECRET" | "TOP SECRET" | "COSMIC";

export interface ArchiveRecord {
  id: string;
  type: RecordType;
  clearance: Clearance;
  date: string;
  title: string;
  origin: string;
  summary: string;
  body: string[];
  tags: string[];
  integrity: number;
  size: string;
}

// [[...]] marks redacted spans revealed only with clearance override.
export const ARCHIVE: ArchiveRecord[] = [
  {
    id: "TX-2096-0311-A", type: "TRANSMISSION", clearance: "TOP SECRET", date: "2096.03.11", title: "First Reacquired Carrier — Goldstone DSS-14",
    origin: "DSS-14 GOLDSTONE", integrity: 96, size: "2.4 GB", tags: ["carrier", "aos", "x-band"],
    summary: "Unscheduled X-band carrier at 8.4207 GHz bearing the ORPHEUS-9 transponder ID after 18 years of silence.",
    body: [
      "At 19:03:11 UTC the 70m antenna at Goldstone, performing a routine pulsar calibration, registered a coherent carrier at 8.4207 GHz with the ORPHEUS-9 transponder signature 0x09.",
      "Carrier was stable to within 0.3 Hz for 41 minutes. Doppler profile is consistent with a source receding at [[16.94 km/s — but along a vector 3.1° off the predicted ephemeris]].",
      "Operator log: \"It just started talking. Like it had been waiting for someone to listen.\"",
    ],
  },
  {
    id: "TX-2096-0319-B", type: "TRANSMISSION", clearance: "COSMIC", date: "2096.03.19", title: "Repeating Nine-Pulse Sequence",
    origin: "DSS-43 CANBERRA", integrity: 88, size: "870 MB", tags: ["pattern", "harmonic", "14.821ghz"],
    summary: "Structured burst of nine pulses repeating every 9.000 s on a harmonic no ORPHEUS hardware can generate.",
    body: [
      "A secondary emission at 14.821 GHz was detected riding the primary carrier. The burst contains nine pulses with intervals following the ratio 1 : 1.618.",
      "ORPHEUS-9's transmitter has no capability above 8.5 GHz. [[The harmonic is being added by something between the spacecraft and the source.]]",
    ],
  },
  {
    id: "TX-2096-0402-C", type: "TRANSMISSION", clearance: "TOP SECRET", date: "2096.04.02", title: "Voice-band Artifact (Demodulated Audio)",
    origin: "DSS-63 MADRID", integrity: 61, size: "112 MB", tags: ["audio", "voice", "artifact"],
    summary: "After phase demodulation a 3.1 s audio-band segment was recovered. Spectrogram shows formant-like structure.",
    body: [
      "Demodulated sideband yielded 3.1 seconds of audio-band content between 300 Hz and 3.4 kHz.",
      "Linguistics team notes formant structure resembling human speech, [[reversed and pitch-shifted to match the 2070 mission briefing recording]].",
      "Recommendation: do not distribute outside ECHO//NINE cell.",
    ],
  },
  {
    id: "RPT-2070-0819", type: "REPORT", clearance: "CONFIDENTIAL", date: "2070.08.19", title: "Launch Authorization — Project ORPHEUS",
    origin: "MISSION DIRECTORATE", integrity: 100, size: "14 MB", tags: ["launch", "titan-iv", "authorization"],
    summary: "Go/No-Go authorization for ORPHEUS-9 on Titan IV/Centaur from Cape Canaveral SLC-40.",
    body: [
      "All stations report GO. Launch window opens 11:38 UTC. Payload mass 822 kg including three MMRTG units.",
      "Secondary objective: [[listen. Payload includes a passive wideband receiver not listed in the public manifest.]]",
    ],
  },
  {
    id: "RPT-2078-0310", type: "REPORT", clearance: "SECRET", date: "2078.03.10", title: "Loss of Signal Incident Report",
    origin: "JPL FLIGHT OPS", integrity: 98, size: "38 MB", tags: ["los", "failure", "47.8au"],
    summary: "ORPHEUS-9 ceased transmission at 47.8 AU during a scheduled Kuiper survey downlink. Classified as mission loss.",
    body: [
      "Final frame received 04:17:52 UTC. No precursor anomalies in power, thermal, or attitude telemetry.",
      "The last 200 ms of data show the receiver capturing [[a broadband pulse of unknown origin, 40 dB above noise floor]].",
      "Mission formally concluded 2078.09.30.",
    ],
  },
  {
    id: "RPT-2087-1104", type: "REPORT", clearance: "CONFIDENTIAL", date: "2087.11.04", title: "DSN Listening Campaign II — Negative Result",
    origin: "DSN SCHEDULING", integrity: 100, size: "6 MB", tags: ["silence", "campaign", "negative"],
    summary: "Second scheduled listen at predicted ephemeris. No carrier detected over 72 hours.",
    body: [
      "72-hour integration with DSS-14 and DSS-43 arrayed. Noise floor −182 dBm. No carrier detected.",
      "Next campaign tentatively scheduled for 2092. [[Budget line ORPHEUS-L quietly renewed for ten years.]]",
    ],
  },
  {
    id: "RPT-2096-0314", type: "REPORT", clearance: "TOP SECRET", date: "2096.03.14", title: "Ephemeris Discrepancy: Source Offset 13.7 AU",
    origin: "NAVIGATION TEAM", integrity: 93, size: "21 MB", tags: ["navigation", "triangulation", "anomaly-alpha"],
    summary: "VLBI triangulation places the signal origin 13.7 AU beyond ORPHEUS-9's predicted position.",
    body: [
      "Very-long-baseline interferometry across all three complexes yields a source distance of 118.3 ± 2.1 AU.",
      "Either ORPHEUS-9 has travelled 13.7 AU further than physics allows, or [[the carrier is being re-transmitted from another body. Designated ANOMALY-ALPHA.]]",
    ],
  },
  {
    id: "EV-2096-0322", type: "EVIDENCE", clearance: "COSMIC", date: "2096.03.22", title: "Recovered Firmware Image — Build 9.0.0",
    origin: "C&DH MEMORY DUMP", integrity: 74, size: "4 MB", tags: ["firmware", "memory", "unknown-build"],
    summary: "Memory dump of the flight computer reports firmware build 9.0.0. The last uploaded build was 4.2.7.",
    body: [
      "Image checksum does not match any build in the configuration archive.",
      "Disassembly reveals the original 4.2.7 code intact, plus 18 KB appended. [[The appended code is written in our instruction set — with comments in a notation we cannot read.]]",
    ],
  },
  {
    id: "EV-2096-0405", type: "EVIDENCE", clearance: "TOP SECRET", date: "2096.04.05", title: "Corrupted Optical Frame — Narrow-Angle Camera",
    origin: "NAC IMAGING", integrity: 39, size: "1.1 MB", tags: ["image", "optical", "corrupted"],
    summary: "Single NAC frame downlinked unprompted. 61% of scanlines corrupted; a geometric silhouette is visible in the remainder.",
    body: [
      "Exposure 1.2 s, clear filter. The camera had no commanded target.",
      "Remaining scanlines show [[a regular, lattice-like structure occluding the background starfield]].",
    ],
  },
  {
    id: "EV-2096-0418", type: "EVIDENCE", clearance: "SECRET", date: "2096.04.18", title: "Clock Drift Analysis: Onboard Time Ahead by 41 Days",
    origin: "TIMING LAB", integrity: 99, size: "800 KB", tags: ["clock", "time", "drift"],
    summary: "Spacecraft clock reports a time 41 days, 6 hours ahead of UTC after accounting for light-time.",
    body: [
      "Ultra-stable oscillator drift over 18 years should account for at most 3.2 s.",
      "Observed offset: +41d 06h 12m. [[The spacecraft believes it is already May.]]",
    ],
  },
];

export type MilestoneStatus = "complete" | "failure" | "silence" | "anomaly";

export interface Milestone {
  id: string;
  date: string;
  year: number;
  phase: string;
  title: string;
  desc: string;
  status: MilestoneStatus;
  distanceAu: number;
  velocity: number;
  power: number;
  details: string[];
}

export const TIMELINE: Milestone[] = [
  {
    id: "launch", date: "2070.08.19", year: 2070, phase: "PHASE 01", title: "Launch", status: "complete", distanceAu: 1, velocity: 15.3, power: 470,
    desc: "ORPHEUS-9 departs Cape Canaveral SLC-40 aboard Titan IV / Centaur.",
    details: ["T-0 at 11:42:07 UTC", "Payload mass 822 kg · 3 × MMRTG", "Centaur burn 7m 41s — trajectory nominal"],
  },
  {
    id: "jupiter", date: "2072.02.07", year: 2072, phase: "PHASE 02", title: "Jupiter Gravity Assist", status: "complete", distanceAu: 5.2, velocity: 22.1, power: 452,
    desc: "Closest approach 412,000 km. Heliocentric velocity boosted by 10.2 km/s.",
    details: ["Io plasma torus traversed", "Magnetometer calibration complete", "1,904 images returned"],
  },
  {
    id: "saturn", date: "2074.06.23", year: 2074, phase: "PHASE 03", title: "Saturn Flyby", status: "complete", distanceAu: 9.5, velocity: 19.4, power: 431,
    desc: "Ring-plane crossing and final planetary assist toward the Kuiper Belt.",
    details: ["14,212 frames captured", "Titan occultation radio science", "Δv +3.8 km/s"],
  },
  {
    id: "kuiper", date: "2077.07.14", year: 2077, phase: "PHASE 04", title: "Kuiper Belt Exploration", status: "complete", distanceAu: 41.7, velocity: 17.6, power: 352,
    desc: "Survey of trans-Neptunian objects; distant flyby of KBO-ARIADNE.",
    details: ["KBO-ARIADNE flyby at 1.9 million km", "Dust counter impacts ×14", "Plasma wave anomalies flagged (unexplained)"],
  },
  {
    id: "normal", date: "2078.03.08", year: 2078, phase: "PHASE 05", title: "Final Normal Transmission", status: "complete", distanceAu: 47.6, velocity: 17.3, power: 331.1,
    desc: "Last routine downlink from ORPHEUS-9. Ordinary navigation and engineering telemetry; no anomaly reported.",
    details: ["Carrier stable at 8.4207 GHz", "Power, thermal and attitude telemetry nominal", "Scheduled next contact for 2078.03.09"],
  },
  {
    id: "los", date: "2078.03.09", year: 2078, phase: "PHASE 06", title: "Communication Failure", status: "failure", distanceAu: 47.8, velocity: 17.3, power: 331,
    desc: "Transmission ceases mid-downlink at 47.8 AU. No warning. Mission declared lost.",
    details: ["Final frame 04:17:52 UTC", "Broadband pulse +40 dB in last 200 ms", "Mission concluded 2078.09.30"],
  },
  {
    id: "silence", date: "2078 — 2096", year: 2087, phase: "PHASE 07", title: "18 Years of Silence", status: "silence", distanceAu: 76.0, velocity: 17.1, power: 0,
    desc: "Dead probe in interstellar drift. Three DSN listening campaigns hear nothing.",
    details: ["Campaign I — 2082 · negative", "Campaign II — 2087 · negative", "Campaign III — 2092 · negative"],
  },
  {
    id: "aos", date: "2096.03.11", year: 2096, phase: "PHASE 08", title: "Mysterious Transmission", status: "anomaly", distanceAu: 104.62, velocity: 16.94, power: 187.3,
    desc: "Carrier reacquired at Goldstone. Firmware altered. Source offset 13.7 AU beyond the spacecraft.",
    details: ["Transponder ID 0x09 confirmed", "Firmware build 9.0.0 (unknown)", "Origin: ANOMALY-ALPHA · 118.3 AU"],
  },
];

export const SILENCE_ATTEMPTS = [2082, 2087, 2092];

export interface DecodedMessage {
  frame: string;
  plaintext: string;
}

export const DECODED_MESSAGES: DecodedMessage[] = [
  { frame: "000001", plaintext: "ORPHEUS-9 TELEMETRY RESTORED // ALL SYSTEMS NOMINAL // CLOCK REFERENCE: UNKNOWN" },
  { frame: "000002", plaintext: "WE HEARD YOU CALLING ACROSS THE DARK. WE ANSWERED." },
  { frame: "000003", plaintext: "COORDINATES APPENDED: RA 17H 42M 19S  DEC -28° 59' — HOLD POSITION" },
  { frame: "000004", plaintext: "WE WERE NOT THE FIRST TO REACH THE VEIL." },
  { frame: "000005", plaintext: "ECHO NINE OF NINE. THE OTHERS ARE STILL LISTENING." },
];
