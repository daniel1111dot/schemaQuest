# SchemaQuest — UI/UX and Journey Cleanup Audit

Created: 2026-09-09

Status: Second source-based audit completed 2026-09-11 after the full sixteen-lesson curriculum and practical ER/SQL exercises were added. The earlier cleanup remains implemented. The next pass should focus on progressive disclosure and journey continuity. Rendered browser, device, keyboard, and screen-reader checks remain required because no browser was available in the current tool environment.

## Implementation pass — 2026-09-11

Findings 20–32 are implemented. Finding 33 remains manual acceptance: the user elected to run visual checks on localhost. Evaluation readiness is **pending**, not visually verified.

- **20:** Learn shows a top Continue action and compact module rows with counts and state. Only the current module opens initially; each module remains keyboard reachable.
- **21:** All sixteen lessons now have two or three explicitly authored section boundaries and titles. Back/Continue, section position, heading focus, and scroll reset keep the sequence clear. Every original block remains; only the first callout in a section receives the accent treatment, and tips remain optional.
- **22:** Reference data is collapsed initially and preserves disclosure state between questions. Opening it shows schema summaries; individual row tables are another labelled disclosure. Query text survives toggles and navigation.
- **23, 27:** Active mobile lessons hide global chrome, retain Learning path, and save the section, question, selection, matching/ER answers, and SQL draft in session storage. Completion restores navigation, combines lesson/XP/save status, and distinguishes module/path milestones.
- **24–26:** First-time Start actions go to lesson one; its timing says eight minutes. Preview/future-module completion copy is removed. Progress shows seven module summaries and three recent completions, with grouped full history behind View all.
- **28:** Account links carry an allowlisted product return path. External, malformed, unknown, and query-bearing paths fall back to Home. Sign-in and confirmation transitions retain the destination; account entry by an already signed-in learner still opens Account. Password-reset links also carry the destination.
- **29:** A signed-in learner sees an explicit device/account comparison and can add verified device evidence or dismiss the offer. Import replays answers through the existing server grader in prerequisite order, then requests server-validated completion. Stable request IDs and completion upserts make partial-failure retries idempotent. Local data is retained. Dismissal is remembered per account and device-progress version. No new backend migration is needed.
- **30:** Known authentication codes map to recovery guidance for credentials, confirmation, duplicate email, expired sessions/links, weak passwords, offline state, and rate limits. Unknown errors use generic retry copy.
- **31:** Removed `typescript.ignoreBuildErrors`. Cloudflare’s existing deployment script invokes the same TypeScript-enforcing production build.
- **32:** The editable CodeMirror element has a SQL editor label, question and shortcut descriptions, explicit read-only semantics, and a current-state Cmd/Ctrl+Enter handler. Results announce row counts. SQL answer-save failures offer retry without rerunning the query.

Verification:

- `npm run build`: passed production compilation, TypeScript checking, and all 23 static pages.
- `npm run audit:curriculum`: passed all sixteen lessons and exercise kinds.
- `npm run verify:ux`: passed complete section coverage, return-path rejection cases, recovery messages, all exercise kinds, replay idempotency, and forged completion rejection.
- `git diff --check`: passed.
- Hosted account/import integration was not run; local regression checks do not substitute for an authenticated end-to-end import check.

### Manual acceptance matrix — user-owned localhost checks

Use `http://localhost:3001`. Mark each cell Pass/Fail and attach a screenshot or short observation; all cells begin **Pending**.

| Screen / journey | 320 | 375 | 768 | 1024 | 1440 | 200% zoom | Phone landscape |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Learn: current module + Continue, expand every module | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| Long lesson: foreign keys / 2NF–3NF sections | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| ER construction: connect, label, retry | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| SQL Basics: reference, edit, run, result, retry | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| SQL Relationships: three reference tables + editor | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| Account: validation, recovery, lesson return, guest import | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| Progress at 0, 8, and 16 completions | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| Ordinary, module, and final completion | Pending | Pending | Pending | Pending | Pending | Pending | Pending |

| Input / accessibility check | Status |
| --- | --- |
| Keyboard-only landing → lesson → wrong answer → retry → completion; focus order and visibility | Pending |
| Keyboard-only Account modes, errors, and validated lesson return | Pending |
| CodeMirror caret movement, Cmd/Ctrl+Enter, Escape then Tab, read-only feedback | Pending |
| VoiceOver: editor purpose/question, loading, save error, feedback, result and completion | Pending |
| NVDA: editor purpose/question, loading, save error, feedback, result and completion | Pending |
| Android TalkBack: same announcements and exercise navigation | Pending |
| Mobile virtual keyboard, safe area, horizontal table scroll, no control overlap | Pending |
| Contrast: muted text, pastel cards, disabled controls, focus indicators | Pending |
| Guest import: accept/dismiss, existing account evidence, partial failure/retry, repeat import, unchanged device record | Pending |
| Leave/reopen a lesson and sign in mid-lesson: section, selection, and SQL draft preserved | Pending |

The dated findings below describe the pre-remediation state and retain the original acceptance criteria.

## Current-state audit — 2026-09-11

### Overall assessment

The visual language is coherent and the main dashboard has the right level of restraint: one next lesson, one progress snapshot, and one route to the full curriculum. The product becomes substantially heavier after the learner enters Learn or a lesson. The full curriculum now exists, but the interface still presents it using structures designed for a much smaller preview. This creates long pages, repeated scanning, and unnecessary movement between the content, reference data, exercise, result, and next action.

The next cleanup should preserve the newly expanded teaching depth while changing how much of it appears at once. Compactness should come from progressive disclosure and clearer hierarchy, not smaller type or removing useful teaching.

### Priority 1 — Reduce the longest journeys

#### 20. Collapse the curriculum to the learner's current context

**Finding:** Learn renders all seven module introductions and all sixteen lesson rows in one continuous page. Every module repeats “Available now,” a lesson count, description, status labels, metadata, and actions.

**Impact:** The canonical path is accurate but increasingly resembles an index. On a phone, finding the current lesson requires substantial scrolling, and completed or far-future modules compete with the next useful action.

**Recommendation:** Present modules as compact progress rows. Expand only the current module by default; let learners open completed or upcoming modules on demand. Put a clear “Continue” action above the module list. A collapsed module should show its title, completed count, and state in one row.

**Acceptance:** The next lesson and current module are visible in the first mobile viewport. Only one module needs to be expanded to continue. Every lesson remains reachable without a search or hidden navigation mode.

#### 21. Split teaching into a few progressive sections

**Finding:** Ordinary lessons now contain roughly 9–11 blocks. Tables, lists, core callouts, prose, and tips are all stacked on one teaching page before the check begins.

**Impact:** The content depth is appropriate, but the presentation turns a short lesson into a long article. Learners must retain several concepts while scrolling and may lose the primary “Try a quick check” action below the fold.

**Recommendation:** Group each lesson into two or three authored sections such as Idea, Example, and Apply. Show one section at a time with Back/Continue controls and a small section indicator. Keep optional tips collapsed. Reserve the coloured callout treatment for the single most important rule in a section; use quieter headings for supporting explanation.

**Acceptance:** Each teaching section fits within roughly one to two phone viewports for typical content. The learner always sees their section position and one primary next action. No lesson content is removed solely to shorten the screen.

#### 22. Turn exercise reference data into a compact workspace tool

**Finding:** The check step opens every lesson table above every question. SQL Basics shows two tables and SQL Relationships shows three before the prompt and editor. The result table and feedback then stack below the editor.

**Impact:** The reference is necessary, but it pushes the actual task below the fold and causes repeated up/down scrolling between schema, query, result, and feedback.

**Recommendation:** Use one clearly labelled “Reference data” disclosure that remembers its state while the learner moves between questions. On desktop, allow a compact side panel beside the exercise. On mobile, use an in-flow disclosure or sheet that returns focus to the exercise when closed. Default to a concise schema summary and reveal rows on demand; never hide information required to solve the task behind an unclear icon.

**Acceptance:** On a phone, the question, editor, and Run query action can be reached without scrolling past multiple full tables. Reference data remains one tap away, keyboard reachable, and screen-reader labelled. Opening it does not reset the query.

#### 23. Use a focused lesson shell on mobile

**Finding:** Lesson routes retain the global fixed Home/Learn/Progress navigation while also showing a Learning path back link, lesson progress, and lesson actions.

**Impact:** The global navigation consumes limited height and offers exit points during the most focused part of the experience. It also duplicates the lesson's existing route back to Learn.

**Recommendation:** Hide the mobile bottom navigation during an active lesson. Keep the visible “Learning path” back action and preserve the learner's current work if they leave. Restore global navigation on completion or after returning to a product page.

**Acceptance:** Active lesson screens have one navigation exit and one primary task action. The fixed navigation never overlaps the editor, feedback, or completion controls.

### Priority 2 — Remove stale and repeated states

#### 24. Make full-curriculum copy truthful everywhere

**Finding:** The landing page says the first concept is “three minutes away” although it is now an eight-minute lesson. The footer still says “Preview curriculum,” Progress says “Foundation preview complete,” and final completion says “More modules are on the way,” even though the documented seven-module curriculum is complete.

**Impact:** These small contradictions weaken trust and make completion feel temporary.

**Recommendation:** Use one timing promise that matches the 7–9 minute ordinary lesson standard. Replace preview language with “Full foundation path” or omit it. On final completion, acknowledge that the learner completed the current SchemaQuest path and offer review.

**Acceptance:** Duration, availability, and completion language agree across Landing, Home, Learn, Progress, and the final lesson.

#### 25. Use one first-time landing CTA destination

**Finding:** The header and hero “Start learning” actions route to the dashboard, while the final “Start the first lesson” action routes directly to lesson one.

**Impact:** The same intent produces different journeys, and the dashboard adds an extra decision for a first-time learner.

**Recommendation:** Route first-time Start actions directly to lesson one. Keep “Continue learning” routed to the dashboard for returning signed-in learners.

**Acceptance:** Every first-time Start action begins the same path. Returning learners resume from their dashboard or validated return route.

#### 26. Keep Progress useful as the evidence list grows

**Finding:** Progress renders every completed lesson with its full objective and Review action. At sixteen completions it becomes another long curriculum list.

**Impact:** This duplicates Learn and makes the most recent or meaningful evidence harder to find.

**Recommendation:** Lead with progress by module and show the three most recently completed concepts. Put the full history behind “View all,” grouped by module. Keep review links, but do not repeat every objective in the default view.

**Acceptance:** The default Progress screen remains compact at 0, 8, and 16 completed lessons and answers “What have I achieved?” before offering the full history.

#### 27. Compress the completion state

**Finding:** Completion stacks a large icon, eyebrow, headline, explanatory sentence, reward card, next-lesson sentence, primary action, and back link.

**Impact:** The state is positive but visually larger than the decision it contains: continue or review progress.

**Recommendation:** Combine the completion mark, lesson title, and XP into one compact success block. Keep one primary next action and one quiet secondary route. Use the larger celebratory state only for completing a module or the full path.

**Acceptance:** Ordinary lesson completion fits within one phone viewport above the fixed safe area. Module and full-path completions remain visually distinct.

### Priority 3 — Preserve progress and improve recovery

#### 28. Preserve the learner's intended return route through account access

**Finding:** Successful sign-in always routes to `/dashboard`. Starting sign-in from a lesson does not preserve a validated return destination.

**Impact:** A learner who signs in while studying loses their immediate context and must navigate back.

**Recommendation:** Add a validated same-origin return path when Account is opened from a product route. After authentication, return to that lesson or action; otherwise use the dashboard.

**Acceptance:** Signing in from a lesson returns to that lesson. External or malformed return URLs are rejected.

#### 29. Resolve guest-to-account progress continuity

**Finding:** The account form warns that guest progress stays on the device, but signing in switches to separate account progress without offering an import or a clear comparison.

**Impact:** A learner may reasonably expect account creation to save the work they just completed. Seeing an emptier account state can feel like data loss even though local data still exists.

**Recommendation:** Before authentication, state the outcome in one sentence. After sign-in, offer a safe one-time “Add this device's progress” action when local progress exceeds account progress. Merge only server-verifiable exercise evidence, keep the operation idempotent, and show the result.

**Acceptance:** Guest work is never silently discarded or silently credited. The learner can understand and control the transition in one compact step.

#### 30. Replace raw authentication errors with actionable messages

**Finding:** Account surfaces Supabase error strings directly when they are JavaScript `Error` objects.

**Impact:** Messages may be technical, inconsistent, or fail to tell the learner what to do next.

**Recommendation:** Map known authentication outcomes to concise product copy beside the relevant field or action. Preserve a generic retry message for unknown failures and retain detailed errors only in development diagnostics.

**Acceptance:** Invalid credentials, unconfirmed email, duplicate account, expired reset link, weak password, offline state, and rate limiting each produce a clear recovery action.

### Priority 4 — Release confidence and accessibility

#### 31. Do not allow production builds to ignore TypeScript errors

**Finding:** `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, even though type checking is run separately during manual verification.

**Impact:** A deployment command can publish a build after a type regression if the separate command is skipped.

**Recommendation:** Remove the override and make type checking part of the release path or CI.

**Acceptance:** A TypeScript error fails the same build command used for Cloudflare deployment.

#### 32. Give the SQL editor an explicit accessible name and instructions

**Finding:** The visible prompt precedes CodeMirror, but the editor host does not explicitly associate that prompt with the generated editable control. The keyboard shortcut exists in code but is not communicated.

**Impact:** Screen-reader users may encounter an ambiguously named editor, and keyboard users may miss the efficient Run shortcut.

**Recommendation:** Give the CodeMirror content element an accessible label or description tied to the question. Mention `Cmd/Ctrl + Enter` as concise helper text, and verify focus, caret movement, errors, results, and read-only feedback states with a screen reader.

**Acceptance:** VoiceOver and NVDA announce the editor's purpose and question context. The shortcut works and is discoverable without adding a permanent large instruction block.

#### 33. Complete the rendered browser and device matrix

**Finding:** Source review confirms responsive rules, semantic progress, visible labels, 44 px primary targets, focus styles, and reduced-motion handling. It cannot prove actual wrapping, contrast, focus order, virtual keyboard behavior, CodeMirror accessibility, or ER canvas behavior across devices.

**Recommendation:** Run the existing matrix at 320, 375, 768, 1024, and 1440 px, 200% zoom, phone landscape, keyboard only, VoiceOver, and one Android screen reader. Prioritise Learn, the longest ordinary lesson, ER construction, both SQL lessons, Account recovery, and final completion.

**Acceptance:** Record pass/fail evidence for every matrix item and fix observed blockers before marking evaluation readiness complete.

### Recommended implementation order

1. Replace the seven expanded module sections with a current-module-first curriculum accordion and top Continue action.
2. Add authored lesson sections and reduce repeated callout styling while preserving all content.
3. Rework exercise reference data into a persistent compact disclosure or responsive side panel.
4. Hide mobile global navigation during lessons and compress ordinary completion.
5. Correct stale availability/timing copy and align first-time landing CTAs.
6. Compact Progress into module summaries plus recent evidence.
7. Preserve authentication return paths, then design the guest-progress import.
8. Map authentication errors, enforce build-time type checking, label the SQL editor, and run the full device/accessibility matrix.

## Remediation completed

- Successful authentication now returns to the learner dashboard.
- Lesson resume position is recorded when an unlocked lesson opens.
- Action-save errors are local to the lesson action and preserve retry state; the contradictory persistent save strip is removed.
- Home, Learn, and Progress now have distinct roles, and repeated full lesson paths were removed from Home and Progress.
- The dashboard primary action uses a visible verb, including on mobile.
- Future curriculum is condensed into an optional roadmap disclosure and marked as unavailable on both Learn and the landing page.
- Progress reports completed learning evidence instead of raw attempt volume.
- Account access now has focused sign-in, signup, email confirmation, password-reset request, new-password, and guest paths.
- Product footer slogans were removed; landing content and CTA routing were tightened.
- Essential metadata and action text were enlarged, mobile targets were corrected, and unavailable controls no longer imply loading.
- Lesson progress has visible and semantic step information.
- Pages and lessons have route-specific document titles.
- Exercise options provide misconception-specific feedback.

The findings below remain the audit rationale and acceptance checklist. Browser-dependent acceptance is still open.

## Audit goal

Make the product feel calm, direct, and trustworthy. A learner should always understand:

1. where they are,
2. what to do next,
3. whether their work was saved, and
4. what changed after they acted.

The cleanup should reduce repeated information before introducing more curriculum or activity types.

## What is working

- The public landing page has a distinct database-specific identity without invented social proof.
- The visual system is consistent: DM Sans, Phosphor icons, warm neutrals, restrained accents, and reusable spacing and surface patterns.
- The lesson flow presents one concept, one check, explanatory feedback, retry, completion, and a next step.
- Locked, available, and complete lesson states use text and icons as well as colour.
- The application has real loading, failure, signed-out demo, signed-in, and completion states.
- The layout includes mobile navigation, responsive breakpoints, focus styles, a skip link, and reduced-motion support.

## Priority 1 — Resolve before adding more features

### 1. Return authenticated learners to the product

**Finding:** Successful sign-in or immediate-session signup routes to `/`, which is now the public marketing page.

**Impact:** The learner completes account access and is then moved away from their learning context. This weakens the expected sign-in → resume loop.

**Resolution:** Route a successful session to `/dashboard`, or preserve a validated product return path when sign-in was initiated from a lesson.

**Acceptance:** Signing in from Account lands on the learner dashboard or the intended lesson, with saved account progress visible.

### 2. Make save status truthful and contextual

**Finding:** The persistent save strip always shows a green dot and “Progress saved…” after initial loading, including while an action is saving or after `act` reports a failure.

**Impact:** The shell can contradict the error message and create false confidence about persistence.

**Resolution:** Replace the permanent strip with a compact status that reflects `saving`, `saved`, and `failed`, and show it only after a persistence action or when its state is useful. Keep failures next to the action that failed.

**Acceptance:** No screen says “saved” while a save is pending or failed; retry is adjacent to the failed action; successful status settles quietly.

### 3. Record lesson resume when the lesson opens

**Finding:** The lesson `open` event is sent only when the learner selects “Try a quick check.” Leaving during the teaching step does not update the resume lesson.

**Impact:** “Continue learning” may return to an older lesson even though the learner began a newer one.

**Resolution:** Record the open event when an unlocked lesson first loads. Do not block reading on that background save; expose a local retry if it fails.

**Acceptance:** Open a lesson, leave before the check, and return to the dashboard; Continue opens that lesson.

### 4. Give Home, Learn, and Progress distinct jobs

**Finding:** All three product destinations repeat lesson progression. Home includes a next lesson card, a progress tile, the full available lesson list, and a learning promise. Learn repeats the lesson list. Progress repeats stats, a continuation card, and the lesson list again.

**Impact:** Navigation feels broader than the product really is, and the learner repeatedly scans the same information.

**Resolution:**

- **Home:** one prominent Continue/Start lesson action plus one compact progress snapshot.
- **Learn:** the canonical curriculum and lesson path, including availability and prerequisites.
- **Progress:** learning evidence such as completed concepts and recent outcomes. Until there is enough meaningful data, merge this into Learn or keep it to one concise summary.

Remove the dashboard lesson-path duplicate and the decorative “Learn it. Try it. Understand it.” reminder.

**Acceptance:** Every destination answers a different learner question: “What next?”, “What is the path?”, or “What have I learned?”

### 5. Name the primary action

**Finding:** The largest dashboard card uses an arrow-only circle as its visible action. On mobile, lesson-row actions also collapse to an arrow without a visible verb.

**Impact:** The most important action requires interpretation, especially for first-time learners.

**Resolution:** Use a concise visible label: “Start lesson,” “Continue lesson,” or “Review.” Keep the arrow as reinforcement. The whole next-lesson card may be clickable if hover, focus, and semantic behavior remain clear.

**Acceptance:** A learner can identify the next action from its text without relying on icon meaning or nearby labels.

### 6. Keep errors where recovery happens

**Finding:** Learning-provider failures render globally above the page while the retrying control may be far below in the lesson. The save strip remains visually positive.

**Impact:** On long lesson screens, the error can be outside the viewport and its recovery action is unclear.

**Resolution:** Let each learning action own its pending, failed, and retry states. Reserve the shell-level failure state for initial progress loading or session-wide loss of connectivity.

**Acceptance:** Answer and completion failures are announced and shown beside their controls, preserve the learner’s selection, and provide one obvious retry.

## Priority 2 — Simplify the current screens

### 7. Reduce placeholder curriculum weight

**Finding:** Learn gives six unavailable future modules almost as much visual weight as the two working lessons.

**Impact:** The useful portion of the screen feels small and the list becomes longer without adding an action.

**Resolution:** Replace the six cards with one compact “Coming next” row or an optional expandable roadmap. Keep the active module dominant.

### 8. Clarify preview availability on the landing page

**Finding:** The landing curriculum presents keys, relationships, ER models, and SQL as one learning path without saying only the first two foundation lessons are currently playable.

**Impact:** The product promise can exceed the current experience even though the in-product Learn page later labels future modules.

**Resolution:** Mark the curriculum as a roadmap or add a concise preview-availability note near the cards. Avoid making planned modules look immediately accessible.

### 9. Replace activity volume with learning evidence

**Finding:** Progress highlights “Checks attempted.” Wrong-answer retries increase this number.

**Impact:** The metric rewards activity volume and can make productive mistakes feel like poor performance.

**Resolution:** Prefer completed concepts, lessons completed, and module progress. Add accuracy only when there are enough exercises and the interpretation is helpful.

### 10. Streamline account access

**Finding:** The signed-out Account screen contains sign-in/signup copy, a mode switch, a demo-progress warning, and a demo link. Password recovery is absent. After signup, email-confirmation guidance is a long inline sentence.

**Impact:** The secondary demo choice competes with authentication, while a common recovery path is missing.

**Resolution:** Keep the form’s action dominant, move “Continue as guest” to a quiet secondary action, add password reset, and give email confirmation its own simple success state. Explain demo/account separation at the point where it matters.

### 11. Remove persistent decorative product chrome

**Finding:** Every product page includes a save strip plus a two-part footer. On mobile, the footer is padded around the fixed navigation.

**Impact:** Repeated reassurance and slogans consume vertical space without helping the next decision.

**Resolution:** Remove the product footer. Convert save feedback into transient/contextual status. Keep legal/help links for a later settings or footer need.

### 12. Tighten landing repetition

**Finding:** “Start learning” appears in the header and hero, followed by “Start the first lesson” in the final CTA. The landing page also explains the learning loop in both the principles and how-it-works sections.

**Impact:** The page remains clear, but one pass can shorten it without weakening the story.

**Resolution:** Keep the header CTA, hero CTA, and final CTA if the page remains long; merge overlapping principle and process copy. Route “Start the first lesson” directly to the current first lesson, while the general “Start learning” action can open Home.

## Priority 3 — Accessibility and polish

### 13. Raise small interface text to a readable floor

**Finding:** Status labels, metadata, save text, table headings, rewards, and mobile navigation use 9–11 px text in several places.

**Impact:** Compactness becomes difficult to read on small or high-density screens and for low-vision users.

**Resolution:** Use roughly 12 px only for short metadata and 14–16 px for actionable or explanatory text. Preserve compactness through spacing and content reduction rather than very small type.

### 14. Keep interactive targets at least 44 by 44 CSS pixels

**Finding:** The mobile header CTA is 40 px high and the compact lesson-row action can be 36 px wide.

**Impact:** These controls are less forgiving for touch input.

**Resolution:** Increase the hit area without necessarily increasing the visible icon or label.

### 15. Distinguish unavailable from busy controls

**Finding:** All disabled buttons use a wait cursor. “Check answer” is disabled before a selection, even though no work is pending.

**Impact:** The control communicates system activity when it is simply unavailable.

**Resolution:** Use `not-allowed` or the default cursor for unmet requirements and `progress` only during network activity. Keep loading copy for actual saves.

### 16. Expose lesson progress semantically

**Finding:** The two-bar step indicator has an accessible label on a generic `div`, but no progress role or visible “Step 1 of 2” text.

**Impact:** Assistive technology may not announce the learner’s position reliably, and the visual bars require interpretation.

**Resolution:** Use a progress element or `role="progressbar"` with values, plus concise visible text where it helps.

### 17. Add route-specific document titles

**Finding:** Every route inherits the same global metadata title.

**Impact:** Browser history, tabs, and assistive navigation do not identify the current page or lesson.

**Resolution:** Add titles for Home, Learn, Progress, Account, and each lesson.

### 18. Make feedback specific to the chosen misconception

**Finding:** Each exercise has one shared explanation for every incorrect option.

**Impact:** Feedback teaches the correct rule but cannot directly address why the selected alternative fails.

**Resolution:** Store targeted feedback per option, followed by the concise governing concept. Keep it to two or three sentences.

### 19. Verify responsive and input behavior in a real browser

The CSS has desktop, tablet, phone, focus, safe-area, and reduced-motion provisions, but source inspection cannot validate the rendered result.

Required browser matrix:

- 320, 375, 768, 1024, and 1440 px widths
- 200% browser zoom and landscape phone layout
- keyboard-only landing → demo → lesson → retry → completion
- keyboard-only sign-in and validation errors
- visible focus, tab order, horizontal table scrolling, and fixed-nav overlap
- screen-reader announcements for loading, save failure, answer feedback, and completion
- light-mode contrast for muted text, pastel cards, disabled controls, and focus indicators

## Recommended cleanup sequence

1. Fix authentication return routing, lesson-open resume, and save-state truthfulness.
2. Consolidate Home/Learn/Progress responsibilities and remove repeated lesson lists and product footer copy.
3. Replace icon-only primary actions, shorten future-module and landing repetition, and simplify Account.
4. Raise small text and touch targets; correct progress and disabled-control semantics.
5. Add targeted answer feedback and route metadata.
6. Run the full browser matrix, fix observed issues, then mark milestone 1 visually verified.

## Cleanup exit criteria

- A first-time learner reaches the first lesson with one obvious decision at each step.
- A returning learner signs in and resumes the correct unfinished lesson.
- Home, Learn, and Progress do not repeat the same content blocks.
- Every major screen has one visually dominant action with a visible verb.
- Save, error, empty, locked, review, and complete states never contradict one another.
- No essential copy or action relies on text below the agreed readability floor.
- Phone and desktop journeys pass keyboard, zoom, overflow, and screen-reader checks.
