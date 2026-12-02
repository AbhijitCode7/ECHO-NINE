import { PageHeading, Panel, RadarScope } from "@/pages/mission-ui";
export default function Radar() { return <><PageHeading eyebrow="Module 02 · navigation" title="Deep-space radar"><span className="font-mono text-[10px] uppercase tracking-widest text-ok">● ephemeris synchronized</span></PageHeading><Panel title="HELIOCENTRIC DISPLAY" detail="J2000 / 118.3 AU"><RadarScope /></Panel></>; }
