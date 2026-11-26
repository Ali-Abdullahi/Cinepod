# Session — 2026-11-25

## Working on
Grill-aaa interview for CinePod (new project, folder empty, no PROJECT_STATE.md yet).
Q1–Q23 answered. Grill finished; waiting on user to confirm the summary.

## Done this session
- Q1–Q23 answered (decisions below). No code written yet.

## Decisions + why
**Concept:** On-demand social app that matches strangers who love the same film into small live pods that watch it together in sync.

- **Q1 Pod activity:** Synced watching (like Teleparty). Anyone in a pod can vote to pause; the group can talk before, during or after.
- **Q2 Playback:** Each user uses their own streaming account. A Chrome extension syncs play, pause and seek, and shows the pod's video/voice/text in a sidebar. **Netflix only** at first. Desktop Chrome only.
- **Q3 Matching:** B + C.
  - B = users keep a favorites list; the app finds online users with overlapping favorites and suggests pods.
  - C = a curated lineup of films, which keeps all users in a few queues (liquidity).
  - Future: expand to TV shows. The data model uses a generic "title" that can be a movie or an episode.
- **Q4 Lineup:** Weekly, about 10 films (assumed, user didn't object). Community vote picks it; if votes are too few, it auto-fills from trending/top titles; the admin can override by hand.
- **Q5 Region:** One country at launch, assumed **US** (user didn't confirm the country). Use the TMDB watch-providers data for Netflix availability.
- **Q6 Pause/resume:** Majority of the people currently in the pod (5→3, 4→3, 3→2, 2→1). Votes expire after about 20s. Pods hold 2 to 5 people (max 5).
- **Q7 Pod start:** When 2 people match, a 3-min countdown starts. The pod starts at 5 people or when the countdown ends. Everyone must press "ready" with Netflix on the right title. Late join is allowed in the first 15 min if a seat is open.
- **Q8 Leaving:** The pod continues with 2 or more people. If only 1 is left, they can watch solo (sync off) or end the pod. No new joins after 15 min. Early-leave rate is tracked privately; frequent leavers get matched together.
- **Q9 Safety:** 18+ (checkbox). Camera off by default. Mute or hide others just for yourself. Report button. Vote-kick (same majority rule). Block means never matched again. Admin page for reports and bans. No AI video moderation.
- **Q10 AI report helper (admin only):** AI reads the report note, the pod's text chat log and the user's history (reports, kicks, blocks, leaves). It gives a severity (low/med/high/critical), a summary and a suggested action, and the admin queue is sorted worst-first. The AI only suggests; the admin decides. Exception: 3+ critical reports from different users within 24h means an automatic suspension until review. Pods have text chat. No audio/video recording.
- **Q11 Accounts:** Google sign-in plus email backup. Profile: username, avatar, bio, favorites list. Public stats: pods watched, member since. Leave rate is private. Usernames only, no real names. The extension and the site share one login.

- **Q12 Region + stack:** US confirmed. **JavaScript** (not TS). Website = **Vite + React** (static build, easy to move to AWS/Azure). Supabase (Postgres DB, Google auth, realtime), LiveKit (pod voice/video), TMDB (movie data + Netflix US availability), Claude API (AI report helper). **No hosting yet:** the prototype runs locally; pick AWS or Azure later (user dislikes Vercel, finds it slow).
- **Q13 Backend:** A **Node.js + Express server** is the trusted "brain". It handles matching, queues, countdowns, pause/kick vote counting, LiveKit tokens and AI calls. Browsers only send requests; the server decides (stops cheating). The user knows Express.
- **Q14 Ads:** If anyone in the pod hits a Netflix ad, the **whole pod pauses** until it ends. The sidebar shows "Waiting for X's ad (0:25)…". The server holds the official movie time; extensions check it every few seconds and correct small drift (<2s) quietly.
- **Q15 Buffering:** **Never auto-pauses** the pod. The buffering person can ask in chat/voice for a pause vote. When their buffering ends, their video auto-jumps to the pod's current time.
- **Q16 Favorites matching:** Can create pods **outside the weekly lineup** if 2+ online users share a favorite that's on US Netflix.
- **Q17 Online + match offers:** Online = site/extension open AND the "Available to watch" toggle is on. A match shows a popup with 60s to accept; 2+ accepts forms a pod (then the normal countdown and ready check). Optional browser notifications.
- **Q18 Multi-queue:** A user can wait in up to 3 queues at once. The first pod to form wins, and they're removed from the other queues. Favorite popups still appear while queued.
- **Q19 Lineup voting:** Voting is open Mon–Thu, the lineup locks Fri and runs Fri→next Thu. Anyone can nominate a US Netflix movie (TMDB search). 5 votes per user per week. The top 10 win, and each needs at least 3 votes. Empty slots auto-fill from TMDB's popular US Netflix titles. The admin can override any slot at any time.
- **Q20 Setup/readiness:** The site checks the extension is installed before the "Available" toggle can be switched on. The ready check confirms Netflix is open on the exact title (an "Open X on Netflix" button helps). Not ready at the countdown end → the pod starts without them, and they can join in the 15-min late window. Can't play the title (no subscription or not available) → removed from the pod with no penalty, back to the lobby.
- **Q21 Budget:** $0 until the MVP; free tiers only (LiveKit Cloud, Supabase, TMDB, Claude API costs pennies). Pod cameras are small 360p tiles, and video pauses when the sidebar is hidden. Log basic metrics from day one (queue wait times, pods formed, drop-offs) to decide later where spending helps. Note: free Supabase pauses after about 1 week idle.
- **Q22 Admin page:** Lives at /admin in the same React site, admin role only. Sections: Reports (AI-sorted queue, dismiss/warn/ban), Users (search, history, ban/unban), Lineup (votes, override), Stats (pods formed, wait times, drop-offs). No live pod spying.
- **Q23 Parts (in order):** 1 Foundation (web/server/extension folders, Supabase tables, Google login, profiles + favorites) → 2 Netflix sync (extension, room code, ad pause, buffer catch-up) → 3 Pods (LiveKit voice/video, text chat, ready check, pause vote, vote-kick) → 4 Lobby + matching (queues, countdown, multi-queue, late join, leaving) → 5 Favorites match (popups, notifications) → 6 Lineup voting (TMDB auto-fill) → 7 Safety + admin (report, block, AI helper, /admin, stats).

## Open questions / blockers
- None blocking. Need a GitHub repo from the user before coding (for commits/pushes).

## Files touched
- SESSION.md: created and updated through Q23.

## Next step
Summary + diagram shown to user. Once they confirm, create PROJECT_STATE.md (Goal, Tech Stack, Parts, Architecture Decisions, Status, Next Steps), then start Part 1.

## Resume
"Read SESSION.md (and PROJECT_STATE.md) and continue from Next step."
