# SchemaQuest — UI/UX and Journey Cleanup Audit

Created: 2026-09-09

Status: Cleanup implementation completed from source review. Production build and TypeScript checks pass. Rendered browser, device, keyboard, and screen-reader checks remain required because no browser was available in the current tool environment.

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
