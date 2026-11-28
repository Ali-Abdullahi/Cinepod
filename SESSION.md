# Session — 2026-11-28

## Working on
Part 1 (Foundation), last step: the user is setting up **Google sign-in** (Google Cloud OAuth client → Supabase Google provider). Everything else in Part 1 works.

## Done this session
- Grill finished (23 Qs). All decisions are in PROJECT_STATE.md.
- grill-aaa skill now saves to SESSION.md after every answer.
- GitHub connected (Ali-Abdullahi/Cinepod, main). Commit + push after every change.
- Supabase project created; keys are in `server/.env` + `web/.env` (gitignored); schema run, tables verified with a real query.
- TMDB read token works (search + Netflix US check verified).
- **Tested end to end:** email sign-in → onboarding (profile "AAAwatches") → search + add favorites all work.

## Decisions + why
- Supabase Data API: on; auto-grant to new tables: **off** (Supabase's advice); auto-RLS: on. So schema.sql has explicit GRANTs per table.
- Supabase new key names: publishable (goes in web/.env) and secret (goes in server/.env as SUPABASE_SERVICE_ROLE_KEY).
- Supabase Auth URL config: Site URL = http://localhost:5173, redirect URL http://localhost:5173/**.
- Don't connect Supabase to GitHub for now (run SQL by hand).

## Open questions / blockers
- Google OAuth not done yet (user was given step-by-step instructions: Google Cloud project "CinePod" → Google Auth Platform, External, add self as test user → Web client, origin http://localhost:5173, redirect = Supabase Callback URL → paste Client ID/secret into Supabase Google provider).
- Lesson: check tables with a real `select`, not a `head` count; that version missed missing tables.

## Files touched
- `supabase/schema.sql`: tables, RLS, grants, admin-protect trigger, `notify pgrst` reload at the end.
- `server/src/{index,auth,tmdb}.js`: Express API (/health, /titles/search, POST /favorites).
- `web/src/`: App.jsx (routing gate), lib/supabase.js (client + api helper), lib/useAuth.jsx, pages/{Login,Onboarding,Profile}.jsx, CSS.
- `.gitignore`, `.env.example` files, PROJECT_STATE.md.

## Next step
1. Ask if Google sign-in is set up; test it (sign out → Continue with Google). Help debug if needed.
2. Then run the **finish-part** skill for Part 1.
3. Then start Part 2 (Netflix sync extension, in `extension/`).

To run the app: `cd server && npm run dev` and `cd web && npm run dev` in two terminals → http://localhost:5173.

## Resume
"Read SESSION.md (and PROJECT_STATE.md) and continue from Next step."
