# SchemaQuest — Product Roadmap & Delivery Plan

> Working title: **SchemaQuest**  
> Delivery model: Strict 9-day MVP  
> North star: **Learn databases by doing, not reading.**

---

## 1. Roadmap objective

Deliver a polished, demonstrable interactive database-learning web application within nine days.

The schedule is feasible only if:
- scope is frozen early
- curriculum/content work happens in parallel with engineering
- the product uses reusable lesson/exercise components
- non-essential features are explicitly deferred
- Days 8–9 are protected for testing, evaluation support, and stabilisation

The goal is not “maximum features.” The goal is a coherent artefact that demonstrates:

- pedagogical intent
- database-backed application design
- interactive learning
- immediate feedback
- progression/gamification
- ER modelling
- SQL practice
- measurable learner progress

---

# 2. Delivery constraints

## Time constraint
Nine calendar days.

## Product constraint
Must be demonstrable and explainable, not a disposable prototype.

## Academic constraint
The project owner needs enough architecture, interaction logic, and evaluation-ready functionality to explain the artefact in an MSc project context.

## Content constraint
Development cannot wait for all lesson copy to be written.

## Scope rule

After the end of **Day 1**, every new feature requires removing or postponing another feature.

---

# 3. Recommended technical baseline

## Application
- Next.js
- React
- TypeScript

## UI
- Tailwind CSS
- shadcn/ui or similarly lightweight accessible primitives
- Lucide icons
- Framer Motion for small purposeful transitions

## Data / backend
- Supabase
- PostgreSQL
- Supabase Auth

## ER interaction
- React Flow

## SQL practice
- isolated SQLite-compatible sandbox, preferably browser/local or otherwise separated from the application database

## Hosting
- Vercel

## Source control
- GitHub

### Architecture principle

Keep the system intentionally simple:

```text
Learner
   ↓
Next.js web application
   ↓
Supabase Auth + PostgreSQL
   ├── modules
   ├── lessons
   ├── exercises
   ├── attempts
   └── progress

SQL Practice
   ↓
Isolated sandbox database
```

No microservices, Redis, queues, Kubernetes, separate custom auth service, or unnecessary infrastructure.

---

# 4. MVP feature scope

## Must ship

### Account
- sign up
- login
- logout

### Learner home
- greeting
- current learning progress
- continue-learning CTA
- learning path
- XP / level
- current module

### Course structure
- modules
- lessons
- lesson sequence
- locked/completed/current states

### Lesson system
- lesson introduction
- learning objective
- explanation blocks
- visual/example blocks
- embedded exercises

### Practice
- multiple choice
- relationship/classification
- one ER modelling interaction
- SQL practice

### Feedback
- correct/incorrect state
- explanation
- retry
- completion

### Persistence
- attempts
- lesson completion
- module completion
- XP
- last active lesson

### Delivery
- responsive
- deployed URL
- seeded demo account/content
- README
- architecture overview

---

# 5. Explicitly out of scope

Unless timeline/budget changes:

- native iOS/Android apps
- teacher dashboard
- parent dashboard
- admin CMS
- course marketplace
- multiple unrelated subjects
- social feed
- messaging
- multiplayer
- live leaderboard
- virtual currency/store
- AI tutor
- adaptive learning engine
- certificates
- attendance
- scheduling/calendar system
- payments
- advanced analytics
- complex notifications
- full Lucidchart-style ER editor
- arbitrary SQL execution against production data

These can be noted as future work in the dissertation/product roadmap.

---

# 6. Nine-day execution plan

## Day 0 / Before coding — 60–90 minute project lock

Required decisions:
- target demographic
- exact MVP module list
- who owns educational content
- what has already been promised to the supervisor
- available evaluation participants
- demo date/time
- working product name
- approval of MVP scope

Deliverable:
**Signed-off scope / written agreement in chat or document.**

---

## Day 1 — Foundation, product skeleton, design system

### Product
- freeze information architecture
- define learning path
- define lesson/exercise content schema
- lock design direction

### Engineering
- initialise repository
- configure Next.js + TypeScript
- configure Supabase
- create environment setup
- create database schema
- implement authentication
- create app shell/navigation

### Design
- tokens
- typography
- colour system
- card/button/input styles
- responsive grid
- icon style

### Data model

Minimum tables:

```text
profiles
modules
lessons
exercises
attempts
user_progress
achievements (optional)
user_achievements (optional)
```

### Day 1 exit criteria
- repository runs locally
- auth works
- database connection works
- app shell exists
- visual direction is locked
- content schema is documented

---

## Day 2 — Dashboard + learning path

Build:
- learner dashboard
- continue-learning card
- learning path
- module cards/nodes
- progress component
- locked/current/completed states

Seed at least:
- 5 modules
- representative lesson titles
- progress data for demo user

### Exit criteria
A learner can log in and understand:
- where they are
- what is next
- how much they have completed

---

## Day 3 — Lesson engine

Build reusable content renderer.

Suggested shape:

```ts
type LessonBlock =
  | { type: "text"; content: string }
  | { type: "callout"; title: string; content: string }
  | { type: "example"; content: string }
  | { type: "exercise"; exerciseId: string };
```

Build:
- lesson header
- lesson progress
- text/explanation blocks
- example cards
- next/back navigation
- completion action

### Exit criteria
New lessons can be added through data/content rather than new page code.

---

## Day 4 — Quiz engine + progression

Build:
- multiple choice
- classification/relationship choice
- immediate feedback
- explanations
- score tracking
- XP award
- lesson completion
- unlock rules
- attempt persistence

### Exit criteria
Complete “happy path” works from dashboard → lesson → exercise → feedback → XP → next lesson.

This is the first full demo checkpoint.

---

## Day 5 — ER modelling challenge

Use constrained React Flow interaction.

MVP:
- 2–4 predefined entities
- entity attributes
- drag nodes
- connect nodes
- relationship type/cardinality selector
- validation
- contextual feedback
- reset

Do not build:
- arbitrary schema design
- arbitrary entity creation
- collaboration
- complex export

### Exit criteria
At least one polished ER activity can be completed start-to-finish.

---

## Day 6 — SQL playground

Build:
- SQL editor/textarea
- sample dataset
- Run Query
- result table
- reset
- query error state
- challenge objective
- expected result validation

Topics:
- SELECT
- WHERE
- ORDER BY
- basic JOIN

### Security rule
The learning sandbox must be isolated from the application database.

### Exit criteria
A learner can run SQL, see output, and complete at least 3 seeded SQL challenges.

---

## Day 7 — Gamification + polish

Add only low-risk high-impact features:

- XP animations
- lesson complete state
- module complete state
- badge(s)
- progress rings/bars
- streak only if trivial
- skeleton/loading states
- empty states
- error states
- microinteractions
- responsive refinements

Content team/project owner:
- freezes all final lesson copy
- verifies answers/explanations
- prepares evaluation protocol

### Exit criteria
Product feels intentionally designed rather than “developer UI.”

---

## Day 8 — Feature freeze, QA, evaluation build

No new functionality.

Test:
- account creation
- login/logout
- first-time account
- returning account
- lesson persistence
- progress calculation
- wrong answers
- retries
- ER validation
- SQL success/error/reset
- responsive breakpoints
- browser compatibility
- slow/error network states

Run representative user sessions if available.

Collect:
- usability feedback
- SUS responses
- pre/post-test data if this is the project owner's chosen evaluation approach
- screenshots
- bug list

### Exit criteria
Only severity-1/2 bugs remain in the queue.

---

## Day 9 — Stabilisation, deployment, handoff

Only:
- bug fixes
- final content corrections
- deployment checks
- database seed verification
- cleanup
- README
- architecture diagram
- setup instructions
- demo account
- backup demo route
- screenshots
- demo rehearsal

### Handoff package
- GitHub repository
- deployed URL
- environment-variable guide
- data/schema overview
- architecture diagram
- feature list
- known limitations
- future-work list
- demo credentials
- demo script

---

# 7. Parallel workstream

The project owner must work in parallel.

| Engineering owner | Project owner / researcher |
|---|---|
| architecture | literature/research |
| data model | pedagogy justification |
| UI implementation | learner demographic definition |
| authentication | lesson content |
| lesson engine | questions + explanations |
| ER interaction | evaluation materials |
| SQL sandbox | participant coordination |
| testing | SUS/pre-post study |
| deployment | dissertation writing |
| README | results/discussion |

### Critical rule
Engineering should receive structured content, not Word-document fragments.

Recommended content object:

```json
{
  "module": "Keys",
  "lesson": "Primary Keys",
  "objective": "Identify a suitable primary key",
  "blocks": [
    {
      "type": "text",
      "content": "A primary key uniquely identifies each row."
    }
  ],
  "exercises": [
    {
      "type": "multiple-choice",
      "prompt": "Which field is the best primary key?",
      "options": ["name", "age", "student_id", "class"],
      "correct": 2,
      "explanation": "student_id is designed to uniquely identify each student."
    }
  ]
}
```

---

# 8. Release gates

## Gate A — Architecture ready
Must have:
- auth
- database
- app shell
- design tokens

## Gate B — Core loop ready
Must have:
- dashboard
- lesson
- exercise
- feedback
- progress

## Gate C — Academic interaction ready
Must have:
- ER challenge
- SQL challenge

## Gate D — Evaluation ready
Must have:
- stable deployment
- no blockers
- clean first-time user journey

## Gate E — Submission ready
Must have:
- deployment
- source code
- documentation
- screenshots
- demo script
- known limitations

---

# 9. Quality checklist

## Functional
- no dead links
- no fake data where real progress is expected
- correct unlocking rules
- persisted attempts
- deterministic scoring
- SQL sandbox reset works
- ER validation works

## UX
- one primary action per key screen
- learner always knows what comes next
- readable on laptop and tablet
- mobile does not break
- feedback is immediate
- error messages are useful
- no dense enterprise dashboard

## Content
- terminology consistent
- answer keys verified
- explanations concise
- examples age-appropriate
- no ambiguous questions

## Accessibility
- keyboard access for primary flows
- visible focus states
- no colour-only meaning
- sufficient text contrast
- buttons/targets are comfortably sized
- reduced-motion support for nonessential animation

---

# 10. Risk register

| Risk | Probability | Impact | Mitigation |
|---|---:|---:|---|
| Scope changes | High | Critical | Freeze after Day 1 |
| Content arrives late | High | High | Use schema + placeholders; parallel work |
| ER editor takes too long | Medium | High | Constrain to predefined nodes |
| SQL sandbox complexity | Medium | High | Limit SQL surface and dataset |
| Academic evaluation starts late | High | High | Recruit participants immediately |
| Too much visual polish too early | Medium | Medium | Design tokens Day 1; polish Day 7 |
| Authentication issues | Low | Medium | Use managed auth |
| Demo network failure | Medium | High | Prepare demo account + local fallback |
| Mobile scope balloons | Medium | Medium | Responsive web, not mobile app |
| “One more feature” requests | High | High | Trade-off rule: add one, remove one |

---

# 11. Post-MVP roadmap

These should be presented as future possibilities, not nine-day commitments.

## Phase 2
- expanded lesson library
- richer matching interactions
- badges/achievement system
- practice mode
- spaced review
- more ER challenges
- SQL difficulty levels

## Phase 3
- instructor dashboard
- cohort/class management
- content authoring
- learning analytics
- assignment mode
- richer accessibility research

## Phase 4
- adaptive paths
- optional AI explanation assistant
- collaborative database-design challenges
- cross-subject computing modules
- mobile apps

---

# 12. Definition of done

The MVP is done when:

- a new learner can authenticate
- a clear learning path exists
- lessons can be completed
- at least two quick exercise formats work
- feedback is meaningful
- progress is persisted
- XP/completion is visible
- an ER exercise works
- a SQL exercise works
- the app is responsive and deployed
- source code is clean enough to explain
- seeded content supports a complete demo
- no critical bug blocks the evaluation journey

Everything else is secondary.
