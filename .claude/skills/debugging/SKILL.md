---
name: debugging
description: Systematic debugging for this Next.js 16 / React 19 / Tailwind v4 / Drizzle / Flutterwave project. Use whenever something is broken, a test fails, the build or typecheck errors, there is a hydration mismatch, a layout looks wrong, an animation misfires, data is missing or stale, a payment or webhook doesn't confirm, or the user says "bug", "error", "not working", "weird", or pastes a stack trace.
---

# Debugging

Find the cause before changing code. Guessing and stacking fixes makes bugs harder.

## Loop
1. **Reproduce.** Get an exact, repeatable trigger (URL, click path, input, viewport, user role). If you cannot reproduce it, say so and collect more info instead of editing.
2. **Read the evidence.** Full error text, stack trace, terminal output, browser console and network tab, server logs. Quote the key line in your reply.
3. **Isolate.** Bisect: which commit, which file, which input, server vs client. Shrink to the smallest failing case.
4. **Hypothesize.** Write 2-3 candidate causes ranked by likelihood. State what observation would confirm each.
5. **Test one hypothesis at a time.** Add a targeted log, assertion or failing test. Change one thing, re-run.
6. **Fix the root cause**, not the symptom. No `try/catch` swallowing, `@ts-ignore`, `!` assertions, `setTimeout` hacks, or lint disables.
7. **Lock it in.** Add a regression test where practical. Remove temporary logs.
8. **Report:** symptom, root cause, fix, how verified, what else might be affected.

## First things to check by symptom
| Symptom | Look at |
|---|---|
| Behaves differently from what you expect of Next.js | You may be using outdated APIs. Read `node_modules/next/dist/docs/` for this version. |
| Hydration mismatch | Anything non-deterministic in render: `Math.random`, `Date.now`, `window`/`localStorage` reads, locale formatting, theme. Seed random values; move browser-only reads into `useEffect`. |
| "use client" / server errors | Server components importing client-only code (GSAP, Motion, Zustand), or passing functions as props across the boundary. |
| Stale data after a mutation | Missing revalidation (`revalidatePath`/`revalidateTag`) or caching rules for this Next version. |
| Tailwind class does nothing | Token not defined in `@theme`, dynamic class names built by string concatenation, `@source` paths in `globals.css`. |
| Layout breaks at one width | Inspect with the `?grid=1` overlay; check off-scale spacing and fixed widths. |
| Animation jank or never plays | Animating layout properties, ScrollTrigger created before layout settles (call `ScrollTrigger.refresh()` after fonts/images), missing cleanup on unmount, React strict-mode double run. |
| Content invisible until JS runs | A hidden "from" state set in CSS. Set it in JS instead. |
| DB error | Read the Postgres error code. Check the migration ran, nullability, FK order, kobo integer overflow. Use `EXPLAIN` for slowness. |
| Order stuck at `pending_payment` | Webhook not reaching the server, `verif-hash` or signature check failing (wrong API version header, raw body must be unparsed), verify call failing, kobo vs naira amount mismatch, `tx_ref` mismatch, idempotency key rejecting a retry. |
| Auth loop or 401 | Cookie domain/secure flags, middleware matcher, role not on the session. |

## Rules
- Never "fix" a failing test by weakening it unless the test is demonstrably wrong; explain why.
- If a bug shows up in code you didn't write, still find the cause; note whether it is pre-existing.
- After two failed hypotheses, stop and re-read the evidence from scratch.
