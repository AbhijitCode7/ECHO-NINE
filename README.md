# ECHO//NINE

A fictional, frontend-only deep-space mission control console for ORPHEUS-9. All telemetry, records, transmissions, and spacecraft events are local mock data; the app uses no backend or external APIs.

## Run locally

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run build
npm run preview
```

The static production output is written to `dist/`. Configure the static host to serve `index.html` as the fallback for app routes.

## Project layout

- `components/hud/` — mission shell, boot sequence, radar scope, and settings
- `components/ui/` — shared sheet and notification primitives
- `data/` — fictional mission, telemetry context, archive, and timeline data
- `hooks/` — local telemetry simulation
- `lib/` — formatting, preferences, sound, and shared utilities
- `pages/` — overview, radar, signal lab, terminal, archive, and timeline
- `public/` — static assets such as the mission favicon

Settings are saved in browser local storage. The signal controls and terminal commands operate entirely in the client.
