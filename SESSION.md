# Session — 2026-11-28

## Working on
Frontend redesign is done (retro-futuristic theatre look + the user's own logo). Waiting for the user to check Onboarding and Profile while signed in, then start Part 2.

## Done this session
- Full redesign of Login, Onboarding, Profile + new Nav bar, loader, shared components (`Logo`, `Avatar`, `Nav`).
- Theme went through: Cinema night → retro-futuristic theatre → final version below (details in PROJECT_STATE.md → Design).
- Final look: indigo night sky, stars, faint CRT scanlines, neon teal, a flowing RGB light bar (`.rgb-line`) on panels/profile header, RGB-outline main button, RGB "TOGETHER." headline, neon grid floor on login/onboarding.
- All UI text uppercase; user-typed text (inputs, usernames, emails, bios) keeps its case via `.keep-case`.
- Headings use Bungee (bold marquee font); body Space Grotesk; labels Space Mono.
- The user's logo image (pod + 3 silhouettes + CINEPOD wordmark) added: background removed, cropped, resized; favicon + apple-touch icon made from the pod icon on a dark disc.
- New public server endpoint `GET /titles/popular` (popular US Netflix movies, cached 6h) for the login poster wall.

## Decisions + why
- Fonts are self-hosted with Fontsource (no Google Fonts calls, for privacy and offline dev).
- Usernames are not shown in all caps, because "Ali" and "ali" could otherwise look the same.
- The user rejected: Righteous (rounded) and Michroma (thin futuristic) fonts; marquee dot bulbs. Don't bring them back.

## Open questions / blockers
- The user hasn't confirmed how Onboarding + Profile look (screenshot tool can't sign in).
- Still unconfirmed: did the user run `supabase/migrations/002_hardening.sql` in the Supabase SQL editor?
- The final app name is still a placeholder ("CinePod").

## Files touched
- `web/src/index.css`: design tokens (colors, `--rgb`, fonts), stars, scanlines, uppercase rules.
- `web/src/App.css`: all component styles (buttons, fields, rgb-line, nav, auth, profile, posters).
- `web/src/components/Logo.jsx`, `Avatar.jsx`, `Nav.jsx`: new shared components.
- `web/src/pages/Login.jsx`, `Onboarding.jsx`, `Profile.jsx`: redesigned.
- `web/src/App.jsx`: nav shell + branded loader.
- `web/src/assets/logo-full.png`, `web/public/favicon.png`, `apple-touch-icon.png`, `web/index.html`: logo + icons + page title.
- `design/CinepodLogo.jpeg` (source art) + `design/make-logo-assets.py` (rebuilds the logo files).
- `server/src/index.js`, `server/src/tmdb.js`: `/titles/popular`.
- `PROJECT_STATE.md`: Design section + status updated.

## Next step
1. Ask the user for feedback on Onboarding + Profile and fix anything they want.
2. Confirm 002_hardening.sql was run.
3. Start Part 2 (Netflix sync): Chrome extension (Manifest V3) in `extension/`; 2 people join by room code and stay in sync through the server; ad pause; buffer catch-up. Reuse the design tokens for any extension UI.

To run: `cd server && npm run dev` and `cd web && npm run dev` → http://localhost:5173.

## Resume
"Read SESSION.md (and PROJECT_STATE.md) and continue from Next step."
