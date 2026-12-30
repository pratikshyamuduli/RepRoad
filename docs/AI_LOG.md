# AI log

One entry per phase: what was asked, what was generated and what broke.
"What I fixed or decided myself" is written by Pratikshya only.

## Phase 1: Foundation (30 Dec 2026)

**Tool:** Claude Code

**Asked for**
- Update SPEC.md with a smaller scope and the new branding, then build only the foundation: app shell, both themes, reusable components, splash, database schema, guest identity and a health check.

**Generated**
- SPEC.md edits: new logo, light theme, soft feature colours, and Sky Hop, video clips and stretch items moved to "left out".
- Next.js app with a phone frame on desktop, five tabs, and the Button, Pill, Card, Screen, Sheet, Toast, Logo and AppIcon components.
- A script that turns the brand SVG files into icon code and app icons without changing the shapes.
- Splash animation in plain CSS.
- 16 database tables, a guest cookie stored as a hash, `/api/me` and `/api/health`.

**Broke, and how it was solved**
- The database tool ignored the automatic `snake_case` column names, so the tables and the app would not have matched. A test against a temporary in-memory Postgres showed it. Column names are now written out in `src/db/schema.ts`.

**What I fixed or decided myself**


## Phase 2: Onboarding, plan engine and Today (30 Dec 2026)

**Tool:** Claude Code

**Asked for**
- SPEC.md sections 6.1, 6.2 and 6.3 without Meals. Personal answers stay on the phone, the screens work without a database, and Start opens a preview of today's moves until the session player exists.

**Generated**
- Six onboarding questions with "Skip, just start me off". Skipping keeps any answers already given.
- A library of 28 moves and `src/lib/plan.ts`, a pure function that builds the session and explains it in one line.
- Today: session card, "Not today" (2 minutes or a rest day), check-in, breathing minute, cycle card, water with a reminder, road preview and the support screen.
- On-device storage in `src/lib/device.ts`. The server accepts only nickname, colour and level.
- 19 unit tests. The safety tests try every mix of go-easy answers. Both main safety rules were removed on purpose in a copy to check that the tests fail without them.

**Broke, and how it was solved**
- Vitest would not install with the older Node type definitions. They were updated to match Node 24.
- Tests were not found when the folder was opened as `e:\` instead of `E:\`. `scripts/test.mjs` now starts them from the capital letter path.
- In browser checks, the message about a new session length covered the check-in and also followed people to the support screen. It moved to the top and stays quiet there.

**What I fixed or decided myself**


## Phase 3A: Session player, saving and "Delete everything" (30 Dec 2026)

**Tool:** Claude Code

**Asked for**
- SPEC.md section 6.4, part A: a session player with a tap counter that replaces the preview, saving that never counts a session twice, and "Delete everything" in You.

**Generated**
- `src/lib/player.ts`, the player rules without any screen code, and the move, rest and end screens.
- An animated stick figure for every move, drawn from two poses in `src/data/poses.ts`.
- Easier and harder swaps that pass the same go-easy rules as the plan. A "Small squat" was added so a squat has an easier version without a chair.
- `/api/sessions`. The server works out the moves again, with a limit per minute. Sessions are kept on the phone until the server confirms them.
- "Delete everything", which deletes the server rows first and then clears the phone.

**Broke, and how it was solved**
- One type error in the code that keeps the screen on.
- Saving, retrying, offline use and deleting were checked against a temporary in-memory Postgres, not the real database.

**What I fixed or decided myself**


## Phase 3B: Camera rep counter (30 Dec 2026)

**Tool:** Claude Code

**Asked for**
- SPEC.md section 6.4, part B: count squats, arm raises and marching with the camera, in the browser only, with taps always available.

**Generated**
- `src/lib/rep-counter.ts`, the counting logic without any camera code, tested with made-up landmarks: near and far, slow and fast, shaky points, a slow phone and leaving the picture.
- `src/lib/pose-camera.ts` and `src/components/player/camera-counter.tsx`, which open the camera, load the self-hosted MediaPipe model and draw the skeleton.
- Clear messages for a blocked, missing or busy camera, slow loading and a model that fails to load.

**Broke, and how it was solved**
- Marching counted 18 of 20 steps when the test computer was overloaded. The marching limits and smoothing were changed, and a slow-phone test was added. The same overloaded test then counted 20 of 20.

**Not tested**
- The real model was tested with one photo of a person and with an animated figure doing a known number of reps. It has not been tested on a moving person, on a real phone, or for sit-to-stand with a chair.

**What I fixed or decided myself**



## Phase 4: Crew, Coach and clean-up (30 Dec 2026)

**Tool:** Claude Code

**Asked for**
- The core of SPEC.md section 6.5: crews, invite links, the shared road, a feed with cheers and a labelled Demo crew. World, posts, photos, comments and nudges were left out.
- Section 6.7 as a text chat only, with built-in replies when Gemini is not available.
- Remove the Play tab, and write the README and notes.

**Generated**
- Crew routes and screens, `scripts/seed-demo.mjs`, and a test that runs the real routes on an in-memory Postgres to check that non-members can't read or write a crew.
- `src/lib/coach.ts` with the safety check and tips, `src/lib/gemini.ts` for the AI, and daily limits.

**Broke, and how it was solved**
- The plan safety tests ran out of time when several checks ran at once. They now have a longer time limit.
- A search for secrets in the browser code showed that the MediaPipe library can send usage figures to Google. A header now lets the pages connect only to our own server.

**Not tested**
- Gemini was tested with stand-in answers, not with a real key. Crews were tested on a temporary in-memory Postgres, not the real database.

**What I fixed or decided myself**

