# AI notes

## Tools

- **Claude (chat)** helped me plan, write the spec and prompts, draw logo options and fix setup problems.
- **Claude Code** wrote the code, tests and first drafts of the documents from those prompts.
- **Google Gemini** answers messages in the Coach tab. Its rules are in `src/lib/gemini.ts`.
- **Demo video:** animated with Claude using real app screens. The voiceover is AI-generated (Kokoro).

## Key prompts

The prompts were longer. These are the main points of each one, shortened.

1. **Foundation:** "Read SPEC.md fully. Update it, then build only the foundation": app shell, both themes, splash, database tables, guest profile without a login, health check.
2. **Plan and Today:** build onboarding, the plan engine and Today. Keep the plan engine a pure function with tests, with go-easy safety as the most important part. Body details never go to the server.
3. **Session player and camera:** a tap counter first, saving that never counts twice, "Delete everything", then a camera counter that runs only in the browser. "If a move isn't reliable, remove the camera option for that move and tell me honestly."
4. **Crew, Coach and clean-up:** invite links, a shared road, cheers, a labelled Demo crew and a test that non-members are kept out. Then a coach with the safety rules in the spec and a built-in reply when Gemini fails.

What was generated and what broke in each phase is in [AI_LOG.md](AI_LOG.md).

## What I fixed or decided myself

- **Features:** I started with my own list: a lighter start for beginners and people with health issues, period tracking, mood check-ins, water tracking, private groups for friends and an AI coach.
- **Name and logo:** I chose RepRoad, rejected the first green logos and combined two options into the final one.
- **Design:** I asked for light and dark modes. After seeing the finished app, I replaced the green look with a simpler, flat coral design.
- **Setup:** I set up GitHub, Vercel, the Neon database and the Gemini key, and ran the database commands myself.
- **Database problem:** The live app could not save crews. My local file had a placeholder instead of the real database address. Claude helped me find the cause, and I replaced it and created the tables.
- **Video:** I decided on the phone frame, the real-life scenes and the "Next up" ending.
