# RepRoad

**Every rep moves you forward.**

You and your friends share one road. Every rep anyone does moves the whole crew along it, so nobody can fall behind. RepRoad is a fitness app for people who have started and quit before. It runs in any mobile browser, with no login and nothing to install.

- **Live app:** https://rep-road-five.vercel.app
- **One-page note:** [docs/ONE_PAGE_NOTE.md](docs/ONE_PAGE_NOTE.md)
- **How AI was used:** [docs/AI_NOTES.md](docs/AI_NOTES.md), with a log per phase in [docs/AI_LOG.md](docs/AI_LOG.md)

## What it does

- **Today:** a short session that fits your level, time, equipment and the areas you want to go easy on. A check-in can change it, and "Not today" offers 2 minutes or a rest day.
- **Session player:** one move per screen, with taps or the front camera counting reps. The camera works for squat, sit to stand, arm raise and march.
- **Crew:** make a crew, invite friends with a link, and move along the road from Bhubaneswar to Puri together. They join with just a name. Finished sessions appear in the feed, where the crew can cheer. The Demo crew has invented people, labelled Demo.
- **Coach:** a text chat with Google Gemini. Messages about emergencies, a crisis or medicines get a fixed, safe answer and are not sent to the AI. Without a key, or if Gemini fails, it gives a built-in tip.
- **You:** how often you have shown up, dark and light theme, what we store, and "Delete everything".

[SPEC.md](SPEC.md) is the full plan and includes ideas that are not built yet.

## Run it on your computer (Windows PowerShell)

You need Node.js 22.18 or newer.

```powershell
npm install
npx vercel link
npx vercel env pull .env.local
npm run db:push
npm run db:seed
npm run dev
```

Then open http://localhost:3000. Without a database, Today, the session player and the coach's built-in tips still work. Crews and saving need one.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm run lint` | Checks code style and common mistakes |
| `npm test` | Runs all tests |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Makes the production build |
| `npm run db:push` | Copies the tables in `src/db/schema.ts` to the database |
| `npm run db:seed` | Adds the Demo crew. Safe to run twice |
| `npm run icons` | Rebuilds the icon code and app icons from the brand SVG files |

## Environment variables

Names are in [.env.example](.env.example). Real values live only in Vercel and in `.env.local`, which git ignores.

| Name | Needed for |
|---|---|
| `DATABASE_URL` | Guests, saved sessions and crews |
| `GEMINI_API_KEY` | AI answers in Coach. Used on the server only |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | Optional. Other Gemini models |

## Where things are

| Folder | What is in it |
|---|---|
| `src/app` | Pages and API routes |
| `src/components` | Reusable parts, and the Today, player and crew screens |
| `src/db` | Database tables and connection |
| `src/lib` | Plan engine, rep counter, coach rules, crew access, on-device storage and tunable numbers |
| `src/data` | Move library, the road, and icon shapes generated from `icons/` |
| `scripts` | Demo crew, icons and test start |

## Privacy

- A guest profile is created without an email. The browser holds a random token in an httpOnly cookie, and the database stores only its hash.
- Age, height, weight, go-easy areas, cycle details, check-ins and water stay in the browser's own storage. The server accepts only nickname, colour and level, and refuses anything else.
- A crew can be read and changed only by its members. Anyone can look at the Demo crew.
- Coach messages go to Google Gemini. The chat is kept on the phone, not in our database.
- The camera rep counter runs in the browser. Video is never recorded or sent anywhere. A header lets the pages connect only to our own server.
- No API keys are in this repository or in the code sent to the browser.

RepRoad is not a medical product.

## Credits

- [Next.js](https://nextjs.org) and [React](https://react.dev) (MIT), started from the `create-next-app` template
- [Tailwind CSS](https://tailwindcss.com) (MIT)
- [Drizzle ORM](https://orm.drizzle.team) (Apache 2.0) and the [Neon serverless driver](https://github.com/neondatabase/serverless) (MIT)
- [Motion](https://motion.dev) (MIT), [SWR](https://swr.vercel.app) (MIT), [Zod](https://zod.dev) (MIT)
- [Lucide](https://lucide.dev) icons (ISC) for small controls
- [Manrope](https://fonts.google.com/specimen/Manrope) font (SIL Open Font License 1.1)
- [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) 1.5.0 and its lite pose model by Google (Apache 2.0), served from `public/mediapipe`
- [Gemini API](https://ai.google.dev/gemini-api/docs) by Google, for the coach's answers
- [Vitest](https://vitest.dev) (MIT) and [PGlite](https://pglite.dev) (Apache 2.0) for tests
- [sharp](https://sharp.pixelplumbing.com) (Apache 2.0), used to export the app icons
