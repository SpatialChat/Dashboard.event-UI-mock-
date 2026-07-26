# SpatialChat New UI — Complete Functionality Reference

This document describes **every feature, UI element, user action, data source, and behavior** in the SpatialChat New UI prototype. It is intended as a line-by-line functional specification for developers, designers, and QA.

**Last updated:** June 19, 2026  
**Run locally:** `npm run dev` → Vite serves `public/` on port **8080** (or **8081** if 8080 is busy)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [File Map & Load Order](#2-file-map--load-order)
3. [Global State & Persistence](#3-global-state--persistence)
4. [View Routing (Room / Dashboard / Stage)](#4-view-routing-room--dashboard--stage)
5. [Spatial Room View](#5-spatial-room-view)
6. [Stage Room View](#6-stage-room-view)
7. [Platform Dashboard](#7-platform-dashboard)
8. [Home Dashboard & Editable Widgets](#8-home-dashboard--editable-widgets)
9. [Analytics (Event Intelligence)](#9-analytics-event-intelligence)
10. [All Modals](#10-all-modals)
11. [Tweaks Panel & Edit Mode](#11-tweaks-panel--edit-mode)
12. [Mock Data Reference](#12-mock-data-reference)
13. [Wired vs Demo-Only Behaviors](#13-wired-vs-demo-only-behaviors)

---

## 1. Architecture Overview

The app is a **single-page React 18 application** loaded via Babel standalone (no build step for JSX at runtime beyond Vite serving files). There is **no URL router** — navigation is entirely client-side `useState`.

### Three Top-Level Views

| View ID | Component | Description |
|---------|-----------|-------------|
| `room` | Spatial Room shell in `app.jsx` | Default immersive spatial meeting room with canvas, side panel, bottom bar |
| `dashboard` | `PlatformDashboard` in `platform-shell.jsx` | Event organizer platform (Home, Events, Analytics, etc.) |
| `stage` | `StageRoom` in `stage-room.jsx` | Broadcast-style stage with speaker grid, live controls, audience tools |

### High-Level Flow

```
index.html
  └── app.jsx (App)
        ├── view === 'room'     → Canvas + Topbar + SidePanel + BottomBar + TweaksUI
        ├── view === 'dashboard' → PlatformDashboard (16 nav pages)
        └── view === 'stage'    → StageRoom (speakers, chat, Q&A, polls, tour)
```

### Design System Scope

- **Platform dashboard** uses `.plat` CSS namespace (`platform.css`) — cool gray `#F7F9FB`, white cards, blue accent `#0B6EF5`, 16px icons, 8px radius.
- **Spatial room** uses `styles.css` with light/dark `data-theme` and scene `data-scene`.
- **Stage room** uses `stage-room.css` with branded canvas backgrounds.
- **Analytics** uses `analytics-dashboard.css`.
- **Integrations** uses `integrations.css`.

Root-level copies of JSX files exist for editing convenience; **Vite serves from `public/`** (`vite.config.ts` → `publicDir: "public"`).

---

## 2. File Map & Load Order

### Entry Point — `index.html`

| Order | File | Role |
|-------|------|------|
| CSS | `styles.css`, `analytics-dashboard.css`, `platform.css`, `stage-room.css`, `integrations.css` | Global styles per view |
| 1 | `tweaks-panel.jsx` | Edit-mode tweaks framework (`useTweaks`, `TweaksPanel`) |
| 2 | `icons.jsx` | SVG icon components (`Icon.*`) |
| 3 | `side-panel.jsx` | Spatial room right panel (Rooms, Chat, Calendar) |
| 4 | `bottom-bar.jsx` | Spatial room bottom tool bar |
| 5 | `analytics-data.js` | `window.EVENTS_DATA` — real event export data |
| 6 | `platform-data.js` | `window.PLATFORM` — org/spaces/events mock |
| 7 | `analytics-sections.jsx` | Analytics detail section components |
| 8 | `analytics-pulse.jsx` | "At a Glance" engagement pulse widget |
| 9 | `integrations-page.jsx` | Integrations catalog page |
| 10 | `platform-modals.jsx` | Shared modals (Change Plan, Space Picker, Create Event) |
| 11 | `platform-pages.jsx` | All dashboard page components |
| 12 | `platform-shell.jsx` | Dashboard shell, nav, HomePage widgets |
| 13 | `stage-room.jsx` | Full stage room UI + recording modals |
| 14 | `stage-tour.jsx` | Guided tour (`window.StageTour`) |
| 15 | `app.jsx` | Root `App` component, mounts to `#root` |

### Key Source Files

| File | Lines (approx) | Responsibility |
|------|----------------|----------------|
| `public/app.jsx` | ~420 | View routing, room canvas, topbar, menu drawer, theme |
| `public/side-panel.jsx` | ~540 | Rooms list, chat, polls, calendar |
| `public/bottom-bar.jsx` | ~190 | Pinned tools, camera, mic, leave |
| `public/tweaks-panel.jsx` | ~540 | Edit-mode panel framework |
| `public/platform-shell.jsx` | ~700 | Dashboard shell, HomePage, chart primitives |
| `public/platform-pages.jsx` | ~2000+ | All dashboard pages |
| `public/platform-modals.jsx` | ~550 | Modals and Create Event builder |
| `public/stage-room.jsx` | ~1500+ | Stage room complete UI |
| `public/stage-tour.jsx` | ~175 | Admin/guest guided tour |
| `public/platform-data.js` | ~200 | `PLATFORM` mock data object |
| `public/analytics-data.js` | ~500+ | `EVENTS_DATA` per-event analytics |
| `public/integrations-page.jsx` | ~300 | 32 integrations catalog |

### Not Loaded by Main App

| File | Notes |
|------|-------|
| `image-slot.js` | Standalone web component for image drop/reframe — not in `index.html` |
| `TopBarFloating` in `app.jsx` | Defined but never rendered |
| Root duplicates of `public/*` | Mirror for editing; runtime uses `public/` |

---

## 3. Global State & Persistence

### App-Level State (`app.jsx`)

| State Variable | Type / Default | Scope | Purpose |
|----------------|----------------|-------|---------|
| `view` | `'room'` | App | Current top-level view: `room`, `dashboard`, `stage` |
| `t` | tweaks object | App (room) | Theme, accent, panelStyle, scene via `useTweaks` |
| `sidePanelTab` | `'rooms'` | Room | Active side panel tab ID |
| `sidePanelOpen` | `true` | Room | Side panel visible or collapsed |
| `userMenuOpen` | `false` | Room | Top-right avatar dropdown |
| `menuDrawerOpen` | `false` | Room | Left MENU drawer |
| `camOn` | `false` | Room | Camera on/off |
| `micOn` | `false` | Room | Microphone on/off |
| `gridOn` | `false` | Room | Gallery/grid view overlay |
| `toast` | `null` | Room | Toast message string |

### Platform Dashboard State (`platform-shell.jsx`)

| State Variable | Default | Purpose |
|----------------|---------|---------|
| `page` | `'home'` | Active sidebar nav page ID |
| `collapsed` | `false` | Sidebar collapsed to icons only |
| `userOpen` | `false` | Header user dropdown |
| `analyticsEvent` | `null` | Event ID when viewing analytics detail |
| `createStage` | `null` | Create Event wizard stage: `type`, `method`, `build` |
| `createType` | `null` | Event type: `webinar` or `virtual` |
| `modal` | `null` | Open modal key: `plan`, `space` |
| `toast` | `null` | Platform toast message |

### localStorage Keys

| Key | File | Stored Data |
|-----|------|-------------|
| `sc-home-widgets-v1` | `platform-shell.jsx` | Home dashboard widget layout (visibility, order, span, titles) |
| `sc-pinned-v2` | `bottom-bar.jsx` | Array of pinned bottom-bar tool IDs |

### Session-Only State (lost on refresh)

- Analytics dashboard widget visibility (edit mode)
- Integrations connect/disconnect toggles
- Settings page toggles and form inputs
- Create Event builder field edits
- Stage room all state (mic, poll votes, chat messages, etc.)
- People page filter dropdown labels (no actual filtering)

---

## 4. View Routing (Room / Dashboard / Stage)

### Entering Each View

| Transition | Trigger | Code Location |
|------------|---------|---------------|
| → `dashboard` | Topbar grid icon | `app.jsx` topbar |
| → `dashboard` | User menu → "Open dashboard" | `app.jsx` user dropdown |
| → `dashboard` | MENU drawer → "Plan Details" or "Leave space" | `app.jsx` menu drawer |
| → `dashboard` | Bottom bar → Leave (after 400ms toast) | `app.jsx` → `BottomBar` |
| → `stage` | MENU drawer → "Enter Stage Room" | `app.jsx` menu drawer |
| → `stage` | Dashboard → enter space where `space.stage === true` | `platform-data.js` → Thinkies World Congress |
| → `room` | Dashboard → enter non-stage space | `SpacePickerModal` → `onEnterRoom` |
| → `room` | Stage → Leave button | `StageRoom` → `onLeave` |

### Space → View Logic (`app.jsx`)

```javascript
onEnterRoom(space) {
  if (space.stage === true) setView('stage');
  else setView('room');
}
```

Only **Thinkies World Congress** (`id: 'thinkies'`) has `stage: true` in `PLATFORM.spaces`.

---

## 5. Spatial Room View

The default immersive meeting experience. Rendered when `view === 'room'`.

### 5.1 Layout Structure

```
.app (panel-closed | menu-open CSS classes)
├── .room-canvas[data-scene]
│   ├── .room-bg
│   ├── .room-podium
│   ├── RoomDecor (SVG chair)
│   ├── [scene-specific overlays]
│   ├── .room-avatar-wrap (hidden when gridOn or scene=empty)
│   └── .grid-view (when gridOn)
├── .topbar
├── .menu-drawer (when menuDrawerOpen)
├── SidePanel (floating, top-right)
├── BottomBar (fixed bottom center)
├── Left rail (4 icon buttons — visual only)
├── Utility cluster (Help, Report bug)
└── Toast overlay
```

### 5.2 Top Bar

| Element | ID/Class | Action | Wired? |
|---------|----------|--------|--------|
| MENU button | `.menu-btn` | Toggles `menuDrawerOpen` | ✅ Yes |
| Space tag | `.space-tag` | Display: "Riddhik's Space", count 1 | Display only |
| INVITE button | — | — | ❌ No handler |
| MEET button | — | — | ❌ No handler |
| Theme toggle | Moon/Sun icon | `toggleTheme()` → `data-theme` light/dark | ✅ Yes |
| Grid/dashboard icon | — | `setView('dashboard')` | ✅ Yes |
| User avatar "R" | — | Toggles `userMenuOpen` | ✅ Yes |

**User dropdown items:**

| Item | Action |
|------|--------|
| Your profile | ❌ No handler |
| Open dashboard | Closes menu → `setView('dashboard')` |
| Sound effects toggle | Display-only (`.toggle.on`, `pointer-events: none`) |

### 5.3 MENU Drawer (Left)

| Item | Action |
|------|--------|
| Close (×) | `setMenuDrawerOpen(false)` |
| Space Settings | ❌ No handler |
| Room Permissions | ❌ No handler |
| Plan Details | Close drawer → dashboard |
| **Enter Stage Room** | Close drawer → `setView('stage')` |
| Room scene (5 options) | `setTweak('scene', id)` + close drawer |
| Leave space (danger) | Close drawer → dashboard |

**Room scenes** (`SCENES` constant in `app.jsx`):

| Scene ID | Label | Background | Special Elements |
|----------|-------|------------|------------------|
| `lobby` | Welcome lobby | Hotel/spa Unsplash + warm gradients | Default podium + decor |
| `stage` | Stage room | Theater seats photo + dark overlay | 3× neon bars; podium hidden |
| `spatial` | Spatial field | Stadium photo + green tint | Spatial stands/field (CSS hidden) |
| `workplace` | Workplace | Office photo + grid overlay | Podium/decor hidden |
| `empty` | Empty grid | Starfield photo + grid overlay | Avatar hidden |

### 5.4 Room Canvas & Avatar

| Feature | Behavior |
|---------|----------|
| Base background | Warm `#F4E8D8` (light) or `#18181B` (dark) via CSS vars |
| `.room-bg` | Radial/linear gradients per scene |
| `.room-podium` | Floor ellipse shadow |
| `.room-decor` | SVG chair illustration (bottom-right) |
| User avatar | Centered "Riddhik" with mic badge reflecting `micOn` |
| Avatar hidden when | `gridOn === true` OR `t.scene === 'empty'` |

### 5.5 Grid View (Gallery Mode)

**Trigger:** Bottom bar "View" tool OR `gridOn` state.

| Feature | Detail |
|---------|--------|
| Layout | 3×2 tile grid |
| Participants | 6 people from `GRID_PARTICIPANTS` (Unsplash photos) |
| Tile 0 | "You" — indigo outline + badge; mic reflects live `micOn` |
| Insets | Adjust when side panel closed or menu drawer open |

### 5.6 Left Rail (Visual Placeholders)

Four buttons with no `onClick`: Location (active), Background, Controls, History.

### 5.7 Utility Cluster

| Button | Action |
|--------|--------|
| Help | Toast message |
| Report bug | Toast message |

### 5.8 Side Panel (`side-panel.jsx`)

**Component:** `SidePanel({ activeTab, onTabChange })`  
**Position:** Floating card, top-right. Wider in chat mode (`.chat-active`).

#### Tab Behavior

| Tab ID | Icon | Title | Content Component |
|--------|------|-------|-------------------|
| `rooms` | `Icon.user` | Rooms | Room list |
| `chat` | `Icon.chat` | Chat | `ChatPanel` |
| `calendar` | `Icon.calendar` | Calendar | `CalendarPanel` |

- Click **different** tab → switch tab (panel stays open)
- Click **same** tab again → collapse panel (`sidePanelOpen = false`)
- When collapsed: 3 floating icon buttons reopen panel to specific tab

#### Rooms Tab

**Local state:**
- `expanded` — `{ welcome: true }` — which rooms show member lists
- `activeRoom` — `'welcome'` — highlighted row

**Search input:** Placeholder "Find Users / Rooms" — **no filter logic** (display only).

**Room list** (`ROOMS` constant):

| ID | Name | Capacity | Icon | Members |
|----|------|----------|------|---------|
| `welcome` | SCU Welcome Lobby | 1/50 | — | Riddhik (you), star avatar |
| `stage` | SCU Stage Room | 0/5000 | — | — |
| `work` | Workshop Room | 0/50 | whiteboard | — |
| `meet` | Meeting | 0/25 | grid | — |
| `phd` | ASU PHD Classroom | 0/50 | — | — |
| `lobby` | SCU Lobby | 0/50 | — | — |

**Room row click:** Sets `activeRoom`; if room has `sub`, toggles `expanded[room.id]`.

**Add Room button:** ❌ No handler.

#### Chat Tab — `ChatPanel`

**State:**

| Variable | Default | Purpose |
|----------|---------|---------|
| `seg` | `'room'` | `'room'` vs `'direct'` segment |
| `messages` | `SEED_MESSAGES` | Message thread + embedded poll |
| `draft` | `''` | Composer text |
| `composingPoll` | `false` | Poll composer overlay visible |

**Segmented control:**
- **Room chat** — full thread + composer
- **Direct** — badge `2`; shows `DirectList` (Priya, Marco, Sarah) — rows not clickable

**Message types:**
- `ChatMessage` — avatar, name, time, text bubble
- `PollMessage` — live/closed poll with vote bars

**Composer actions:**

| Action | Behavior |
|--------|----------|
| Type + Enter (no Shift) | `sendMessage()` — appends "You" message |
| Send button | Same; disabled if draft empty |
| "Create poll" | Opens `PollComposer` |
| "Announce" | ❌ No handler |
| Emoji tool button | ❌ No handler |
| Double-click bubble | Adds 👍 reaction |
| Click others' bubble | Toggles emoji picker (6 emojis) |
| Click reaction chip | Toggle own reaction on that emoji |

**Poll voting (`vote`):**
- Only when `status === 'live'`
- Changes vote counts; sets `myVote`
- Poll author can "End poll" when `msg.me && live`

**Poll composer (`PollComposer`):**
- Question + 2–6 options
- Toggles: Multiple choice, Anonymous
- Launch → `addPoll` with `status: 'live'`
- Cancel → closes composer

#### Calendar Tab — `CalendarPanel`

Static list: "Today · June 2" with three events:
- Design sync
- Workshop room
- PHD Classroom

Hover highlight only — **no navigation**.

### 5.9 Bottom Bar (`bottom-bar.jsx`)

**Props:** `camOn`, `micOn`, `gridOn`, `onToggleCam`, `onToggleMic`, `onToggleGrid`, `onLeave`, `onOpenChat`, `onToast`

#### All Tools (`ALL_TOOLS` — 14 tools, all pinned by default)

| ID | Label | Icon |
|----|-------|------|
| `upload` | Upload | upload |
| `text` | Text & Li… | text |
| `document` | Document | doc |
| `video` | Video | video |
| `embed` | Embed iFra… | code |
| `miro` | Miro white… | whiteboard |
| `gdocs` | Google Do… | globe |
| `private` | Private area | door |
| `draw` | Draw | pencil |
| `share` | Share scre… | share |
| `chat` | Chat | chat |
| `broadcast` | Broadcast | broadcast |
| `megaphone` | Megaphone | megaphone |
| `view` | View | grid |

#### UI Regions

1. **Add (+)** — opens portal popover "Pin tools to bar"
2. **Pinned tools** — rendered in pin order from `localStorage`
3. **Camera** — toggles `camOn`; class `camera-on` when on
4. **Mic** — toggles `micOn`; class `mic-on` when on
5. **Leave** — red danger button

#### Tool Click Behavior (`handleToolClick`)

| Tool | Action |
|------|--------|
| `chat` | `onOpenChat()` → opens side panel Chat tab |
| `view` | `onToggleGrid()` → gallery grid view |
| All others | `onToast("{Label} clicked")` |

#### Pin Popover

- Click tool name → same as bar click + closes popover
- Pin/unpin button → `togglePin(id)`; persists to `sc-pinned-v2`
- Click outside → closes popover

### 5.10 Theme Switching (Room)

| Mechanism | Detail |
|-----------|--------|
| `data-theme` on `<html>` | `light` ↔ `dark` via `toggleTheme()` |
| CSS variables | `:root` (light) and `[data-theme="dark"]` in `styles.css` |
| Accent color | Independent; driven by `t.accent` → `--brand-indigo` |
| Panel style | `panelStyle: 'theme'` syncs panel to app theme; `'dark'` forces dark panel |

**Theme toggle locations:** Room topbar, Platform dashboard header, Stage room nav.

### 5.11 Toasts (Room)

- Auto-dismiss: **1800ms**
- Messages: camera on/off, mic on/muted, grid, leave, help, bug, bottom-bar tool clicks

---

## 6. Stage Room View

Broadcast-style live event room. Entered when `view === 'stage'` or from dashboard for stage-enabled spaces.

### 6.1 Layout

```
.stage-room
├── .stage-nav (top)
├── .stage-main
│   ├── .stage-left
│   │   ├── .stage-canvas (branded backdrop, speakers/poll/Q&A)
│   │   └── .stage-controls (control bar)
│   └── .stage-side (360px right panel)
└── [Take a tour] launcher (bottom-left)
```

### 6.2 Top Navigation

| Element | Action |
|---------|--------|
| Logo | SpatialChat mark + wordmark (inverts in dark theme) |
| **Stage** tab | Closes nav modal → live stage view |
| **Rooms** tab | Opens `RoomsModal` |
| **Agenda** tab | Opens `AgendaModal` |
| **Sponsors** tab | Opens `SponsorsModal` |
| **482 watching** pill | Static demo count |
| **Go Live** | Opens `DestinationModal` (RTMP setup) |
| Theme toggle | `onToggleTheme()` |

Active tab derived from `modal` state with indigo underline.

### 6.3 Stage Canvas

#### Brand Watermark (`.stage-brand-watermark`)

- Top-left overlay
- Default: colored dot + background mark/name from `STAGE_BGS`
- Custom logo: uploaded image at `logoSize` px (18–56)
- Font family applied to entire canvas

#### Background Themes (`STAGE_BGS` → `data-bg`)

| ID | Name | Visual |
|----|------|--------|
| `spatial` | SpatialChat | Purple gradient (default) |
| `studio` | Studio Dark | Radial + dark gradient |
| `aurora` | Aurora | Purple → pink → amber |
| `sixsense` | 6sense | Teal |
| `goldcast` | Goldcast | Orange |
| `hp` | HP | Blue |
| `sony` | Sony | Black |

Changed via **Customize** modal.

### 6.4 Speaker Grid

**Data:** `SPEAKERS` — 4 speakers with Unsplash photos.

| Speaker | Role | Notes |
|---------|------|-------|
| Drew Brucker | Host | `.speaking` white outline; HD/4K badge |
| Emma Carter | Speaker | — |
| Liam Walsh | Speaker | Mic reflects user `micOn` |
| Sofia Reyes | Speaker | — |

**Layout:** `.stage-tiles.count-4` — 2×2 grid, 16:10 aspect ratio per tile.

**Hidden when:** `onStage === 'poll'` or `onStage === 'qa'`.

### 6.5 Poll on Stage

**Trigger:** Polls tab → **Show on stage** → `setOnStage('poll')`.

**Layout:** Left column 4 mini speaker thumbnails + right `.stage-poll-card`.

**Poll data:** `POLL` — "Which marketing channel drives the most pipeline?" — 6 options, 423 seed votes.

**Voting:** One vote per session (`pollVote` state). Bars animate; toast "Vote counted".

### 6.6 Q&A on Stage

**Side panel flow:**
1. Questions sorted by votes (+1 if user upvoted)
2. **▲ Upvote** toggles `qaVotes[id]`
3. **Present** → `onStage='qa'`, `presentedQa=item`

**On-stage card:** Tag "Q&A · Live question", asker name, full question text (26px bold).

**Seed:** `QA_SEED` — 4 questions, vote counts 7–24.

### 6.7 Live Captions

| Setting | Default | Behavior |
|---------|---------|----------|
| `captionsOn` | `true` | Toggle via control bar |
| `lang` | `'en'` | 7 languages via globe popover |
| `capIdx` | `0` | Advances every 3.8s through `CAPTION_LINES[lang]` |

**Languages:** en, es, fr, de, hi, ja, pt — only en/es/hi have caption lines; others fall back to English.

### 6.8 Side Panel Tabs

| Tab | Badge | Component |
|-----|-------|-----------|
| Chat | `9+` | `StageChat` |
| People | — | `StagePeople` |
| Q&A | `{qa.length}` (4) | `StageQa` |
| Polls | — | `StagePoll` |

**Orphan components (not tabbed):** `StageMessages`, `StageMedia`, `StageDocs`.

#### Chat Tab — `StageChat`

| Mode | Behavior |
|------|----------|
| Group chat | Shows `CHAT_SEED` (5 messages) |
| Direct (badge 2) | DM list from `DM_PEOPLE` → thread view |

**Composer:**
- Enter sends message
- @ mention button — decorative only
- GIF picker — 6 gradient placeholders
- Emoji picker — 12 emojis
- Auto-scroll on new messages

#### People Tab — `StagePeople`

- Header: "482 in this room"
- 6 people: Host, Speakers, Moderator, Attendees
- Live green dot on Host + first 3
- DM button → toast only (does not switch Chat tab)

#### Polls Tab — `StagePoll`

- Same `POLL` as on-stage
- Pill buttons (indigo; selected = red)
- Percentages after voting
- **Show on stage** button

### 6.9 Control Bar

| Control | State Key | Default | Action |
|---------|-----------|---------|--------|
| LIVE pill | — | Static | Red badge with pulsing dot |
| Timer | `elapsed` | 2589 (43:09) | +1 every second |
| Mic | `micOn` | `true` | Toggle + toast |
| Camera | `camOn` | `true` | Toggle + toast |
| Captions | `captionsOn` | `true` | Toggle on/off |
| Summary | — | — | Opens `SummaryModal` |
| Share screen | — | — | Toast only |
| Language | `lang`, `pop` | — | Caption language popover |
| Customize | — | — | Opens `StageCustomizeModal` |
| Raise Hand | `raiseHand` | `false` | Toggle; active = indigo |
| Record | `recording`, `recTime`, `quality` | — | Recording popover |
| Transcribe | `transcribing` | `false` | Toggle independent of captions |
| Leave | — | — | `onLeave()` → room view |

#### Recording Popover

- Quality: 720p, 1080p (default), 2160p/4K
- Start/Stop recording → toggles `recording`, starts `recTime` counter
- Start/Stop transcription duplicate toggle

### 6.10 Stage Tour (`stage-tour.jsx`)

**Launcher:** Fixed bottom-left "Take a tour" → role picker.

| Role | Steps | Focus Areas |
|------|-------|-------------|
| Admin | 8 | Nav, audience/Go Live, canvas, controls, record, transcription, side panel, leave |
| Guest | 7 | Nav, canvas, mic/cam, raise hand, chat, Q&A, attendee count |

**Mechanics:** SVG mask spotlight, glass card (380px), Next/Back/Skip/Finish, Escape to close, arrow keys navigate.

### 6.11 Stage Modals

| Modal Key | Title | Key Interactions |
|-----------|-------|------------------|
| `destination` | Add destination | RTMP platforms, server field, stream key → toast + close |
| `customize` | Customize stage | Background swatches, logo upload, size slider, font picker |
| `summary` | Transcription summary | Key points + follow-ups; Copy summary |
| `rooms` | Rooms | 8 rooms; click → toast "Joining…" |
| `agenda` | Event agenda | 7 sessions; live/done states; Enter space button |
| `sponsors` | Event sponsors | HP, Sony, 6sense, Goldcast cards |
| `clip` | Create clip | Trim range, aspect ratio — **no in-room trigger** |
| `share` | Share clip | LinkedIn, YouTube, X, Download destinations |

**Exported to `window`:** `StageRoom`, `ClipModal`, `ShareModal`, `AgendaModal`, `SponsorsModal`.

### 6.12 Stage Mock Data Seeds

| Constant | Contents |
|----------|----------|
| `SPEAKERS` | 4 speakers with photos, roles |
| `STAGE_BGS` | 7 brand backgrounds |
| `LANGUAGES` | 7 caption languages |
| `CAPTION_LINES` | en (4), es (2), hi (2) rotating lines |
| `AGENDA` | 7 sessions; item 3 (Keynote) is live |
| `SPONSORS` | HP, Sony, 6sense, Goldcast |
| `DM_PEOPLE` | Emma, Marco, Sarah with threads |
| `CHAT_SEED` | 5 group chat messages |
| `QA_SEED` | 4 questions with vote counts |
| `POLL` | Marketing channel poll, 6 options |

### 6.13 Stage Timers & Demo Behaviors

| Behavior | Interval |
|----------|----------|
| Event timer (`elapsed`) | +1 every 1 second |
| Recording timer (`recTime`) | +1 while recording |
| Caption rotation (`capIdx`) | Every 3.8s when captions on |
| Toast auto-dismiss | 1.9s |
| Popover dismiss | Outside mousedown |

---

## 7. Platform Dashboard

Event organizer platform. Rendered when `view === 'dashboard'`.

### 7.1 Shell Layout

| Region | CSS Class | Contents |
|--------|-----------|----------|
| Sidebar | `.plat-side` | Logo, collapse toggle, nav items |
| Header | `.plat-header` | Theme toggle, user dropdown |
| Body | `.plat-body` | Active page component |

### 7.2 Sidebar Navigation (`NAV` array)

| ID | Label | Icon | Component |
|----|-------|------|-----------|
| `home` | Home | home | `HomePage` |
| `spaces` | My Spaces | grid | `SpacesPage` |
| `events` | Events | calendar | `EventsPage` |
| `registration` | Registration | doc | Create Event flow |
| `people` | People | users | `PeoplePage` |
| `engagement` | Engagement | chat | `EngagementPage` |
| `analytics` | Analytics | chart | `AnalyticsView` |
| `revenue` | Revenue | receipt | `RevenuePage` |
| `recordings` | Recordings | video | `RecordingsPage` |
| `networking` | Networking | share | `NetworkingPage` |
| `community` | Community | globe | `CommunityPage` |
| `ai` | SpatialChat AI | megaphone | `AIAgentPage` |
| `integrations` | Integrations | code | `IntegrationsPage` |
| *(separator)* | | | |
| `billing` | Billing | receipt | `BillingPage` |
| `settings` | Settings | settings | `SettingsPage` |
| `support` | Support | help | `ComingSoon` placeholder |

### 7.3 Header Controls

| Element | Action |
|---------|--------|
| Theme toggle | Moon/sun icon → `onToggleTheme()` |
| User menu | Arty Starr / `arty@twilightcity.net` |
| → Settings | `go('settings')` |
| → Go to My Space | Opens Space Picker modal |

**Toast:** 2.2s auto-dismiss via `showToast(msg)`.

### 7.4 My Spaces (`SpacesPage`)

**Data:** `PLATFORM.spaces`

| ID | Name | Team | Live | Stage |
|----|------|------|------|-------|
| thinkies | Thinkies World Congress | Twilight City | 3 | ✅ |
| myspace | My Space | In My Team | 0 | — |
| cecils | Cecil's Virtual Lounge | Pomona College | 0 | — |
| demo | Live Demo | Demo | 1 | — |

**Left sidebar filters:** Last visited, Live Demo, per-team, New team (last two partially wired).

**Space row click:** `onEnter(space)` → Space Picker → room or stage.

**··· menu:** Enter (wired), Rename/Share/Remove (no-op).

### 7.5 Events (`EventsPage`)

**Data:** `PLATFORM.events`

| Event | Date | Status |
|-------|------|--------|
| thinkies | May 20, 2026 | Green accent |
| cecils | Apr 17, 2026 | — |

**Event tile click:** `onOpenAnalytics(e.id)` → Analytics detail.

**KPIs per tile:** Attendees, Peak, Avg dwell, Rooms.

### 7.6 Registration → Create Event Flow

**Note:** Sidebar "Registration" does NOT render `RegistrationPage` (orphan component). It opens the Create Event wizard.

#### Wizard Stages (`createStage`)

| Stage | Component | Content |
|-------|-----------|---------|
| `type` | `CreateEventIntro` step 1 | Webinar vs Virtual Event |
| `method` | `CreateEventIntro` step 2 | Create manually vs With SpatialChat AI |
| `build` | `CreateEventModal` | Full inline builder |

#### CreateEventModal Tabs

| Tab | View |
|-----|------|
| Registration | Flow canvas (7 nodes) |
| Landing page | `BuilderView` |
| Branding & CSS | `BrandingView` |

**Registration flow nodes (left-to-right):**
1. Start
2. Registration form (First/Last/Email locked; add/delete questions)
3. Attendee preferences (city, dietary, emergency contact)
4. Ticket selection (Diamond $200, Gold $80, Virtual Free)
5. Payment gateway (Stripe "Connected")
6. Confirmation email (subject, chips)
7. Thank You page

**Between nodes:** + connectors (toast only).

**Landing page builder widgets:** Schedule, Contact Form, Media Slider, Text, Button, Image, Icon, Map, Photo Gallery, Embed HTML.

**Branding:** Live form preview, Generate theme (purple/pink), Clear CSS, Custom CSS textarea.

**Publish success:** Copy link, Add to Google Calendar (real URL), Open event space → Home.

### 7.7 People (`PeoplePage`)

**Base data:** `PLATFORM.people` (20 attendees) enriched with inline arrays (title, dept, country, company, CRM source).

| Feature | Wired? |
|---------|--------|
| Search (name, email, company) | ✅ Filters table |
| Scope tabs (All events / Event-specific) | ❌ UI only |
| Filter dropdowns (Event, Title, Company, Country, Date) | ❌ Label only |
| Upload CSV / Sync CRM / Invite | Toast only |
| Bulk selection → Invite / Export | Toast only |

**Table columns:** Checkbox, Attendee, Title, Company, Country, Date joined, Source.

### 7.8 Engagement (`EngagementPage`)

**Data:** `PLATFORM.engagement`

**KPI row:** Polls run (1), Chat messages (35), Tracked actions (174), Active facilitators (7).

**Charts:**
- Live Polls — "Which session should we run first?" with 3 options
- Action Mix — Megaphone, Mic Toggle, Chat Message, Camera Toggle, Element Shared

### 7.9 Revenue (`RevenuePage`)

**Inline mock data** (not from `PLATFORM.home`).

**KPIs:** Ticket revenue $31,450, Paying attendees 83, Avg $379, Top company Apple $897.

**Sections:** Revenue by company bar chart, Revenue by attendee table (7 rows).

**Filters:** Search, All events, Date range, Company, Ticket — all non-functional.

### 7.10 Recordings (`RecordingsPage`)

**Inline mock** (not `PLATFORM.recordings`).

**Tabs:** Recordings (4) / Clips (3).

**Per-card actions:**

| Button | Behavior |
|--------|----------|
| Edit | Opens `ClipModal` |
| Clip | Opens `ClipModal` |
| Summary | Opens `SummaryModal` |
| Share | Opens `ShareModal` |
| View / Publish | Toast |

### 7.11 Networking (`NetworkingPage`)

Preview-only. Featured member panel + Online Now grid with match scores.

**Visit community to network** — no navigation.

### 7.12 Community (`CommunityPage`)

**Data:** `PLATFORM.community` groups.

**Hardcoded KPIs:** Members 1,284, Posts 3,902, Likes 12.4K, Events 42, Monthly active 68%.

**Active groups:** Thinkies World Congress, CecilsVirtualLounge — Open button (no handler).

### 7.13 Billing (`BillingPage`)

**Data:** `PLATFORM.billing`

**Summary:** Business plan, Next billing Jul 1 2026, 100 users, $799/month.

**Invoices:** INV-2042, INV-2018, INV-1994 — all Paid.

**Change plan** → `ChangePlanModal`.

### 7.14 Settings (`SettingsPage`)

**11 nav items** — only Team and Basic Info have content.

#### Team Tab
- Filter pills: All (8), Active (7), Pending (0), Inactive (1)
- 8 hardcoded `TEAM_MEMBERS` with roles, Two-step auth, last login
- Export / Add member → toast

#### Basic Info Tab
- Organization name input (default "Twilight City")
- Toggles: Public event directory, Registration emails, Auto-publish replays, Custom branding

### 7.15 SpatialChat AI (`AIAgentPage`)

- Opening agent message
- User/agent chat bubbles
- Input + send (Enter) → canned agent reply
- **Try a prompt** — 4 clickable prompts
- **New chat** — resets to first message

### 7.16 Integrations (`integrations-page.jsx`)

**32 integrations** in `INTEGRATIONS` array, 8 categories.

**Pre-connected:** Salesforce, HubSpot, Slack, Stripe.

**Featured (when All, no search):** Salesforce, HubSpot, Zoom, Slido.

**Connect toggle:** In-memory only (lost on refresh).

### 7.17 Support

`ComingSoon` placeholder with help center copy.

---

## 8. Home Dashboard & Editable Widgets

### 8.1 Page Header

| Element | Content / Action |
|---------|----------------|
| Title | "Welcome back, Arty" |
| Subtitle | "Twilight City · 2 events · updated 4 minutes ago" (static) |
| Customize dashboard | Enters edit mode |
| Create Event | Opens registration wizard |
| Add widget (edit mode) | Shows hidden widget gallery |
| Reset (edit mode) | Clears localStorage, restores defaults |
| Done (edit mode) | Exits edit mode |

### 8.2 Launch Banner

"Launch Your Live Space" → **Go to My Space** → Space Picker modal.

### 8.3 Widget System

**localStorage key:** `sc-home-widgets-v1`

**Persisted per widget:** `{ id, visible, span, title?, sub? }`

#### Widget Catalog (7 types)

| ID | Label | Default Span | Data Source | Deep Link |
|----|-------|--------------|-------------|-----------|
| `reg-timeline` | Registrations timeline | 1 (half) | `PLATFORM.home.regTimeline` → ComboChart | View Details → Analytics |
| `weekly-reg` | Weekly registrations | 1 | `PLATFORM.home.weeklyReg` → LineChart | — |
| `stat-trio` | Registration summary | 2 (full, fixed) | `PLATFORM.home.statTrio` | — |
| `revenue-ticket` | Revenue by ticket | 1 | `PLATFORM.home.revenueByTicket` → DonutLegend | Revenue page |
| `reg-ticket` | Registrations by ticket | 1 | `PLATFORM.home.regByTicket` → DonutLegend | — |
| `event-performance` | Event performance | 1 | `PLATFORM.home.performance` | All Analytics |
| `recent-activity` | Recent activity | 1 | `PLATFORM.home.activity` | — |

#### Default Layout Order

`reg-timeline` → `weekly-reg` → `stat-trio` → `revenue-ticket` → `reg-ticket` → `event-performance` → `recent-activity`

#### Customize Mode UI

- Yellow edit banner
- Per-widget toolbar: Move up/down, Widget settings (title, subtitle, width), Remove
- Add widget panel for hidden widgets
- Empty state when all hidden

#### Chart Primitives (platform-shell.jsx)

`AreaChart`, `Donut`, `ComboChart`, `LineChart`, `DonutLegend`

---

## 9. Analytics (Event Intelligence)

### 9.1 List View (`eventId === null`)

- Title: "Event Intelligence"
- Export all button (no handler)
- Grid of tiles from `EVENTS_DATA` (thinkies, cecils)
- Click tile → detail view

### 9.2 Detail View

**Breadcrumb:** Event Intelligence → `{ev.space}` (click root → list)

**Toolbar:**
- View mode: Edit dashboard, Download PDF, Raw data CSV (no handlers)
- Edit mode: Add widget, Done editing

**Hero:** Event Intelligence Report badge, name, host/space/date/timezone, summary paragraph.

### 9.3 Editable Dashboard Widgets (session state only)

| Widget ID | Section | Component |
|-----------|---------|-----------|
| `kpis` | KPI strip | `KpiStrip` |
| `pulse` | At a glance | `EngagementPulse` |
| `attendance` | Attendance quality | `AttendanceSection` |
| `rooms` | Room effectiveness | `RoomsSection` |
| `journey` | Movement & journey | `JourneySection` |
| `segments` | Attendee segmentation | `SegmentationSection` |
| `roster` | Top attendees | `RosterSection` |
| `interaction` | Interaction analysis | `InteractionSection` |
| `recs` | Recommendations | `RecommendationsSection` |

Edit mode: remove widget, Add a widget tile, gallery modal.

### 9.4 Section Details

#### KPI Strip (5 cards)
Unique Attendees, Peak Concurrency, Average Dwell, Exploration Rate, Interaction Rate.

#### At a Glance (`EngagementPulse`)
3 tiles + 4 narrative highlights (dwell, movement, anchor room, interaction lift).

#### Attendance Quality
- Dwell Distribution bar histogram
- Live Concurrency area chart with peak marker

#### Room Effectiveness
Table: name, type tag, role tag, attendees, dwell share bar, avg dwell.

#### Movement & Journey
Path chips with attendee counts (e.g. Keynote → Emerald Table → …).

#### Attendee Segmentation
Persona donut + legend (Explorer, Observer, Connector, Drop-in).

#### Top Attendees
Cards: score, name, persona, role, min/rooms/actions, badge chips.

#### Interaction Analysis
Action Mix bars + Badge Guide (TE, SP, CC, VF, FR, RC definitions).

#### Recommendations
Numbered list from `ev.recommendations`.

---

## 10. All Modals

### Platform Modals (`platform-modals.jsx`)

| Modal | Trigger | Key Features |
|-------|---------|--------------|
| `ChangePlanModal` | Billing → Change plan | Subscription/One-time tabs; Free/Business/Enterprise; capacity chips |
| `SpacePickerModal` | Home banner, user menu, My Spaces | Lists spaces; click → enter |
| `CreateEventIntro` | Registration nav | 2-step wizard (type + method) |
| `CreateEventModal` | Wizard step 3 | Full event builder (inline) |

### Stage Modals (`stage-room.jsx`)

| Modal | Trigger | Key Features |
|-------|---------|--------------|
| `DestinationModal` | Go Live | RTMP platform picker |
| `StageCustomizeModal` | Customize button | Backgrounds, logo, font |
| `SummaryModal` | Summary button / Recordings | AI key points |
| `RoomsModal` | Rooms nav tab | 8 room switcher |
| `AgendaModal` | Agenda nav tab | 7 session schedule |
| `SponsorsModal` | Sponsors nav tab | Sponsor cards |
| `ClipModal` | Recordings page | Trim, aspect ratio |
| `ShareModal` | Recordings page | Social destinations |

### Analytics Modal

"Add widget" gallery — inline in `AnalyticsView` edit mode.

---

## 11. Tweaks Panel & Edit Mode

### Framework (`tweaks-panel.jsx`)

Exported to `window`: `useTweaks`, `TweaksPanel`, `TweakSection`, `TweakRadio`, `TweakColor`, `TweakToggle`, `TweakSlider`, `TweakSelect`, `TweakText`, `TweakNumber`, `TweakButton`.

- Hidden by default; opens on host message `__activate_edit_mode`
- Draggable floating panel (bottom-right)
- `setTweak(key, value)` updates React state + posts to parent + dispatches `tweakchange` event

### Room-Specific Tweaks (`TweaksUI` in `app.jsx`)

| Section | Control | Key | Options | Effect |
|---------|---------|-----|---------|--------|
| Theme | Mode | `theme` | light, dark | `data-theme` on `<html>` |
| Theme | Accent | `accent` | 5 hex colors | `--brand-indigo` CSS var |
| Side panel | Style | `panelStyle` | dark, theme | Panel color sync |
| Room scene | Scene | `scene` | lobby, stage, spatial, workplace, empty | `data-scene` on canvas |

**Defaults (`TWEAK_DEFAULTS`):** `theme: "light"`, `accent: "#5B5BF5"`, `panelStyle: "theme"`, `scene: "lobby"`.

---

## 12. Mock Data Reference

### `window.PLATFORM` (`platform-data.js`)

| Key | Used By | Contents |
|-----|---------|----------|
| `user` | Shell header | Arty Starr, email |
| `org` | Home subtitle | Twilight City |
| `spaces` | My Spaces, Space Picker | 4 spaces |
| `events` | Events page | 2 events |
| `people` | People page | 20 attendees |
| `engagement` | Engagement page | Polls, action mix |
| `home` | Home widgets | Charts, stats, activity |
| `community` | Community page | 2 groups |
| `billing` | Billing page | Plan, invoices |
| `plans` | Change Plan modal | Pricing tiers |

**Defined but unused in UI:** `home.trend`, `home.geo`, `personaTotals`, `recordings`.

### `window.EVENTS_DATA` (`analytics-data.js`)

Per-event analytics for `thinkies` and `cecils`:
- KPIs, dwell histogram, concurrency, rooms, journey paths
- Personas, top attendees, action mix, recommendations

### Inline Mock Data (not in PLATFORM)

| Feature | Location |
|---------|----------|
| People enrichment arrays | `platform-pages.jsx` |
| Revenue transactions | `RevenuePage` inline |
| Recordings/clips | `RecordingsPage` inline |
| Networking members | `NetworkingPage` inline |
| Community KPIs | `CommunityPage` hardcoded |
| Settings team members | `TEAM_MEMBERS` constant |
| Integrations catalog | `INTEGRATIONS` in integrations-page.jsx |
| Stage room seeds | Constants in `stage-room.jsx` |
| Chat/poll seeds | Constants in `side-panel.jsx` |

---

## 13. Wired vs Demo-Only Behaviors

### Fully Wired (functional state changes)

| Feature | Behavior |
|---------|----------|
| View routing | room ↔ dashboard ↔ stage |
| Theme toggle | light/dark across all views |
| Scene selection | 5 room backgrounds |
| Side panel tabs | Switch/collapse |
| Chat send | Appends messages |
| Poll create/vote/end | Full poll lifecycle |
| Bottom bar cam/mic/grid | Toggle state + visual |
| Tool pin/unpin | localStorage persistence |
| Home widget customize | localStorage persistence |
| Analytics widget edit | Session state reorder |
| Stage mic/cam/captions/record | Toggle + timers |
| Stage poll/Q&A on stage | Overlay replacement |
| Stage chat send | Appends to thread |
| Create Event builder | Local field edits |
| Integrations connect | In-memory toggle |
| People search | Filters table rows |

### Demo-Only (toast or no handler)

| Feature | What Happens |
|---------|--------------|
| INVITE / MEET buttons | Nothing |
| Add Room | Nothing |
| Calendar event click | Hover only |
| Most bottom-bar tools | Toast "{Label} clicked" |
| Left rail buttons | Nothing |
| People/Engagement/Revenue filters | Label changes only |
| Export/Download buttons | Nothing or toast |
| Networking community link | Nothing |
| Community Open button | Nothing |
| Support Get started | Nothing |
| Settings empty tabs | Placeholder |
| AI Agent replies | Canned response |
| Stage share screen | Toast only |
| Stage People DM | Toast only |

### Persistence Summary

| Data | Persists? | Where |
|------|-----------|-------|
| Home widget layout | ✅ Yes | `localStorage` `sc-home-widgets-v1` |
| Bottom bar pins | ✅ Yes | `localStorage` `sc-pinned-v2` |
| Theme/accent/scene | ⚠️ Session | Tweaks panel state |
| Everything else | ❌ No | Lost on refresh |

---

## Appendix A: Icon Reference (`icons.jsx`)

`menu`, `search`, `invite`, `meet`, `sun`, `moon`, `user`, `chat`, `calendar`, `caretRight`, `plus`, `close`, `mic`, `micOff`, `cam`, `camOff`, `upload`, `text`, `doc`, `video`, `code`, `whiteboard`, `globe`, `door`, `pencil`, `share`, `broadcast`, `megaphone`, `grid`, `power`, `help`, `bug`, `pin`, `pinFilled`, `home`, `clock`, `chart`, `send`, `emoji`, `shield`, `check`, `receipt`, `settings`, `users`, `megaphone`, and more.

---

## Appendix B: Quick Page → Data Map

| Nav ID | Component | Primary Data |
|--------|-----------|--------------|
| home | `HomePage` | `PLATFORM.home` + localStorage |
| spaces | `SpacesPage` | `PLATFORM.spaces` |
| events | `EventsPage` | `PLATFORM.events` |
| registration | Create Event wizard | Local state |
| people | `PeoplePage` | `PLATFORM.people` + enrichment |
| engagement | `EngagementPage` | `PLATFORM.engagement` |
| analytics | `AnalyticsView` | `EVENTS_DATA` |
| revenue | `RevenuePage` | Inline mock |
| recordings | `RecordingsPage` | Inline mock + stage modals |
| networking | `NetworkingPage` | Inline mock |
| community | `CommunityPage` | `PLATFORM.community` + inline KPIs |
| ai | `AIAgentPage` | Local chat state |
| integrations | `IntegrationsPage` | `INTEGRATIONS` constant |
| billing | `BillingPage` | `PLATFORM.billing` |
| settings | `SettingsPage` | `TEAM_MEMBERS` + toggles |
| support | `ComingSoon` | Static |

---

*End of functionality reference.*
