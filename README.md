# RepRoad

**Every rep moves you forward.**

You and your friends share one road. Every rep anyone does moves the whole crew along it. RepRoad runs in any mobile browser, with no login and nothing to install.

Status: the foundation is in place. The features are being built phase by phase. [SPEC.md](SPEC.md) is the source of truth.

- **Live app:** (added after the first deploy)
- **How AI was used:** [docs/AI_LOG.md](docs/AI_LOG.md)

## Run it on your computer (Windows PowerShell)

You need Node.js 22 or newer.

```powershell
npm install
npx vercel link
npx vercel env pull .env.local
npm run db:push
npm run dev
```

Then open http://localhost:3000. The app also opens without a database, but the guest profile and `/api/health` need one.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm run lint` | Checks code style and common mistakes |
| `npm test` | Runs the unit tests for the plan and the check-in rules |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Makes the production build |
| `npm run db:push` | Copies the tables in `src/db/schema.ts` to the database |
| `npm run icons` | Rebuilds the icon code and app icons from the brand SVG files |

## Environment variables

Names are in [.env.example](.env.example). Real values live only in Vercel and in `.env.local`, which git ignores.

## Where things are

| Folder | What is in it |
|---|---|
| `src/app` | Pages and API routes |
| `src/components` | Reusable parts such as Button, Card and Sheet |
| `src/db` | Database tables and connection |
| `src/lib` | Plan engine, tunable numbers, on-device storage, theme and guest identity |
| `src/data` | Move library, the first road, and icon shapes generated from `icons/` |

## Privacy

- A guest profile is created without a name or email. The browser holds a random token in an httpOnly cookie, and the database stores only its hash.
- Age, height, weight, go-easy areas, cycle details, check-ins and water stay in the browser's own storage. The server accepts only nickname, colour and level, and refuses anything else.
- The camera rep counter runs in the browser. Video is never recorded or sent anywhere.
- No API keys are in this repository or in the code sent to the browser.

## Credits

- [Next.js](https://nextjs.org) and [React](https://react.dev) (MIT), started from the `create-next-app` template
- [Tailwind CSS](https://tailwindcss.com) (MIT)
- [Drizzle ORM](https://orm.drizzle.team) (Apache 2.0) and the [Neon serverless driver](https://github.com/neondatabase/serverless) (MIT)
- [Motion](https://motion.dev) (MIT), [SWR](https://swr.vercel.app) (MIT), [Zod](https://zod.dev) (MIT)
- [Lucide](https://lucide.dev) icons (ISC) for small controls
- [Manrope](https://fonts.google.com/specimen/Manrope) font (SIL Open Font License 1.1)
- [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) 1.5.0 and its lite pose model by Google (Apache 2.0), served from `public/mediapipe`
- [Vitest](https://vitest.dev) (MIT) for tests
- [sharp](https://sharp.pixelplumbing.com) (Apache 2.0), used to export the app icons
