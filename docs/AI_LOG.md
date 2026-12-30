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

