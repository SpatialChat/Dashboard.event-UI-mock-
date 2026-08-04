# SpatialChat — Event Dashboard UI Mock

Clickable frontend mock for SpatialChat’s virtual events product. Covers the organizer dashboard, live stage, spatial/breakout rooms, and post-event analytics. No real backend — everything runs on mock data so we can demo flows and poke at the UI.

Built as a Vite + React prototype with Babel in the browser (JSX files load as scripts, not a typical SPA bundle).

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:8080](http://localhost:8080). If 8080 is taken, Vite will pick the next free port.

```bash
npm run build    # output lands in dist/
npm run preview  # serve the build
```

## What’s in here

| Area | What you get |
|------|----------------|
| **Platform** | Events, registration, recordings, revenue, integrations, engagement, community, spaces, people |
| **Create event** | Multi-step wizard — template → details → tickets → agenda → emails → streaming → publish |
| **Stage** | Speaker grid, chat/people/polls/Q&A side panel, record + transcribe, agenda/sponsors/rooms |
| **Rooms** | Spatial breakouts + a proximity-style room (Welcome Nest) |
| **Analytics** | KPIs, personas, dwell, room breakdown, editable widgets, SpatialChat AI panel |

Switch views from the app chrome (dashboard ↔ stage ↔ analytics). There’s no URL router — it’s all local state.

## Working on the UI

Vite serves from `public/`. Edit those files first.

There are also copies at the repo root (and sometimes under `dist/`). If you only change the root copy, the running app won’t pick it up. After you’re happy with `public/`, sync the mirrors if you need them for other tooling.

Useful map:

- `public/app.jsx` — root mount / view switch
- `public/platform-shell.jsx` + `platform-pages.jsx` — sidebar + pages
- `public/platform-modals.jsx` + `event-extras.jsx` — create-event flow
- `public/stage-room.jsx` — live stage
- `public/spatial-room.jsx` — breakout / proximity rooms
- `public/analytics-*.jsx` + `analytics-data.js` — post-event intel
- `FUNCTIONALITY.md` — longer feature dump if you need every control documented

## Stack

- React 18 + ReactDOM (UMD, served locally)
- `@babel/standalone` for in-browser JSX
- Vite 7 for the dev server
- Plain CSS (`platform.css`, `stage-room.css`, `styles.css`, etc.)

## Notes

- This is a **UI mock**, not production code. Clicks that would hit APIs are stubbed or local-only.
- `AGENTS.md` / `CLAUDE.md` are for AI assistants working in this repo — you can ignore them for normal use.
- Prefer editing under `public/` so `npm run dev` stays in sync.
