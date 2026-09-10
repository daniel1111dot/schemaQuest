# SchemaQuest — Core Idea & Product Summary

> Working title: **SchemaQuest**  
> One-line concept: **A gamified web app that teaches database design and SQL through short lessons, interactive challenges, immediate feedback, and visible progression.**

---

# 1. Executive summary

SchemaQuest transforms database education from a passive, theory-heavy experience into an interactive learning journey.

Instead of reading a long chapter about keys, relationships, ER models, normalisation, and SQL, the learner progresses through short modules and immediately applies each concept.

The core experience is inspired by the **clarity and progression of Duolingo**, but the learning activities are specific to database education:

- quick concept checks
- relationship identification
- matching/classification
- visual ER modelling
- SQL practice
- automated feedback
- XP and progression

The purpose is not to recreate a generic learning-management system. The product should be a **single-subject interactive teaching artefact** that proves learners can engage directly with database concepts and receive meaningful feedback.

---

# 2. Problem

Database concepts are often presented abstractly.

A beginner may be told what a:
- primary key
- foreign key
- relationship
- entity
- normal form
- SQL JOIN

is before they have a useful mental model for it.

Traditional material can create three problems:

1. **High abstraction** — students struggle to connect theory to real structures.
2. **Low feedback** — learners often discover errors much later.
3. **Weak motivation** — progress through chapters is less tangible than progress through challenges.

---

# 3. Product opportunity

Build an educational experience around one simple idea:

> **Every concept should quickly become an action.**

Examples:

**Learn**  
“A primary key uniquely identifies a record.”

**Do**  
“Choose the best primary key for this Student table.”

---

**Learn**  
“A customer can place many orders.”

**Do**  
“Connect Customer and Order and select the correct relationship.”

---

**Learn**  
“JOIN combines related data.”

**Do**
```sql
SELECT customers.name, orders.id
FROM customers
JOIN orders
ON customers.id = orders.customer_id;
```

The product therefore moves learners from:

**Recognition → Understanding → Construction → Application**

---

# 4. North star

## Product north star

**Learn databases by doing, not reading.**

## Experience promise

> “I always know what to learn next, I can immediately try what I just learned, and mistakes help me understand the concept.”

---

# 5. Target audience

The source project refers to a “given demographic of students” without fixing a precise age group. The MVP therefore requires a formal demographic decision before content is finalised.

### Recommended MVP positioning

**Beginner computing learners aged approximately 13–18**, with the UI mature enough that it can also be used by early undergraduate students.

Why this is a useful middle ground:
- playful enough to support younger learners
- not childish
- capable of presenting real technical vocabulary
- appropriate for ER modelling and introductory SQL
- compatible with the gamified learning-path concept

### If the audience becomes younger than 13
Adjust:
- simpler vocabulary
- more visual storytelling
- less SQL
- larger UI controls
- shorter lesson text

### If the audience becomes university-only
Adjust:
- reduce decorative gamification
- deepen normalisation
- more realistic schemas
- richer SQL exercises
- more analytical feedback

---

# 6. Product principles

## 6.1 Action over consumption
Do not let learners read for 15 minutes before interaction.

## 6.2 Immediate, explanatory feedback
The feedback layer is a teaching mechanism, not merely correctness validation.

## 6.3 Small wins
Modules should feel achievable.

## 6.4 Visible progression
Progress should be obvious on every major screen.

## 6.5 Real terminology, simple language
Never “baby talk” to learners.

## 6.6 Consistent interaction patterns
Reuse exercise engines so the learner learns the interface once.

## 6.7 Purposeful gamification
XP and rewards should reinforce learning, not distract from it.

---

# 7. Core product loop

```text
Choose next lesson
      ↓
Learn one concept
      ↓
Try a short activity
      ↓
Receive feedback
      ↓
Retry or continue
      ↓
Earn XP / progress
      ↓
Unlock next lesson
```

The loop should usually take **2–6 minutes**.

---

# 8. Core modules

Recommended first curriculum:

## Module 1 — Database Basics
- What is a database?
- Database vs spreadsheet
- DBMS
- relational database idea

## Module 2 — Tables & Data
- tables
- rows/records
- columns/fields
- data types

## Module 3 — Keys
- primary keys
- candidate key concept if appropriate
- foreign keys
- uniqueness

## Module 4 — Relationships
- one-to-one
- one-to-many
- many-to-many
- linking tables

## Module 5 — ER Modelling
- entities
- attributes
- relationships
- cardinality
- simple construction task

## Module 6 — Normalisation
- why duplication is a problem
- 1NF
- 2NF
- 3NF at an introductory level

## Module 7 — SQL Basics
- SELECT
- FROM
- WHERE
- ORDER BY

## Module 8 — SQL Relationships
- JOIN
- querying related tables

For the nine-day MVP, five to seven modules can be fully seeded while the rest remain clearly marked as future curriculum.

---

# 9. MVP feature model

## Student account
Purpose: save progress.

## Learning dashboard
Purpose: answer “What should I do next?”

## Learning path
Purpose: show the curriculum as a journey.

## Lesson engine
Purpose: deliver short, structured teaching.

## Quiz engine
Purpose: support fast concept checks.

## ER challenge
Purpose: prove visual application of database-design knowledge.

## SQL lab
Purpose: prove practical query skills.

## Progress engine
Purpose: store attempts, completion, XP, and next lesson.

## Feedback engine
Purpose: make errors educational.

---

# 10. Key screens

1. Landing / Welcome
2. Sign up / Login
3. Learner Dashboard
4. Learning Path
5. Module Overview
6. Lesson
7. Quiz / Quick Challenge
8. ER Lab
9. SQL Lab
10. Lesson Complete / Results
11. Progress / Profile

The dashboard and learning path may be combined in the MVP.

---

# 11. What the product is not

SchemaQuest is **not**:

- a full LMS
- a course marketplace
- a school administration system
- a Zoom/teacher scheduling platform
- a social network
- a general-purpose coding IDE
- a professional database modelling suite
- a full SQL judge platform
- an AI tutoring product
- a multiplayer game

These distinctions protect the nine-day schedule and keep the artefact aligned with the educational objective.

---

# 12. Gamification model

Use the smallest set that creates meaningful motivation.

### XP
Earned for:
- finishing lessons
- correct exercises
- module completion

### Module progression
States:
- locked
- available
- in progress
- complete

### Level / progress bar
A simple cumulative expression of learner activity.

### Badges
Optional MVP:
- First Query
- Key Keeper
- Relationship Builder
- Schema Starter

### Celebration
Small motion/confetti/check animation after significant completion.

### Avoid
- currencies
- loot
- random rewards
- punitive hearts/lives
- public ranking for children
- manipulative streak pressure

---

# 13. Recommended data model

```text
profiles
--------
id
display_name
email
xp
level
created_at

modules
-------
id
slug
title
description
sequence
difficulty

lessons
-------
id
module_id
title
objective
content
sequence
xp_reward

exercises
---------
id
lesson_id
type
prompt
configuration
xp_reward

attempts
--------
id
user_id
exercise_id
answer
is_correct
score
created_at

user_progress
-------------
id
user_id
lesson_id
status
best_score
completed_at
last_accessed_at
```

Optional:

```text
achievements
user_achievements
```

---

# 14. Recommended architecture

```text
┌───────────────────────────────────┐
│          Next.js Web App          │
│                                   │
│ Dashboard  Lessons  ER Lab SQL Lab│
└─────────────────┬─────────────────┘
                  │
                  ▼
┌───────────────────────────────────┐
│        Supabase / PostgreSQL      │
│ Auth + Content + Attempts + XP    │
└───────────────────────────────────┘

┌───────────────────────────────────┐
│      Isolated SQL Sandbox         │
│ Practice datasets + query runner  │
└───────────────────────────────────┘
```

### Recommended stack
- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Supabase / PostgreSQL
- React Flow
- SQLite-compatible isolated SQL sandbox
- Vercel

---

# 15. Success criteria

For the artefact:
- full learner flow is demonstrable
- progress is database-backed
- feedback is immediate
- at least one authentic ER task exists
- at least one authentic SQL task exists
- UI is usable without developer explanation
- source code is explainable
- product is stable enough for evaluation

For the learner:
- knows what to do next
- understands why answers are right/wrong
- can see progress
- can complete a database-design activity
- can run a query and see results

For evaluation:
- learner interactions are clear enough to observe
- tasks can be repeated across participants
- pre/post concepts map to actual product lessons
- core flows are stable before testing

---

# 16. Product name directions

> These are creative working-name suggestions only. Domain, trademark, app-store, and company-name availability have **not** been checked.

## Recommended shortlist

### 1. SchemaQuest — strongest overall
**Why it works**
- directly tied to database design
- “Quest” reinforces progression/game mechanics
- sounds educational without sounding childish
- supports naming conventions such as “Quest complete” and “Next quest”

Potential tagline:
**Build the schema. Master the data.**

### 2. QueryQuest
**Why it works**
- very memorable
- immediately suggests coding + game progression
- excellent if SQL becomes the strongest part of the product

Weakness:
- slightly under-represents ER/database-design learning

Tagline:
**Learn it. Query it. Level up.**

### 3. DataTrail
**Why it works**
- naturally fits a learning-path UI
- beginner-friendly vocabulary
- broad enough to grow beyond databases

Tagline:
**Follow the path from data to database.**

### 4. DBloom
**Why it works**
- “database + bloom”
- growth/learning metaphor
- friendly for younger learners
- visually distinctive branding potential

Tagline:
**Grow your database skills.**

### 5. Relate
**Why it works**
- references relational databases
- concise, mature, brandable
- can support relationship-focused visual identity

Weakness:
- concept may not be obvious without a tagline

Tagline:
**See how data connects.**

## Additional ideas

- SchemaSprint
- QueryPath
- DataSteps
- TableQuest
- Joinery
- KeyPath
- DataArc
- SchemaLab
- QueryLab
- DataCraft
- RelationLab
- DataHop

## Naming recommendation

Use **SchemaQuest** as the internal working name for the build.

If the product needs a friendlier name for younger children, test **DBloom** or **DataTrail**.

If SQL becomes the hero feature, test **QueryQuest**.

---

# 17. Brand-language ideas

If using SchemaQuest:

### Module
**Quest**

### Lesson
**Mission** or **Lesson**

### Exercise
**Challenge**

### ER environment
**Schema Lab**

### SQL environment
**Query Lab**

### Completion
**Quest Complete**

### XP
Keep “XP”; it is familiar and concise.

Avoid renaming every ordinary concept. Database terminology is already new to the learner; the interface should not add unnecessary vocabulary.

---

# 18. Final product statement

**SchemaQuest is an interactive, gamified database-learning web application for beginner students. It teaches database design and SQL through short explanations, visual challenges, ER modelling, sandboxed query practice, immediate feedback, and persistent progression. The MVP is intentionally narrow: rather than behaving like a traditional LMS, it focuses on one complete learning loop that is engaging, academically defensible, database-backed, and realistic to build and evaluate within the project timeline.**
