# AI notes

## Tools

- **Claude Code** wrote the code, tests and documents from the prompts below.
- **Google Gemini** answers messages in the Coach tab of the finished app. The rules it gets are in `src/lib/gemini.ts`.

## Key prompts

The prompts were longer. These are the main points of each one, shortened.

1. **Foundation:** "Read SPEC.md fully. Update it, then build only the foundation": app shell, both themes, splash, database tables, guest profile without a login, health check.
2. **Plan and Today:** build onboarding, the plan engine and Today. Keep the plan engine a pure function with tests, with go-easy safety as the most important part. Body details never go to the server.
3. **Session player and camera:** a tap counter first, saving that never counts twice, "Delete everything", then a camera counter that runs only in the browser. "If a move isn't reliable, remove the camera option for that move and tell me honestly."
4. **Crew, Coach and clean-up:** invite links, a shared road, cheers, a labelled Demo crew and a test that non-members are kept out. Then a coach with the safety rules in the spec and a built-in reply when Gemini fails.

What was generated and what broke in each phase is in [AI_LOG.md](AI_LOG.md).

## What I fixed or decided myself


