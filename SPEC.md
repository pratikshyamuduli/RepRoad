# RepRoad: product and build spec

Name: **RepRoad**. Keep the name in ONE constant (`src/lib/brand.ts`) so it can be changed in one edit.

Internship Round 2 challenge. Theme: **"Every rep moves you forward."**
Hard deadline: 30 Dec 2026, 11:59 PM IST. Feature freeze: 10:20 PM IST.

## 1. The one idea

**You and your friends share one road. Every rep anyone does moves the whole crew along it.**

A crew of 2 to 8 friends travels a stylised route (first route: Bhubaneswar → Dhauli → Pipili → Sakhigopal → Puri). Squats, a 2-minute stretch, a race or a breathing session all add "moves" to the same road. Nobody can fall behind, because there is only one position and it only goes forward.

Every feature must do at least one of these jobs. If it does neither, do not build it.
1. Make today's session easier to start.
2. Move the crew forward.

**User:** a 20-year-old student who has started and quit fitness twice. Little time, no gym, no equipment, shy about being watched, more likely to show up if friends notice.

### Rules of the road
- 1 rep = 1 move. Timed holds and breathing: 1 move per 5 seconds.
- Finishing any session = **+20 show-up moves**, the same for everyone. Effort counts, not strength.
- **Welcome back bonus:** if the last session was 3 or more days ago, this session's moves count double. Coming back is celebrated, never punished.
- There is **no streak that can break**. Show "You've shown up 9 times", which only goes up, and a weekly rhythm the user picks (2, 3, 4 or 5 days).
- "Not today" is a real button. It offers a 2-minute version or a rest day with a kind message. Never guilt, never red, never "you lost".
- First road = 2,000 moves with 5 stops. Reaching a stop plays a celebration and unlocks a postcard the whole crew keeps.

## 2. Non-negotiables from the brief
- Opens in any browser with **no login and no installation**. A guest profile is created silently.
- **Mobile only.** On a laptop, render inside a centred phone frame (about 390 × 844) on a dark background.
- Exact design theme (section 3).
- No API keys or passwords in the repo or client bundle.
- No real people's personal data. All seeded people are invented and visibly labelled "Demo".
- No medical claims, no diagnosis, no extreme diets, no calorie targets, no weight-loss promises.
- Nothing half-built. If a feature is not finished, remove its entry point. No "coming soon", no dead buttons.
- Credit all templates, libraries, fonts and models in the README.

## 3. Design system
Minimal and clean: lots of space, few borders, one main action per screen. Every colour is a CSS variable in `src/app/globals.css`; components never use a raw hex value.

**Dark is the default on first open.** Light is a choice, made in You or with the small icon on Today. The choice is remembered, and the page never flashes the wrong theme.

### Dark theme
| Token | Value |
|---|---|
| App background | `#050706` |
| Glow from the top | `#101A10` (soft radial gradient at top of screen) |
| Cards | gradient `#0E1410` → `#151F16` |
| Accent | `#B7FF00` |
| Main text | `#F4F7F2` |
| Secondary text | `#A4AEA5` |
| Text on lime | `#101800` |
| Card border | 1px white at 9% opacity |
| Font | Manrope (`next/font`), 700/800 for headings and large numbers |

### Light theme
| Token | Value |
|---|---|
| App background | `#F3F4F6` |
| Cards | `#FFFFFF` |
| Main text | `#1D2026` |
| Secondary text | `#5B606B` |
| Borders | `rgba(20,24,32,0.10)` |
| Main button and selected tab | `#1F7A75`, with white button text |

No lime anywhere in light mode.

### Soft feature colours
Only for icons, small fills and charts. Never for buttons or body text.

| Feature | Dark | Light |
|---|---|---|
| Water | `#7FB2F5` | `#3F7FD6` |
| Meals | `#F2C36B` | `#B3770F` |
| Mood | `#B9A5F5` | `#7A5FD0` |
| Workout | `#F59A83` | `#DD6A4E` |
| Crew | `#74C7C2` | `#2A8F8A` |

### Components
- **One main action per screen.** Main button: solid accent colour (lime in dark, teal in light), full width, 14px corners.
- Small action: accent pill. Second button: nearly transparent, main text colour, thin border.
- Cards: 15 to 20px corners, generous spacing.
- Bottom bar: floating, rounded, glass-style, selected item in the accent colour. Tabs: **Today, Crew, Play, Coach, You**.
- Touch targets at least 44px. Visible focus states. Good contrast.
- The accent is only for the main action, the selected tab and progress. Do not spray it everywhere.
- Plain, warm copy in short sentences. No jargon, no exclamation-mark spam.

### Logo, icons and splash
- Logo: `logo-dark.svg` and `logo-light.svg`, a stopwatch whose ring is a comeback arrow, with a road inside. The file name says which theme it is for.
- Icons: `icons/icon-NAME-dark.svg` and `icons/icon-NAME-light.svg`. **Never redraw or change the shapes** of the logo or the icons.
- `Logo` component switches with the theme. `AppIcon` component is inline SVG: outline in the text colour, road in the feature's soft colour.
- Favicon and app icon: the dark logo on `#17191E`.
- Bottom bar icons at 24px with the road hidden: Today = consistency, Crew = crew, Play = challenge, Coach = coach, You = a simple person outline in the same style. `lucide-react` for small controls.
- Splash (max 1.8s, tap to skip, once per browser session): the ring draws itself and ends in the arrow → the button pops in → the road grows upward → the wordmark fades in → it moves into the first screen. With `prefers-reduced-motion`, show the finished logo briefly with no movement.

### Motion (use `motion`, formerly Framer Motion)
- Page transitions: 200 to 280ms fade plus small slide. Buttons: subtle press scale.
- Rep counted: number pops, small accent pulse. Moves earned: numbers fly from the session into the road.
- Road: dot glides along the SVG path with a spring. Stop reached: short confetti and postcard flip.
- Animate only transform and opacity. Respect `prefers-reduced-motion`.

## 4. Stack
- Next.js (App Router) + TypeScript + Tailwind, one repo, deployed on Vercel Hobby
- Postgres: Neon through the Vercel Marketplace, with Drizzle ORM
- Vercel Blob for post photos
- Zod validation on every API input and every AI output
- Gemini API (`@google/genai`), **server-side only**. `GEMINI_MODEL` default `gemini-3.5-flash-lite`, `GEMINI_FALLBACK_MODEL` default `gemini-3.1-flash-lite`
- MediaPipe Pose Landmarker (`@mediapipe/tasks-vision`), in the browser. Pin the version, self-host the wasm files and the lite model in `/public`
- SWR polling (no websockets): crew and feed every 5s, live race every 1s, only while the tab is visible

Env vars: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN` (if used), `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`. Commit `.env.example` with empty values. `.env*` is gitignored.

### Guest identity
First API call creates a guest row and sets a random token in an httpOnly, secure, SameSite=Lax cookie. Store only a hash of the token. Every write checks the cookie, and crew data is returned only to members of that crew.

## 5. Where data lives (important)
**On this phone only (localStorage), never sent to our server or to any AI:**
age, height, weight, cycle details, go-easy areas, mood check-ins, water, meal history.

**On the server:** nickname, avatar colour, level, sessions (exercise, count, moves, minutes), crews, posts, comments, cheers, races, AI usage counts.

**Sent to Gemini:** only what the user types or attaches in Coach or Meals, plus neutral settings (level, minutes, equipment, low-impact yes/no). Never the on-device list above.

Reason: the free Gemini tier can use submitted content to improve Google's products, and its terms say not to submit sensitive or personal information and not to use it for medical advice. Show a one-line notice at the Coach and Meal inputs: "Goes to Google's AI. Don't share medical documents or private details."

You tab has "What we store" in plain words and a **Delete everything** button that clears the device and deletes the guest's server rows and blobs.

## 6. Features

### 6.1 Onboarding (under 60 seconds, one question per screen, progress shown as a road)
1. Nickname and colour. Confirm 18 or older.
2. Where are you now? **New to this / Some experience / Coming back after a break / Train regularly**
3. Days a week and minutes per session (5, 10, 15, 20). Equipment: none, chair, dumbbells.
4. *Optional, skippable:* age, height, weight. Used only to choose gentler starting moves. Never show BMI or comment on the body.
5. *Optional, skippable:* "Anything to go easy on?" Chips: knees, back, shoulders, wrists, breathing, heart, pregnancy or recently gave birth, recovering from illness or surgery. Plus "Prefer not to say".
6. *Optional:* cycle-aware sessions on or off (offered to everyone, not assumed from gender).

Always visible: **"Skip, just start me off"**, which creates a beginner 10-minute no-equipment plan. A reviewer must reach the Today screen in 2 taps.

### 6.2 Plan engine (`src/lib/plan.ts`, pure function, no AI, unit-tested)
- Library of about 24 bodyweight moves in `src/data/exercises.ts`: id, name, one-line how-to, muscles, impact (low or high), equipment, areas it loads, easier swap, harder swap, reps or seconds per level, camera-countable flag.
- Input: level, minutes, equipment, go-easy areas, today's check-in, cycle setting. Output: warm-up, 3 to 5 moves, cool-down.
- "New" and "Coming back" start light. "Coming back" ramps up faster than "New" across sessions.
- Go-easy area → no move that loads it. Any go-easy area → low impact only.
- Heart, breathing, pregnancy or recovering → only breathing, gentle mobility and easy walking on the spot, plus: "Check with your doctor before you start. We'll keep things gentle."
- Always show one line explaining the choice: "No jumping today, because you asked us to go easy on your knees."
- In every session: "Stop if you feel pain, dizzy or short of breath."

### 6.3 Today screen
Greeting, one big card ("10 minutes is enough"), main button **Start**, second button **Not today**. Below: 10-second check-in, crew road preview, water, meals.

**Check-in:** mood, energy, sleep and stress, one tap each. It visibly changes today's session: low energy or high stress gives a shorter, gentler session and offers a breathing minute. This is a wellbeing check-in, not a test and not a score.
Low mood for 3 check-ins in a row, or the "I'm struggling" link → calm support screen: "You don't have to handle this alone", suggest talking to someone they trust, and Tele-MANAS (India, free, 24x7) **14416** or **1800-89-14416** as tap-to-call links. Local emergency number 112.

**Cycle-aware (optional, on device):** user logs a start date. During the days they mark as tough, offer a gentler session with an easy "I feel fine, normal session" override. No fertility, pregnancy or symptom predictions.

**Water:** tap to add a glass, animated fill, editable daily goal (default 8 glasses, described as a simple default, not medical advice). Reminder: gentle in-app nudge when open, plus browser notifications while the app is open if allowed. Say exactly that; do not promise background push.

**Meals:** text or photo → AI returns: what it sees, one good thing, one easy addition, using Indian home food examples. **No calories, no "bad food", no weight talk.** User can edit the result before saving. Photos are not stored.

### 6.4 Session player
- One move per screen: large number, simple animated SVG figure or clear illustration, how-to line, easier/harder swap, pause, skip without penalty.
- **Camera rep counter** for three moves: squat (also sit-to-stand on a chair), standing arm raise, march on the spot. Live skeleton overlay, count and one calm cue at a time ("Step back so I can see your feet", "A little lower if it feels good").
  - 2-second standing calibration, then normalise by torso length. State machine with hysteresis so one rep counts once. Smooth the landmarks.
  - Video never leaves the phone, and the screen says so.
  - Camera is optional. No camera or permission denied → big tap counter. Every session must be finishable without a camera.
- End: moves fly onto the crew road, show-up total goes up, and optional share to crew (off by default, one tap).

### 6.5 Crew (private spaces) and World (public)
- Create many crews. Join by link `/join/CODE` or 6-letter code, 2 to 8 members. Leave crew any time.
- **Crew screen:** animated road with stops, members' latest effort, "today: 3 of 5 moved the crew", postcards, invite pill, crew feed.
- Per person show contribution as "showed up", never a ranking by reps.
- **Nudges:** pick from kind prepared lines ("Two minutes with me?"). Max one per friend per day.
- **Posts:** caption or photo. Cheers and comments. Auto-made effort cards.
- **World feed:** same post types, public. Clear label on the composer: "Everyone can see this".
- Safety: strip photo metadata by re-encoding on the client, type and size checks on the server, rate limits, Report and Hide on every post, block a user, delete own posts, basic blocked-word check.
- **Demo crew:** if the user has no crew, offer "Ride along with the demo crew" with 3 invented members labelled Demo, so the app is never empty.

### 6.6 Play (games controlled by exercise)
All have a no-camera mode, last about a minute, and add moves to the road.
1. **Rep Race:** 30 seconds, most reps. Share a link to race a friend live, or race "someone in the world", which is a **recorded run** clearly labelled as recorded. If the friend never joins, offer a recorded run after 10 seconds.
2. **Breathe Together:** hold as the ring grows, release as it shrinks. Calm, no losing.

Copy after every game: both people moved forward. Say "first across" and "also across", never "loser".

### 6.7 Coach (AI chat)
- Chat with text and photo, streaming replies, suggested questions, saved on device, clear-chat button.
- Can change today's plan: "I have 5 minutes and people are sleeping downstairs" → model returns exercise ids from our library as JSON → validate with Zod and against the library **and the go-easy filter on the device** → preview → user accepts.
- System rules: friendly companion, short answers, beginner-safe, never diagnose, never interpret blood tests, prescriptions or symptoms, never discuss changing medicines, no calorie limits or crash diets. For those, say kindly that a doctor or pharmacist is the right person. For chest pain, fainting or severe breathlessness: stop exercising and call 112. For self-harm or crisis messages, a server-side check shows the fixed support screen instead of an AI reply.
- Per-guest daily limit and a global daily limit stored in the database. If Gemini fails or is over quota, try the fallback model, then show a useful built-in answer labelled "Offline tip". The app must work fully with no AI key.

### 6.8 You
Show-up total, weekly rhythm, last 4 weeks as a dot calendar with neutral rest days, personal firsts, postcards, settings, what we store, delete everything.

## 7. Data model (Drizzle)
`guests, crews, crew_members, roads, sessions, moves_ledger, postcards, posts, comments, cheers, nudges, races, race_entries, reports, blocks, ai_usage`

- Crew position = sum of `moves_ledger` for that crew. Never store an editable total.
- A session credits every crew the user belongs to, once. Use a client-generated session id with a unique constraint so retries never double-count.
- Server recalculates moves and caps them at a sensible maximum per minute. Never trust the client's total.

## 8. Deliberately left out (goes in the one-page note as "next")
- Prescription uploads and blood-test reports: medical data, no login, a free AI tier whose terms forbid it, and a brief that bans medical claims. Next version: accounts, encryption, consent and a clinician reviewing the rules.
- Calorie counting: the brief itself says logging fades quickly and feels tiring.
- Background push notifications and wearable sync.
- Sky Hop (an arm-raise game), video clips in posts, GPS walks and runs, an AI-written weekly crew challenge, and a weekly recap image. Cut for time. The app has no buttons for them and does not mention them.

## 9. Code quality
- She must be able to explain every file and change something live. Prefer simple code over clever code.
- Small files, clear names, a short comment at the top of each file in `src/lib` saying what it does and why.
- Tunable numbers (move values, bonus, road length, race seconds) live in `src/lib/rules.ts`.
- Vitest tests for `plan.ts`, `rules.ts` and the rep-counter state machine.
- Commit after each phase with a clear message.
- Keep `docs/AI_LOG.md`: after each phase, append what was asked, what was generated and what broke. Leave "What I fixed or decided myself" blank for her to write. Never invent entries.
