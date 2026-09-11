# SchemaQuest — Progressive Delivery Backlog

Created: 2026-09-09

Status: Milestones 1–4 are implemented and deployed. Milestone 5 evaluation readiness is active.

## Product outcome

A beginner can learn a database concept, apply it, understand feedback, and return to saved progress without developer guidance.

Use documents 01–04 for product intent and acceptance requirements. This document tracks delivery against the current codebase. Explicit decisions made with the project owner supersede working assumptions here.

## Original baseline

Source inspection of `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, and `package.json` on 2026-09-09:

- A Next.js/React dashboard prototype and responsive sidebar exist.
- Four SQL-focused lessons are hard-coded; one starts completed.
- The primary lesson action immediately marks a lesson complete and unlocks the next item. It does not open teaching content or an exercise.
- Navigation changes its selected label without changing the underlying screen.
- Identity, streak, weekly goal, concepts mastered, and query totals are sample values.
- Lesson state is held in React memory and is lost on reload.
- No authentication, backend integration, lesson engine, ER activity, or SQL execution implementation is present in the inspected application files.
- The current green visual palette differs from the recommended violet direction. Resolve this during foundation work before broad styling changes.

This is a source assessment, not a runtime or accessibility verification.

## Working assumptions and open decisions

| Topic | Working position | Resolve by |
| --- | --- | --- |
| Audience | Beginner learners ages 13–18; mature enough for first-year undergraduates | Before final content approval |
| Name | SchemaQuest | Use throughout MVP unless changed |
| Schedule | Confirmed by project owner: nine-day plan is a planning guide; prioritize quality | Use milestone gates rather than a fixed nine-day deadline |
| Stack | Next.js/TypeScript/Tailwind and Supabase/PostgreSQL confirmed; isolated SQL sandbox remains proposed for milestone 4 | Confirm SQL sandbox during milestone 4 planning |
| Content | Draft structured lessons alongside implementation; record review status explicitly | Review each lesson before releasing it |
| Content reviewer | Project owner or nominated subject reviewer; unassigned | Before evaluation release |
| Evaluation | Participants, study method, supervisor commitments, and demo date are unknown | Before evaluation planning is finalized |
| Visual direction | Warm off-white and restrained violet direction implemented for milestone 1 | Validate in browser review |

The project owner's scheduling decision supersedes the strict nine-day constraint in document 02. Deliver in milestone order and estimate dates from actual scope and dependencies.

## Proposed curriculum

Seven modules, with focused lessons that normally take 7–9 minutes and hands-on ER/SQL lessons that may take roughly 12 minutes:

1. Database Basics & Tables — databases, tables, records, fields, and basic data types.
2. Keys — primary keys, uniqueness, and foreign keys.
3. Relationships — one-to-one, one-to-many, many-to-many, and linking tables.
4. ER Modelling — entities, attributes, connections, and cardinality.
5. Normalisation — duplication and introductory 1NF/2NF/3NF.
6. SQL Basics — SELECT, FROM, WHERE, and ORDER BY.
7. SQL Relationships — a basic JOIN using related tables.

Use a consistent school-library example where appropriate: books, members, and loans. Introduce only the tables needed for each concept. Do not claim unimplemented modules are playable; distinguish future content from prerequisite-locked content.

## Delivery milestones

| Milestone | Learner outcome | Exit gate |
| --- | --- | --- |
| 1. First complete learning journey | Learn one concept, answer, receive feedback, finish, and resume later | Real lesson/exercise flow; database-backed attempts and progress; functioning account access |
| 2. Coherent learning path | Progress through foundations, keys, and relationships | Data-driven content; two quick exercise formats; correct prerequisites; review completed lessons |
| 3. ER modelling | Construct and check a simple relationship | Movable predefined entities, validated connections/cardinality, targeted feedback, reset, accessible alternative |
| 4. SQL practice | Run queries and understand their results | Isolated execution; at least three seeded challenges; SELECT/WHERE/ORDER BY/basic JOIN coverage; success/error/reset verified |
| 5. Evaluation release | Complete the product journey reliably | Reviewed curriculum including normalisation; responsive and accessibility checks; stable deployment; documentation and demo script |

Protect dedicated time for stabilization and evaluation after core implementation. Reduce optional depth before weakening the ER, SQL, persistence, or feedback requirements.

## Milestone 1 — First complete learning journey

### Demonstration

Create an account → see an honest new-learner dashboard → open “Tables, rows, and columns” → inspect a small books table → answer a concept question → read feedback → retry if needed → complete the lesson → see XP and the next lesson → sign out/in and resume.

Seed a second short lesson so the next-step and resume behavior can be demonstrated with real content.

### Ordered backlog

| ID | Deliverable | Acceptance criteria |
| --- | --- | --- |
| SQ-001 | Content and progression contract | Typed module, lesson, exercise, attempt, and progress shapes; stable IDs; answer explanations; explicit prerequisites and reward rules |
| SQ-002 | Real dashboard and lesson navigation | Start opens a lesson without awarding completion; fresh learners have zero progress; each visible action works; sample activity is removed from real learner views |
| SQ-003 | Reusable lesson renderer | Objective, concise teaching blocks, example table, and embedded exercise are rendered from content data; back/continue navigation preserves relevant state |
| SQ-004 | Multiple-choice exercise | Selection, check, correct/incorrect explanation, and retry work with keyboard and pointer; selection alone does not submit; feedback uses text as well as color |
| SQ-005 | Authentication and persistence | Sign up, login, logout, readable errors, and per-user attempts/progress work; one learner cannot read or alter another learner's records |
| SQ-006 | Completion and rewards | Successful exercise completion permits lesson completion; reward is awarded once; repeated requests/reviews cannot duplicate XP; next lesson follows prerequisite rules |
| SQ-007 | Recovery and verification | Reload and logout/login preserve committed progress; failed saves show actionable retry; no false saved-success state; mobile and keyboard journey verified |

### Proposed progression rules for the first milestone

- A lesson is complete after its required exercise is answered correctly and the learner finishes the lesson.
- Wrong answers receive an explanation and may be retried without losing access.
- Record every submitted attempt; retries do not erase prior attempts.
- Award 20 XP once per completed lesson. More elaborate exercise/module bonuses are deferred.
- Review remains available after completion and does not award duplicate completion XP.
- Unlock the next seeded lesson after its prerequisite is complete.
- Resume points to the current unfinished lesson, or the next available lesson after completion.
- Completing all available content shows an explicit completion state with review access.
- Completion and XP must be committed consistently; a retry after a network failure must be safe.

These are implementation defaults proposed to remove ambiguity, not rules already established by the original documents.

### Verification evidence required

- Demonstrate a new learner's full journey and a returning learner's resume.
- Verify wrong answer → explanation → retry → completion.
- Verify refresh, repeated completion submissions, and review do not duplicate XP.
- Verify progress isolation between two accounts.
- Verify a failed save can recover without losing or duplicating completion.
- Run build/type checks and focused tests of progression/persistence logic.
- Check primary flows at phone and desktop widths and with keyboard navigation.

A browser-only persistence prototype may be an intermediate development step, but it does not satisfy this milestone's database-backed completion gate.

## Scope discipline

Defer badges, streaks, weekly goals, search, settings beyond account essentials, and decorative celebration until the core journey works. Teacher tools, social features, leaderboards, AI tutoring, payments, and a full schema editor remain outside this MVP.

Prioritize the learning outcome and explanatory feedback when making tradeoffs. Track completion and demonstrated concepts; XP alone does not establish learning mastery.

## Review rhythm

For each milestone:

1. Define the learner outcome and acceptance criteria.
2. Implement the smallest complete journey that achieves it.
3. Verify behavior and record evidence and limitations.
4. Review the working result with the project owner and incorporate feedback into the next milestone.

Keep statuses honest: planned, in progress, implemented awaiting verification, or verified. A mock screen does not establish a completed feature.

## Current status

- Product documents: read.
- Existing code: assessed by source inspection.
- Progressive backlog: drafted.
- Milestone 1 implementation: two lessons, reusable lesson and MCQ flow, feedback/retry, honest dashboard, local demo persistence, account UI, and responsive visual foundation are implemented.
- UI redesign: public landing page, compact learner dashboard, DM Sans, Phosphor icons, a responsive product shell, and database-specific geometric visuals are implemented from the supplied reference direction.
- UI/UX cleanup: authentication return routing, lesson resume tracking, contextual save recovery, distinct Home/Learn/Progress roles, explicit CTAs, compact future curriculum, password recovery, route metadata, targeted answer feedback, and mobile legibility improvements are implemented.
- Milestone 2 content: the four content-fit modules (Database Basics & Tables, Keys, Relationships, Normalisation) are fully drafted and source-verified — twelve lessons in a single linear prerequisite chain (Tables/rows/columns → Data types → Handling missing information → Primary keys → Foreign keys → Composite keys → One-to-many → One-to-one → Many-to-many → Why normalise → First normal form → Second/third normal form), each carrying five multiple-choice exercises with misconception-specific feedback. External subject review of all twelve lessons remains pending.
- Second exercise format: a matching/classification exercise type (per document 01's US-007) is implemented — dropdown-based left/right pairing, keyboard and screen-reader accessible via native `<select>` elements, with per-row correct/incorrect state and retry. One matching exercise is added as a sixth exercise to a synthesis-appropriate lesson in each of the four built modules (Give data the right type; Connect related records; When many connect to many; Removing partial and indirect dependencies), so those four lessons carry six exercises rather than five. This closes Milestone 2's "two quick exercise formats" exit criterion.
- Content depth standard: ordinary lessons ship five short exercises, with a sixth matching activity in four synthesis lessons. The three hands-on ER/SQL lessons now ship four progressive tasks each. Ordinary teaching depth is roughly 240–400 words in compact blocks, hands-on lessons rely more on the tasks, and supplemental tips are collapsed by default so they add help without adding initial screen load. product/07_content-review-log.md records this standard for future modules.
- Milestone 3 — ER Modelling: implemented and deployed. A third exercise format, `er-construction`, lets a learner drag-connect two predefined entities (via `@xyflow/react`) and choose a relationship cardinality — validated server-side exactly like a choice exercise (the connection gesture gates submission client-side; the graded value is just the chosen cardinality), so no new database shape was needed. Ships as two ordinary lessons continuing the same linear chain: "Entities, attributes, and diagrams" (five recognition-level choice exercises) then "Build your first ER diagram" (four construction exercises covering one-to-one, one-to-many, and many-to-many relationships already taught, including a second one-to-many transfer case). Every canvas interaction has an always-visible accessible alternative: a `<button aria-pressed>` toggle performs the same connect/disconnect as dragging, and cardinality is a native `<select>` — the whole exercise is completable without touching the canvas, closing the milestone's "accessible alternative" exit criterion. A mobile layout defect (entity nodes cropped, requiring scroll) was found and fixed: responsive node width, closer default spacing, and a `ResizeObserver`-driven re-fit, since React Flow's `fitView` only runs once at mount. Landing-page curriculum copy updated to reflect ER Modelling as playable.
- Milestone 4 — SQL practice: implemented and deployed, closing the roadmap's last content milestone. A fourth exercise format, `sql-query`, runs entirely client-side: `sql.js` (SQLite compiled to WASM) seeds an in-browser dataset reusing the exact books/members/loans rows already taught, and a CodeMirror 6 editor (chosen over a plain textarea for real syntax highlighting, since typing SQL benefits from it more than any other exercise format) lets the learner write and run queries against it. "Run query" is the single action — it shows a result table or a readable error, and on success submits a **canonicalized string of the result rows** (cell values only, sorted unless the exercise specifically tests ORDER BY) for grading. This required the first real schema change since exercise-level tracking: `private.exercise_answers.valid_options` can now be an empty array, meaning "free-form — skip the membership check, grade on `correct_answer` alone," while every existing choice/matching/ER row is completely unaffected. Grading stays exactly as server-authoritative as every other format — the learner's SQL never runs anywhere but their own browser, and the server never trusts a client-reported "correct" claim, only an independent string comparison. Every exercise's expected result is computed by an authoring script (`scripts/generate-sql-answers.mjs`) that actually runs the reference query, never hand-typed, so the shipped answer can't silently drift from what the query returns. Both SQL lessons now contain four progressive challenges: SQL Basics moves from selecting through filtering and ordering to combining those clauses, while SQL Relationships moves from a single join through filtering, an alternate relationship, and a three-table summary. The wasm binary and editor are lazy-loaded (`next/dynamic`, `ssr: false`) so they never load outside a SQL lesson; the wasm file itself is served as a plain static asset from `public/` rather than bundled, which sidesteps a real divergence in this project (`pnpm dev` runs Turbopack, `pnpm run build` forces webpack) without needing separate WASM config for each. Landing-page copy updated: the full curriculum is now playable, no roadmap remains (`futureModules` is empty; the "Coming next" disclosure on `/learn` hides itself in that case).
- Backend deployment: migrations through `supabase/migrations/20260911100000_expand_practical_exercises.sql` are applied to the hosted project. Exercise-level attempt tracking and all seeded answer keys — choice, matching, four ER construction tasks, and eight SQL query tasks — are live.
- Backend: a separate hosted Supabase project is configured with email confirmation, an eight-character password minimum, row-level security, private answer keys, and atomic learning actions.
- Backend verification (2026-09-10, re-run against the full sixteen-lesson curriculum): `scripts/verify-supabase.mjs` derives its expected answers directly from `lib/curriculum.ts` instead of hardcoding them, so it stays in sync as content changes — this run picked up both the ER and SQL modules automatically with no script changes beyond teaching its `correctAnswerFor` helper each new exercise kind. Hosted tests passed for sign-in, direct-write denial, prerequisite enforcement, wrong/correct answers across all four exercise formats, a malformed matching submission being rejected outright versus a validly-shaped wrong one being recorded as merely incorrect, retry idempotency, completion idempotency (refused until every exercise in a lesson is correct, then stable under repeated requests), the full sixteen-lesson prerequisite chain solved end to end, and two-account isolation. Temporary accounts were removed after the run.
- Build verification: `pnpm exec tsc --noEmit` and `pnpm run build` passed on 2026-09-10, including `@xyflow/react`, `sql.js`, and CodeMirror 6 alongside React 19. All intended routes, including all four new ER/SQL lessons, rendered from the production server; the SQL lesson routes and the `/sql-wasm.wasm` static asset were also confirmed serving correctly under the Turbopack dev server, not just the webpack build.
- Content-depth verification (2026-09-11): the new `pnpm run audit:curriculum` check passes for unique lesson/exercise IDs, the five-exercise ordinary lesson floor, the four-task hands-on floor, and compact teaching-word ranges. `pnpm exec tsc --noEmit` and the 23-page static production build also pass. The hosted migration is applied; the destructive temporary-account verifier was not rerun in this pass because its service-role environment variable was unavailable.
- Milestone 1 review: the project owner has run the deployed app directly and confirmed the core journey looks right; that pass surfaced two real defects, both fixed — every multiple-choice question had its correct option listed first in the source data (so the correct answer was always "A"; options are now shuffled per view), and a lesson's example table wasn't visible during its check step (a "Reference" panel showing the lesson's tables now stays open during questions). The systematic browser matrix in `06_ui-ux-qa-audit.md` §19 (device widths, zoom, keyboard-only flow, screen-reader announcements) has still not been run formally. The ER construction exercise has had one manual touchpad pass (successful) but no dedicated screen-reader/keyboard-only pass. The SQL sandbox (CodeMirror editor specifically) has had none yet — its accessibility can't be assumed the way a plain textarea's could, so this is the most important remaining manual check before evaluation readiness.
- Timeline: confirmed as quality-first, with the nine-day document used as a planning guide. With Milestone 4 complete, the full seven-module curriculum from the original roadmap now exists — remaining work is Milestone 5 (evaluation readiness): external subject-matter review of all sixteen lessons, the formal browser/accessibility matrix, and real mobile/screen-reader passes on the ER and SQL exercises specifically.
