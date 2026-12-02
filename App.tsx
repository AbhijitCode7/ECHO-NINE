import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route } from "react-router-dom";
import { SettingsProvider } from "@/lib/settings";
import Shell from "@/components/hud/Shell";
const Overview = lazy(() => import("@/pages/Overview"));
const Radar = lazy(() => import("@/pages/Radar"));
const Signal = lazy(() => import("@/pages/Signal"));
const Terminal = lazy(() => import("@/pages/Terminal"));
const Archive = lazy(() => import("@/pages/Archive"));
const Timeline = lazy(() => import("@/pages/Timeline"));

function Module({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-64 animate-pulse font-mono text-xs uppercase tracking-[.2em] text-hud">Loading mission module…</div>}>{children}</Suspense>;
}

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <SettingsProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Module><Overview /></Module>} />
          <Route path="/radar" element={<Module><Radar /></Module>} />
          <Route path="/signal" element={<Module><Signal /></Module>} />
          <Route path="/terminal" element={<Module><Terminal /></Module>} />
          <Route path="/archive" element={<Module><Archive /></Module>} />
          <Route path="/timeline" element={<Module><Timeline /></Module>} />
          <Route path="*" element={<Module><Overview /></Module>} />
        </Route>
      </Routes>
    </SettingsProvider>
  );
}
