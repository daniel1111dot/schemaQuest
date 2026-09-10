# SchemaQuest — User Stories & Learning Journey

> Working title: **SchemaQuest**  
> Product type: Gamified, database-backed web learning application  
> Primary audience: Beginner database learners; recommended initial focus is secondary-school/college learners and first-year computing students.  
> Status: Product delivery guide for MVP

---

## 1. Purpose of this document

This document translates the project brief into concrete user needs, journeys, interaction flows, and acceptance criteria.

The experience must not behave like a traditional course website where students passively read material. Its core loop is:

**Learn → Try → Get feedback → Earn progress → Unlock the next challenge**

The project should demonstrate that database design and development can be learned through short, interactive, motivating activities rather than long blocks of text.

---

## 2. Product assumptions to lock before development

The academic brief specifies a "given demographic of students" but does not define the exact demographic. The product should therefore use the following working assumption unless the project owner/supervisor specifies otherwise:

- Primary MVP audience: **ages 13–18 / beginner computing learners**
- Secondary audience: **first-year undergraduate students with little or no database experience**
- Prior knowledge: basic computer literacy; no SQL required
- Core subject coverage: database basics, tables, keys, relationships, ER modelling, normalisation, and introductory SQL
- Platform: responsive web app, desktop-first for ER/SQL activities but mobile-friendly for lessons and quizzes

### Content-tone rule

Use real database terminology, but explain it in plain English.

Good:

> A primary key is a field that uniquely identifies each record in a table.

Avoid:

> A primary key is a candidate key chosen as the principal identifier under the relational model.

---

## 3. Primary user persona

### The Beginner Learner

**Profile**
- Student learning databases for the first time
- May find database theory abstract or intimidating
- Has a short attention span for passive reading
- Responds well to visual examples, progress indicators, immediate feedback, and clear goals

**Goals**
- Understand database concepts without feeling overwhelmed
- Know what to learn next
- Practice concepts rather than only read about them
- See visible evidence of progress
- Learn from mistakes immediately

**Pain points**
- Long textbook explanations
- Unclear database terminology
- SQL errors with little explanation
- ER diagrams that feel abstract
- Not knowing why an answer is wrong
- Course interfaces that feel like administrative portals rather than learning experiences

**Product promise**

> “I can learn one concept at a time, try it immediately, and always know what to do next.”

---

## 4. Supporting user contexts

### Research participant

A student may use the product during project evaluation.

Needs:
- Minimal onboarding friction
- Clear task instructions
- Predictable navigation
- Feedback after each activity
- A measurable learning path that allows pre/post-test comparison

### Academic demonstrator

The project owner must be able to demonstrate and explain the artefact.

Needs:
- Clear architecture
- Visible database-backed progress
- Explainable learning logic
- A polished end-to-end learner journey
- Reliable demo data
- No fragile or unnecessary features

---

# 5. Experience principles

Every product decision should support at least one of these principles.

### 5.1 Learn by doing
A lesson should quickly lead to an activity.

### 5.2 One idea at a time
Do not overload the learner with multiple new concepts in one screen.

### 5.3 Feedback is part of the lesson
Wrong answers must explain *why* they are wrong.

### 5.4 Progress must feel tangible
Use XP, completion states, module unlocking, scores, and small celebrations.

### 5.5 Challenge should increase gradually
Start with recognition, then classification, then construction, then implementation.

Example:

1. Identify a primary key.
2. Choose a relationship type.
3. Build a relationship in an ER diagram.
4. Query the same relationship with SQL.

### 5.6 The interface should feel like a learning product, not a school portal
Avoid dense tables, administrative dashboards, and enterprise-looking screens.

---

# 6. Core learner journey

## Stage 1 — Entry

**Goal:** Understand what the product is and start quickly.

Flow:

`Landing / welcome → Sign up or continue as demo learner → Dashboard`

The first-time screen should communicate:

- what the learner will learn
- that the experience is interactive
- that progress is saved
- a single clear CTA: **Start learning**

### User stories

**US-001 — Start the product**
> As a new learner, I want to understand what the product teaches so that I know whether it is relevant to me.

**Acceptance criteria**
- Product promise is visible above the fold
- CTA is obvious
- No invented social proof such as “50K students” or fake ratings
- No requirement to browse a course marketplace

**US-002 — Create an account**
> As a learner, I want to create an account so that my progress is saved.

**Acceptance criteria**
- Email/password is sufficient for MVP
- Successful signup redirects to the learning dashboard
- Authentication errors are readable and actionable

---

## Stage 2 — Orientation

**Goal:** Give the learner a clear sense of where they are going.

The learner sees a learning path rather than a generic course catalogue.

Recommended path:

1. Database Basics
2. Tables, Rows & Columns
3. Keys
4. Relationships
5. ER Modelling
6. Normalisation
7. SQL Basics
8. Query Challenges
9. Final Challenge

The MVP does not need all nine fully populated. Five to seven high-quality modules are preferable to many shallow modules.

### User stories

**US-003 — View learning path**
> As a learner, I want to see the full learning path so that I understand my journey.

**Acceptance criteria**
- Completed, active, and locked modules are visually distinct
- Current module is obvious
- Learner can see progress without opening a separate analytics page
- Locked modules explain how to unlock them

**US-004 — Continue where I stopped**
> As a returning learner, I want one clear “Continue learning” action so that I do not need to remember my last lesson.

**Acceptance criteria**
- Dashboard stores last/current lesson
- CTA opens the correct module/lesson
- Completion state survives logout/login

---

## Stage 3 — Micro-learning

**Goal:** Teach one concept in a short, readable format.

Recommended lesson structure:

1. Title + objective
2. Short visual explanation
3. Concrete example
4. One check-for-understanding
5. Continue

Ideal duration: **2–5 minutes per lesson**

### User stories

**US-005 — Understand a concept**
> As a learner, I want database concepts explained with simple examples so that I can understand them before practicing.

**Acceptance criteria**
- Lesson uses short paragraphs
- Key terms can be highlighted
- Visual example is provided when useful
- “What you will learn” is stated
- Lesson has a clear end

---

## Stage 4 — Practice

The product should use reusable exercise engines instead of building bespoke interfaces for every lesson.

### Exercise A — Multiple choice

**US-006**
> As a learner, I want quick concept checks so that I can confirm whether I understand the lesson.

Acceptance:
- Exactly one correct answer where applicable
- Selected state is visible
- Submission produces immediate feedback
- Explanation is shown after submission
- Attempt is recorded

### Exercise B — Matching / classification

**US-007**
> As a learner, I want to match database concepts to examples so that I can recognize them in context.

Examples:
- `student_id → Primary key`
- `course_id → Foreign key`
- `name → Attribute`

Acceptance:
- Interaction works with mouse and keyboard
- Clear correct/incorrect state
- Reset/retry available

### Exercise C — Relationship identification

**US-008**
> As a learner, I want to identify relationship types from realistic scenarios so that cardinality becomes easier to understand.

Example:

> A customer can place many orders. Each order belongs to one customer.

Answer: `One-to-many`

### Exercise D — ER modelling

**US-009**
> As a learner, I want to construct a simple ER model so that I can apply database-design concepts visually.

MVP interaction:
- pre-defined entity cards
- attributes shown inside entities
- connect entities
- choose relationship cardinality
- press **Check**
- receive targeted feedback

Acceptance:
- At least one fully functional ER activity
- Node positioning is interactive
- Connection logic is validated
- Incorrect relationships explain the error
- No requirement to build a full diagramming application

### Exercise E — SQL practice

**US-010**
> As a learner, I want to write and run SQL against a small practice dataset so that I can see the result of my query immediately.

MVP topics:
- SELECT
- FROM
- WHERE
- ORDER BY
- basic JOIN

Acceptance:
- SQL executes only in a sandbox isolated from the application database
- Results display in a simple table
- Syntax/runtime errors are understandable
- Exercise can validate expected output or query intent
- Sample dataset can be reset

---

## Stage 5 — Feedback and recovery

**US-011 — Understand mistakes**
> As a learner, I want an explanation after a wrong answer so that mistakes become part of learning.

Acceptance:
- Never show only “Wrong”
- State the correct concept after submission
- Keep explanation under roughly 2–3 short sentences for normal exercises
- Allow retry where pedagogically useful

Suggested pattern:

**Not quite.**  
A foreign key links one table to another. The field that uniquely identifies each student is the **primary key**.

`Try again`

---

## Stage 6 — Reward

**US-012 — Earn progress**
> As a learner, I want visible rewards for completing learning activities so that progress feels meaningful.

MVP rewards:
- XP
- lesson completion
- module progress
- level/progress bar
- small completion animation
- optional badges

Do not build:
- economy
- shops
- paid tokens
- social ranking systems

### Completion moment

Show:
- lesson/module complete
- score
- XP earned
- one short encouraging message
- **Continue** CTA

---

## Stage 7 — Progress review

**US-013**
> As a learner, I want to see what I have completed and what I should do next.

Dashboard should prioritize:

1. Continue learning
2. Current module
3. Path progress
4. XP / level
5. Recent achievements
6. Practice again

Avoid overwhelming analytics such as hours by platform, tutor schedules, enterprise attendance, or social metrics.

---

# 7. End-to-end happy path

```text
Open product
    ↓
Create account
    ↓
See learning path
    ↓
Start “Database Basics”
    ↓
Read a 2-minute lesson
    ↓
Answer a quick question
    ↓
Receive immediate feedback
    ↓
Earn XP
    ↓
Complete module
    ↓
Unlock “Tables & Keys”
    ↓
Complete relationship exercise
    ↓
Build a simple ER model
    ↓
Run a SQL query
    ↓
See score + progress
    ↓
Return later and continue from same point
```

---

# 8. Error and edge journeys

## Wrong answer
Do not punish heavily. Explain and let the learner recover.

## SQL syntax error
Highlight the error state and show a useful message.

## Failed internet request
Preserve current lesson state where possible and provide retry.

## Locked module
Explain the prerequisite:
> Complete “Tables & Keys” to unlock Relationships.

## Empty/new account
Never show a blank dashboard. Show the first mission.

## Returning learner
Avoid generic home content; surface the next action immediately.

---

# 9. Prioritised user-story backlog

## P0 — Must ship
- Authentication
- Learning dashboard
- Learning path
- Module/lesson reader
- Multiple-choice engine
- Immediate feedback
- Progress persistence
- XP / completion
- One ER challenge
- Basic SQL sandbox
- Responsive layout
- Demo-ready seeded content

## P1 — Ship if stable
- Matching exercise
- Badges
- streak
- richer progress history
- lightweight onboarding
- completion animations

## P2 — Post-MVP
- teacher dashboard
- content authoring CMS
- social features
- leaderboard
- AI tutor
- adaptive difficulty
- classroom management
- notifications
- mobile native app

---

# 10. Definition of a successful learner experience

The MVP is successful when a first-time learner can, without developer guidance:

1. create/login to an account
2. understand the learning path
3. start a lesson
4. complete at least two exercise types
5. receive meaningful feedback
6. complete an ER design task
7. run a basic SQL query
8. see their progress saved
9. know exactly what to learn next

If any of these requires explanation during the demonstration, the UX needs refinement.
