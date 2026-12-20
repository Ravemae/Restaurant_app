---
name: planning-and-handoff
description: Scope work, break a phase into tasks, update the plan, and write handoff notes. Use at the start of any new task, when a request is vague or large, when the user says "plan", "next", "what's left", or "where were we", and at the end of every working session, even if the user doesn't mention planning.
---

# Planning and Handoff

## Start of a task
1. Read `docs/00-PROJECT-BRIEF.md` and the status table in `docs/01-PLAN.md`. Name the current phase.
2. Restate the task in one sentence. If it belongs to a later phase, say so and ask whether to jump ahead.
3. Fill the task template from `docs/01-PLAN.md`: goal, skills to load, files expected, plan, verification.
4. Split anything larger than about half a day into vertical slices (DB, API, UI, test) that each ship something visible.
5. Surface unknowns early as a short list with a recommended default for each. Never block on a minor choice.

## During
- Keep a running checklist in the reply. Tick items as they are verified, not as they are written.
- If scope grows, stop and write "Scope change: X. Cost: Y. Recommend: Z." Do not absorb it silently.
- Out-of-scope ideas go to the Backlog section of the plan, not into the code.

## End of a session (handoff note)
Append to `docs/HANDOFF.md`:
```
## <date> — <task>
Done: …
Verified by: <commands / manual checks>
Not done / known issues: …
Next step: <the single most useful next action>
Decisions made: …
```
Update the phase status in `docs/01-PLAN.md` only when its exit check actually passed.
