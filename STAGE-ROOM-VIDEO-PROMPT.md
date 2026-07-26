# SpatialChat Stage Room — Scene-Based Video Production Prompt

Use this document as the **master prompt** for screen recording, motion design, or AI video generation.  
Each scene includes: duration, shot type, exact UI actions, voiceover, on-screen text, and mood.

**Product:** SpatialChat Stage Room  
**Event demo:** Thinkies World Congress · May 20, 2026  
**Entry path:** Platform → Events → Thinkies World Congress → Enter space  
**Alt entry:** Spatial view → MENU → Enter Stage Room  
**Resolution:** 1920×1080 (16:9) for landing page · export 9:16 cuts from Clip modal scene  
**Total runtime:** ~90 seconds (hero) · ~150 seconds (full showcase)

---

## GLOBAL STYLE GUIDE (apply to every scene)

| Element | Direction |
|---------|-----------|
| **Look** | Clean, premium B2B SaaS — not gaming, not corporate boring. Think Goldcast × Livestorm × Riverside. |
| **Color** | Purple gradient stage (`#5B5BF5 → #7C3AED`) as hero. White UI chrome. Indigo accents. |
| **Typography on overlays** | Bold sans-serif (Geist/Inter). Headlines 48–64px. Subheads 24–32px. |
| **Cursor** | Smooth, deliberate movements. Pause 0.5s before each click. No jitter. |
| **Pace** | Confident, not rushed. Let poll bars animate. Let captions rotate once per scene. |
| **Music** | Uplifting electronic / ambient corporate. Build from 0:00, peak at poll+Q&A (0:25–0:45), resolve at end. |
| **Avoid** | Poll button on bottom bar · HD badge on all speakers · "Import CSV" · generic "AI Agent" (use **SpatialChat AI**) |

---

## CAST & DEMO DATA (keep consistent)

| Role | Name | Notes |
|------|------|-------|
| Host | Drew Brucker | White outline on tile · **HD badge only on host** |
| Speaker | Emma Carter | Keynote in agenda · "On now" session |
| Speaker | Liam Walsh | — |
| Speaker | Sofia Reyes | — |
| Live count | **482 watching** | Top nav pill |
| Event timer | Starts **43:09** | Counts up |
| Poll question | What marketing channel is most effective for your business? | 6 options |
| Sample Q&A | How do you measure ROI on a virtual event vs in-person? | Omar Vega · 24 votes |

---

# 🎬 HERO CUT — 90 SECONDS (8 SCENES)

Use this for landing page hero autoplay.

---

## SCENE 01 — Cold open / The broadcast moment
**Duration:** 0:00 – 0:08 (8 sec)  
**Shot:** Slow zoom into full Stage Room — wide establishing  
**UI state:** Default view. Purple SpatialChat gradient. 4 speaker tiles. LIVE pill red. Timer 43:09+. Captions ON.

### Visual prompt
```
Fullscreen SpatialChat Stage Room. Branded purple gradient stage canvas. Four speaker video 
tiles in 2x2 grid, 16:10 ratio, rounded corners, soft shadow. Host tile (top-left) has white 
outline and small HD badge top-right. Bottom center: live caption overlay with speaker name 
in indigo and white subtitle text. Top nav: SpatialChat logo, tabs Stage/Rooms/Agenda/Sponsors, 
"482 watching" pill, red "Go Live" button. Bottom control bar: LIVE badge, timer, mic/cam/captions. 
Right side panel: Chat tab active with message thread. Cinematic slow push-in. Premium SaaS aesthetic.
```

### On-screen actions
- None (hold shot). Captions rotate once naturally.

### Voiceover
> "This isn't a video call. It's a broadcast."

### Text overlay (optional)
- **SpatialChat Stage Room** (fade in bottom-left, 0:02)
- Sub: *Run live events like a channel, not a one-off.*

### Music
- Soft pulse intro. Low synth pad.

---

## SCENE 02 — Audience scale + accessibility
**Duration:** 0:08 – 0:18 (10 sec)  
**Shot:** Medium → close on top nav, then pan down to captions  
**UI state:** Same. Highlight "482 watching" then caption overlay.

### Visual prompt
```
Camera pans from top navigation "482 watching" attendee pill to live caption bar at bottom 
of stage canvas. Caption shows "Drew Brucker" name and dialogue about events as a channel. 
Cut to globe/language button in control bar opening popover with 7 languages: English, 
Español, Français, Deutsch, हिन्दी, 日本語, Português. Select Spanish — caption text 
changes to Spanish. Inclusive, global event feel.
```

### On-screen actions
1. Hover **482 watching** (0:08)
2. Pan to captions — let one line play (0:10)
3. Click **globe / EN** in control bar (0:13)
4. Select **Español** (0:15)
5. Toast: "Captions: Spanish" (0:16)

### Voiceover
> "Hundreds watching live. Captions in seven languages — so nobody is left behind."

### Text overlay
- **482 live attendees**
- **7 caption languages**

### Music
- Slight lift. Add light percussion.

---

## SCENE 03 — Engagement: Poll goes ON STAGE
**Duration:** 0:18 – 0:32 (14 sec)  
**Shot:** Split focus — side panel → full canvas transition  
**UI state:** Polls tab → vote → Show on stage

### Visual prompt
```
Right side panel: Polls tab selected. Poll question "What marketing channel is most effective 
for your business?" with six pill options. Cursor clicks "Video marketing". Vote bar animates. 
Cursor clicks "Show on stage" button with broadcast icon. Main canvas transitions: left column 
shows four mini speaker thumbnails, right shows large poll card with animated percentage bars 
filling in. TV-style interactive broadcast. Energetic but professional.
```

### On-screen actions
1. Click side tab **Polls** (0:18)
2. Click option **Video marketing** (0:21) — toast "Vote counted"
3. Click **Show on stage** (0:24)
4. Hold on canvas overlay — bars animate to percentages (0:26–0:32)

### Voiceover
> "Launch a poll in the sidebar — then push it to the main stage. Engagement that fills the screen, not a hidden widget."

### Text overlay
- **Polls on stage** (big, center, 0:26)
- Sub: *Side panel → main canvas in one click*

### Music
- Beat drop / energy peak.

### ⚠️ Convention
- Do NOT click a Poll button on the bottom control bar. Polls live in the side panel only.

---

## SCENE 04 — Q&A: Audience voice on the show
**Duration:** 0:32 – 0:44 (12 sec)  
**Shot:** Side panel Q&A → Present → stage Q&A card  
**UI state:** Return to speaker grid first (click Stage tab), then Q&A flow

### Visual prompt
```
Side panel Q&A tab. Four questions listed with upvote counts. Cursor clicks upvote arrow 
on top question "How do you measure ROI on a virtual event vs in-person?" — count increases. 
Clicks red "Present" button. Stage canvas switches to Q&A overlay card: tag "Q&A · Live question", 
"Omar Vega asked", large bold question text. Side panel item shows purple border "● On stage now". 
Democratic, curated audience participation.
```

### On-screen actions
1. Click nav tab **Stage** (return from poll) OR leave poll on stage — either works (0:32)
2. Click side tab **Q&A** (0:33)
3. Click **▲ upvote** on top question (0:35)
4. Click **Present** (0:37)
5. Hold Q&A card on canvas (0:38–0:44)

### Voiceover
> "Attendees upvote the questions that matter. You present the best ones — live on stage."

### Text overlay
- **Q&A on stage**
- Sub: *Curated by your audience*

---

## SCENE 05 — Go Live: Multistream everywhere
**Duration:** 0:44 – 0:54 (10 sec)  
**Shot:** Top nav → Go Live modal fullscreen  
**UI state:** Destination modal open

### Visual prompt
```
Top navigation red "Go Live" button with pulsing dot. Click opens "Add destination" modal. 
Platform picker row: YouTube, Facebook, LinkedIn, X, Custom — each with brand color icon. 
Select YouTube. Server field shows ingest URL. Stream key field masked then revealed. 
"Create destination" purple CTA. Simulcast / RTMP professional streaming setup. Clean modal UI.
```

### On-screen actions
1. Click **Go Live** (0:44)
2. Click **YouTube** platform (0:46)
3. Brief pause on server + stream key (0:48)
4. Click **Create destination** (0:51) — toast "you're live"

### Voiceover
> "One stage. Stream to YouTube, LinkedIn, Facebook, or any RTMP endpoint."

### Text overlay
- **Go Live anywhere**

---

## SCENE 06 — Brand it: White-label the stage
**Duration:** 0:54 – 1:04 (10 sec)  
**Shot:** Control bar Customize → modal → canvas update  
**UI state:** Customize modal → HP theme → save

### Visual prompt
```
Control bar "Customize" button opens branding modal. Row of seven background swatches: 
SpatialChat purple, Studio Dark, Aurora, 6sense teal, Goldcast orange, HP blue, Sony black. 
Cursor selects HP blue gradient. Logo upload area — optional: quick upload sponsor logo. 
Font selector: Geist, Inter, Poppins. Click "Save changes". Stage canvas transitions to 
HP blue branded backdrop. White-label / sponsor-ready in seconds.
```

### On-screen actions
1. Close Go Live modal if open (0:54)
2. Click **Customize** in control bar (0:55)
3. Click **HP** blue swatch (0:57)
4. Optional: drag logo size slider (0:59)
5. Click **Save changes** (1:02)

### Voiceover
> "Match your brand — or your sponsor's. Backgrounds, logos, fonts — in one click."

### Text overlay
- **Your brand. Your stage.**

---

## SCENE 07 — Record + AI Summary
**Duration:** 1:04 – 1:16 (12 sec)  
**Shot:** Record popover → 4K → recording state → Summary modal  
**UI state:** Recording on, then Summary modal

### Visual prompt
```
Control bar Record button opens popover: 720p, 1080p, 2160p/4K quality options. Select 4K. 
Click "Start recording" — Record button turns red with timer counting up. Click "Summary" 
button opens "Transcription summary" modal: four AI key points bullet list, three suggested 
follow-ups in green. "Copy summary" CTA. Post-production and AI recap from the same session.
```

### On-screen actions
1. Click **Record** (1:04)
2. Select **2160p / 4K** (1:06)
3. Click **Start recording** (1:08) — red recording state
4. Click **Summary** (1:11)
5. Scroll key points briefly (1:12–1:16)

### Voiceover
> "Record in 4K. Transcribe live. Leave with an AI summary — ready for your team and your attendees."

### Text overlay
- **4K recording**
- **AI transcription summary**

---

## SCENE 08 — One event, many rooms + CTA
**Duration:** 1:16 – 1:30 (14 sec)  
**Shot:** Rooms modal → quick cuts → logo end card  
**UI state:** Rooms modal with 8 rooms

### Visual prompt
```
Top nav "Rooms" tab opens modal: eight rooms listed — Main Stage (482, Live), Keynote Room, 
Emerald Idea Garden (Spatial, 34), Sapphire Idea Garden (Spatial, 21), Workshop tables, 
Networking Lounge, Welcome Nest. Cursor hovers Spatial rooms. Quick montage cut: Agenda 
modal showing keynote "On now", Sponsors modal with HP/Sony/6sense/Goldcast. Fade to black 
with SpatialChat logo and CTA button "Start your stage".
```

### On-screen actions
1. Click **Rooms** tab (1:16)
2. Hover **Emerald Idea Garden** + **Sapphire Idea Garden** (1:18–1:20)
3. Close → click **Agenda** — show "● On now" keynote row (1:22)
4. Close → click **Sponsors** — flash sponsor cards (1:24)
5. Fade to end card (1:26)

### Voiceover
> "Keynote on stage. Breakouts in spatial rooms. Sponsors in the lounge. SpatialChat Stage Room — run events like a channel."

### Text overlay (end card)
- **SpatialChat Stage Room**
- CTA button: **Start your free stage →**
- Sub: *Broadcast · Engage · Record · Repurpose*

### Music
- Resolve to clean outro. Logo sting.

---

# 🎬 EXTENDED CUT — SCENES 09–16 (add +60 sec for full landing page)

---

## SCENE 09 — Chat energy (social proof)
**Duration:** 1:30 – 1:40 (10 sec)  
**Shot:** Side panel Chat tab close-up

### Visual prompt
```
Chat tab active. Group chat thread with emoji reactions (fire emojis), thoughtful attendee 
messages. Cursor opens GIF picker — selects "Applause" gradient GIF. Message posts. 
Segment toggle to Direct — shows 2 unread DMs. Community energy, alive chat room.
```

### On-screen actions
1. Click **Chat** tab
2. Scroll thread — show 🔥 messages
3. Click **GIF** → send Applause GIF
4. Toggle **Direct** — show unread badge

### Voiceover
> "Chat, GIFs, and direct messages — the room stays alive while the show runs."

### Text overlay
- **Real-time community**

---

## SCENE 10 — People & roles
**Duration:** 1:40 – 1:48 (8 sec)  
**Shot:** People tab

### Visual prompt
```
People tab: "482 in this room" header. List of Host, Speakers, Moderator, Attendees with 
profile photos and green live dots on active participants. Role labels visible. 
Professional event roster.
```

### Voiceover
> "Everyone has a role. Hosts, speakers, moderators, attendees — always clear who is in the room."

---

## SCENE 11 — Raise hand (guest participation)
**Duration:** 1:48 – 1:55 (7 sec)  
**Shot:** Control bar Raise Hand button

### Visual prompt
```
"Raise Hand" button in control bar. Click — button turns indigo active state. Toast: 
"Hand raised ✋". Guest participation without interrupting the broadcast.
```

### Voiceover
> "Want to speak? Raise your hand. The host sees you — without breaking the flow."

---

## SCENE 12 — Agenda: Run of show
**Duration:** 1:55 – 2:05 (10 sec)  
**Shot:** Agenda modal full screen

### Visual prompt
```
Agenda modal: seven sessions timeline. Done sessions greyed with checkmarks. Current session 
"Keynote — Events as a channel" highlighted purple with "● On now". Upcoming panel and Q&A 
listed. "Enter space" buttons on active rows. Professional conference run-of-show.
```

### Voiceover
> "A full conference agenda — keynotes, panels, Q&A, breakouts — all in one event."

---

## SCENE 13 — Device setup → join breakout (flow)
**Duration:** 2:05 – 2:15 (10 sec)  
**Shot:** Agenda → Enter space → Device Setup overlay

### Visual prompt
```
Click "Enter space" on breakout row. Fullscreen Device Setup overlay: camera preview left, 
device selectors right, purple "Join Space" button. Blurred event background behind modal. 
Optional: "Keep current settings" shortcut card. Seamless room switching.
```

### Voiceover
> "Switch rooms without friction — camera and mic check every time, or keep your settings and go."

---

## SCENE 14 — Clip & Share (content repurposing)
**Duration:** 2:15 – 2:28 (13 sec)  
**Shot:** Platform Recordings page OR Clip modal (if triggered from stage)

### Visual prompt
```
"Create clip" modal: speaker thumbnail with REC 4K badge, trim timeline 12:04–12:38, 
title "The shift to events as a channel", aspect ratio pills 9:16 / 1:1 / 16:9. 
Click Share — destinations modal: LinkedIn, YouTube, X, Download multi-select. 
Caption field with hashtags. "Share to 2" button. Content repurposing pipeline.
```

### Voiceover
> "Trim a highlight. Pick 9:16 for Shorts. Share to LinkedIn and YouTube — from the same session."

### Text overlay
- **Clip · Share · Repurpose**

---

## SCENE 15 — Guided tour (trust / onboarding)
**Duration:** 2:28 – 2:38 (10 sec)  
**Shot:** "Take a tour" launcher bottom-left

### Visual prompt
```
Bottom-left "Take a tour" button with green dot. Click opens role picker: Admin experience 
8 steps / Guest experience 7 steps. Select Admin — glass spotlight tour card highlights 
stage nav with "Step 1 of 8: Move around the event". SVG mask spotlight on UI element. 
Premium onboarding polish.
```

### Voiceover
> "New hosts get a guided tour — admin or guest — so nobody is lost on day one."

---

## SCENE 16 — End montage + platform tie-in
**Duration:** 2:38 – 2:50 (12 sec)  
**Shot:** Quick cuts montage

### Visual prompt
```
Fast montage (0.5s each): LIVE badge · poll bars · Q&A card · Go Live modal · 4K record · 
Rooms spatial · Analytics dashboard KPIs · Recordings Summary button. End on SpatialChat 
logo with tagline.
```

### Voiceover
> "Broadcast. Engage. Record. Analyze. SpatialChat — the stage is just the beginning."

### End card
- **spatial.chat**
- **Start your stage free →**

---

# 🎬 ATTENDEE POV CUT — 45 SECONDS (4 SCENES)

For a second video variant: "Join as an attendee."

| Scene | Duration | Focus | Voiceover |
|-------|----------|-------|-----------|
| A1 | 0:00–0:10 | Join event → captions on → speaker grid | "Join the live stage. Read along with captions." |
| A2 | 0:10–0:20 | Vote in poll (side panel) | "Vote on what matters to you." |
| A3 | 0:20–0:32 | Upvote Q&A + chat 🔥 reaction | "Ask questions. React in chat. Be part of the show." |
| A4 | 0:32–0:45 | Raise hand + 482 watching | "Raise your hand. You're one of 482 watching live." |

---

# 🎬 AI VIDEO GENERATOR — MASTER PROMPT (copy-paste)

Paste this as a single prompt into Runway, Pika, Sora, or similar for **B-roll style** cuts (not UI-accurate screen recordings):

```
Create a premium B2B SaaS product video for "SpatialChat Stage Room" — a live virtual 
event broadcast platform. Style: clean modern UI, purple gradient (#5B5BF5 to #7C3AED), 
white interface chrome, cinematic lighting, shallow depth of field on UI mockups.

Show these moments in sequence:
1. Wide shot of a broadcast stage with four speaker video tiles in 2x2 grid, LIVE red badge, 
   professional webinar layout, not Zoom gallery view.
2. Live caption subtitles at bottom of stage, multilingual globe icon.
3. Interactive poll appearing on main stage with animated percentage bars, audience voting.
4. Large Q&A question card on stage: "How do you measure ROI on virtual events?"
5. Streaming setup modal with YouTube and LinkedIn logos, RTMP broadcast.
6. Brand customization: stage background changing from purple to corporate blue, logo upload.
7. 4K recording indicator red dot, AI summary document with bullet points.
8. Event rooms map: main stage, spatial breakout gardens, networking lounge.
9. End card: SpatialChat logo, tagline "Run events like a channel."

Mood: confident, innovative, enterprise-ready. Music: uplifting tech corporate. 
No cheesy stock photos of handshakes. UI-forward, product-led growth aesthetic like 
Goldcast or Livestorm marketing videos. 16:9, 90 seconds.
```

---

# 🎬 SCREEN RECORDING — OPERATOR CHECKLIST

Before recording all scenes:

- [ ] Clear `localStorage` or log in fresh for clean state
- [ ] Enter **Thinkies World Congress** (stage space)
- [ ] Theme: **Light mode** for landing page (or record both light + dark)
- [ ] Side panel: start on **Chat**, then script tab switches
- [ ] Timer will be ~43:09 — note start time per take for continuity
- [ ] Mic ON, Cam ON at start (toggle off once for demo if needed)
- [ ] Captions ON throughout unless scene specifies language change
- [ ] **HD badge only on Drew Brucker (host tile)** — verify before export
- [ ] Do not add Poll to bottom bar in post-production
- [ ] Export 1080p 60fps · H.264 · add subtle zoom keyframes in post if needed

### Click script (single continuous take option)

```
Hold wide (8s) → globe → Español (5s) → Polls → vote → Show on stage (14s) → 
Stage tab → Q&A → upvote → Present (12s) → Go Live → YouTube → Create (10s) → 
Customize → HP → Save (10s) → Record → 4K → Start → Summary (12s) → 
Rooms → Agenda → Sponsors → end card (14s)
Total: ~95 seconds + transitions
```

---

# 🎬 ON-SCREEN TEXT PACK (for motion designer)

| Timestamp | Headline | Subhead |
|-----------|----------|---------|
| 0:02 | SpatialChat Stage Room | Run events like a channel |
| 0:10 | 482 live · 7 languages | Inclusive by default |
| 0:26 | Polls on stage | Engagement that fills the screen |
| 0:38 | Q&A on stage | Curated by your audience |
| 0:48 | Go Live anywhere | YouTube · LinkedIn · RTMP |
| 0:58 | Your brand. Your stage. | White-label in seconds |
| 1:08 | 4K + AI summary | Record. Transcribe. Recap. |
| 1:22 | One event. Many rooms. | Stage · Spatial · Breakouts |
| 1:28 | Start your stage → | spatial.chat |

---

# 🎬 VOICEOVER — FULL SCRIPT (read straight through, ~90 sec)

```
This isn't a video call. It's a broadcast.

Hundreds watching live. Captions in seven languages — so nobody is left behind.

Launch a poll in the sidebar — then push it to the main stage. Engagement that fills 
the screen, not a hidden widget.

Attendees upvote the questions that matter. You present the best ones — live on stage.

One stage. Stream to YouTube, LinkedIn, Facebook, or any RTMP endpoint.

Match your brand — or your sponsor's. Backgrounds, logos, fonts — in one click.

Record in 4K. Transcribe live. Leave with an AI summary — ready for your team and 
your attendees.

Keynote on stage. Breakouts in spatial rooms. Sponsors in the lounge.

SpatialChat Stage Room. Run events like a channel.

[Pause — end card]

Start your stage today at spatial.chat.
```

---

*Document version: 1.0 · Matches Stage Room mock in `public/stage-room.jsx` + `stage-tour.jsx`*
