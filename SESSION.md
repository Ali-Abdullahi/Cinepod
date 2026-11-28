# Session — 2026-11-28

## Working on
Part 1 (Foundation) is finished and tester-verified. Next up: Part 2 (Netflix sync extension).

## Done this session
- Google sign-in set up and tested by the user (Google Cloud app "CinePod" in Testing mode, the user's Gmail is a test user).
- Tester agent: PASS. Fixed after the test: 18+ enforced in the DB, trigger search_path locked, profile search out-of-order bug, error messages on load/remove.
- PROJECT_STATE.md: Part 1 marked done; new DB/key decisions added.
- tokenreturn skill now ends with a bold "Now type /clear" reminder.

## Decisions + why
- Use personal Gmail as the Google support email for now; switch to a custom-domain email once the app name is final (before "Publish app").
- Friends who test must be added as Google test users (max 100) while the app is in Testing mode.

## Open questions / blockers
- **The user must run `supabase/migrations/002_hardening.sql`** in the Supabase SQL editor (not done yet).
- The final app name is undecided ("CinePod" is a placeholder).

## Files touched
- `supabase/schema.sql`: is_adult check + search_path on the trigger.
- `supabase/migrations/002_hardening.sql`: new; the same changes for the live DB.
- `web/src/pages/Profile.jsx`: stale-search guard, error handling, useCallback.
- `PROJECT_STATE.md`: Part 1 done, status, next steps.

## Next step
1. Confirm the user ran 002_hardening.sql.
2. Start Part 2: build the Chrome extension (Manifest V3) in `extension/` that controls the Netflix player; 2 people join by room code and stay in sync via the server; ad pause; buffer catch-up. Ask any design questions as you go.

To run the app: `cd server && npm run dev` and `cd web && npm run dev` in two terminals → http://localhost:5173.

## Resume
"Read SESSION.md (and PROJECT_STATE.md) and continue from Next step."
