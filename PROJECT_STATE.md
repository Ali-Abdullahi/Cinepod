# CinePod — Project State

## Goal
A social movie app that matches strangers who love the same film, while they're online right now, into small live pods (2–5 people) that watch it together on Netflix in sync, with voice/video/text chat. Fills the gap between watch-party tools (Teleparty), movie pickers (Taste) and film communities (Letterboxd).

MVP "done" = strangers in the US can queue for a lineup film or a shared favorite, get matched into a pod, watch in sync with voice/video, and the admin can moderate with AI-sorted reports.

## Tech Stack
- **Language:** JavaScript (no TypeScript)
- **Website:** React + Vite (static build, so it can move to AWS/Azure easily)
- **Chrome extension:** Manifest V3, JavaScript. Controls the Netflix player and shows the pod sidebar
- **Server ("the brain"):** Node.js + Express. Holds all trusted logic
- **Database + login:** Supabase (Postgres, Google sign-in + email, realtime)
- **Voice/video:** LiveKit (Cloud free tier)
- **Movie data:** TMDB API (titles, search, Netflix US availability)
- **AI:** Claude API (admin report helper only)
- **Hosting:** none yet. Runs locally until the MVP, then AWS or Azure (not Vercel)
- **Budget:** $0 until the MVP (free tiers only)

## Parts
1. ✅ **Foundation (done):** `web/`, `server/`, `extension/` folders; Supabase tables; Google login; profiles + favorites
2. **Netflix sync:** the extension controls Netflix; 2 people join by room code and stay in sync; ad pause; buffer catch-up
3. **Pods:** sidebar with LiveKit voice/video + text chat; ready check; pause vote; vote-kick
4. **Lobby + matching:** lineup queues, countdown, multi-queue, late join, leaving rules
5. **Favorites match:** overlap detection, 60s popups, browser notifications
6. **Lineup voting:** nominate, vote, lock on Fri, TMDB auto-fill, admin override
7. **Safety + admin:** report, block, AI report helper, `/admin` pages, stats

## Architecture Decisions
**Platform**
- Netflix only, US only, desktop Chrome only at launch. Users play with their own Netflix accounts.
- The data model uses a generic "title" (a movie now; TV episodes later).
- The server is the authority: browsers send requests, and the server decides (vote counts, official movie time, matching). This prevents cheating.

**Matching**
- Weekly lineup of 10 films. Voting is open Mon–Thu, the lineup locks Fri and runs Fri→Thu. 5 votes per user, and a film needs 3 or more votes to qualify. Empty slots auto-fill from TMDB's popular US Netflix titles. The admin can override any slot.
- Favorites matching: if 2+ "Available" users share a favorite on US Netflix, each gets a popup and 60s to accept. Works for films outside the lineup too.
- "Online" = site or extension open AND the "Available to watch" toggle is on.
- A user can wait in up to 3 queues; the first pod to form wins, and they leave the other queues.

**Pods**
- 2–5 people. When 2 match, a 3-min countdown starts; the pod starts at 5 people or when the countdown ends.
- Ready check: the extension confirms Netflix is open on the exact title. Users not ready at the start can join late.
- Late join is allowed in the first 15 min if a seat is free. No joins after that.
- Pause/resume/vote-kick: majority of the people currently in the pod (5→3, 4→3, 3→2, 2→1). Votes expire after 20s.
- Ads: if anyone hits a Netflix ad, the whole pod pauses until it ends.
- Buffering: never pauses the pod. Drift under 2s is corrected quietly; after buffering, the video auto-jumps to the pod's current time.
- Leaving: the pod continues with 2 or more people. When 1 is left, they can watch solo or end the pod. Early-leave rate is tracked privately; frequent leavers get matched together.
- Camera off by default; small 360p tiles; video pauses when the sidebar is hidden. Pods have text chat.

**Accounts + safety**
- Google sign-in + email backup. 18+ checkbox. Usernames only.
- Profile: username, avatar, bio, favorites, pods watched, member since. Leave rate is private.
- Mute/hide (just for you), report, block (never matched again), vote-kick.
- No audio/video recording.
- AI report helper reads the report note, the pod's text chat and the user's history. It gives a severity (low/med/high/critical), a summary and a suggested action. The admin decides. Auto-suspend only if 3+ critical reports from different users arrive within 24h.
- `/admin` (admin role only): Reports, Users, Lineup, Stats. No live pod spying.

**Database + keys**
- Supabase Data API on, auto-grant off, auto-RLS on, so every new table needs explicit GRANTs + RLS policies.
- 18+ is enforced in the database (`check (is_adult)`), not just in the browser.
- Only the server writes `titles` (after TMDB verifies US Netflix). Browsers read titles and manage their own favorites.
- Schema changes go in `supabase/migrations/NNN_name.sql` and are run by hand in the SQL editor; `schema.sql` stays the full fresh-install version.
- Keys: publishable key → `web/.env`; secret key + TMDB token → `server/.env` only. Both are gitignored.

**Design ("Retro-futuristic theatre")**
- Deep indigo night-sky background with faint stars and CRT scanlines; neon teal (`#3fe0d0`) accent; a slow-flowing RGB spectrum (`--rgb`) used for the light bar on panels/profile header (`.rgb-line`), the main button's outline and the hero headline; a neon perspective grid "floor" on the login/onboarding pages.
- All UI text is uppercase. Text the user typed (inputs, usernames, emails, bios) keeps its real case via `.keep-case`.
- Fonts (self-hosted via Fontsource, no Google Fonts calls): Bungee (bold, blocky theatre-marquee style) for headings, Space Grotesk for body, Space Mono for small uppercase labels.
- Logo: neon bubble pod with three silhouettes watching a glowing screen, plus a neon "CINEPOD" wordmark. Source art is `design/CinepodLogo.jpeg`; `design/make-logo-assets.py` makes the transparent `web/src/assets/logo-full.png` and the favicons (`web/public/favicon.png`, `apple-touch-icon.png`). Rerun it if the logo changes.
- All colors/fonts/radii are CSS variables in `web/src/index.css`; shared component classes live in `web/src/App.css` (`.btn`, `.input`, `.panel`, `.rgb-line`, `.poster`, …). New pages (and the extension sidebar later) reuse these instead of adding one-off styles.
- Shared components: `Logo`, `Avatar`, `Nav` in `web/src/components/`. The nav shows Lineup/Pods as "soon" until those parts exist.
- The login poster wall uses the public `GET /titles/popular` endpoint (popular US Netflix movies, cached 6h on the server). Part 6 can reuse it for lineup auto-fill.

**Ops**
- Log basic metrics from day one: queue wait times, pods formed, drop-offs.

## Status
- Planning done (grill-aaa, 23 questions).
- ✅ Part 1 (Foundation) done and tester-verified (2026-11-28). Email + Google login, onboarding, favorites search/add/remove all work.
- ✅ Frontend redesign (retro-futuristic theatre) done for Login, Onboarding, Profile + nav bar (2026-11-28).
- Known gaps to revisit later: no automated tests; server hardening (env checks at startup, TMDB fetch timeout, rate limiting, helmet); auth profile-load errors aren't shown to the user.

## Next Steps
- User: run `supabase/migrations/002_hardening.sql` in the Supabase SQL editor.
- Start Part 2 (Netflix sync): Chrome extension (Manifest V3) in `extension/` that controls the Netflix player; 2 people join by room code and stay in sync through the server; ad pause; buffer catch-up.
