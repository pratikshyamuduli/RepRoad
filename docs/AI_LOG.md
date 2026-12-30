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

