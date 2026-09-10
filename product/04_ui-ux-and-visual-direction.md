# SchemaQuest — UI/UX & Visual Direction

> Working title: **SchemaQuest**  
> Visual goal: **Playful intelligence** — credible enough for computing education, engaging enough for younger learners, and polished enough to feel like a modern consumer learning product.

---

# 1. Design intent

The product should sit between two extremes:

**Too academic**
- grey
- dense
- dashboard-heavy
- institutional
- feels like Moodle/LMS software

and:

**Too childish**
- excessive cartoons
- toy-like typography
- overly saturated colours
- juvenile metaphors

The intended space is:

> **Modern learning product + playful editorial system + game-like progression**

The attached references point to a strong combined direction:
- generous whitespace and editorial hierarchy
- bold oversized typography
- rounded mobile-friendly card systems
- pastel colour blocking
- restrained black/ink framing
- expressive geometric illustrations
- clear progress visualisation
- dark “focus mode” surfaces for technical activities
- tactile buttons and cards
- selective neon/bright accents rather than a rainbow everywhere

Do **not** recreate any reference screen literally. The goal is to synthesize their strongest patterns into a database-specific visual identity.

---

# 2. Recommended visual concept

## Concept name: “Playful Systems”

Database education is about:
- structure
- relationships
- nodes
- tables
- connections
- patterns

The visual identity should turn these into a design language.

Use:
- rounded rectangles as “tables”
- connecting lines as relationships
- dots/nodes as keys
- small grid motifs
- geometric blocks
- modular card layouts
- subtle data-path diagrams
- playful line illustrations

The interface itself should visually echo database structure.

---

# 3. Design principles

## 3.1 One obvious action per screen
Never make the learner choose between five equal CTAs.

## 3.2 Progress is part of navigation
The learning path is not an analytics report; it is the primary navigation model.

## 3.3 Cards represent chunks of thought
A card should correspond to:
- a module
- a concept
- an activity
- a result
- a reward

Avoid card-inside-card-inside-card clutter.

## 3.4 Use colour semantically
Colour should indicate category/state, not decorate every surface.

## 3.5 Technical screens can shift tone
SQL and ER activities may use darker, more focused workspaces while the main learning interface remains warm/light.

## 3.6 Never rely on colour alone
Completed, locked, correct, incorrect, and current states need icon/text/shape cues.

---

# 4. Visual DNA extracted from the references

## Reference pattern A — Editorial minimalism
Observed in the light desktop references:
- off-white backgrounds
- black/charcoal type
- large headline scale
- generous space
- line-art/geometric visual storytelling
- thin borders
- low visual noise

**Use for**
- landing page
- module introductions
- explanatory lesson screens

---

## Reference pattern B — Bold consumer-learning cards
Observed in mobile course/progress references:
- rounded cards
- large touch targets
- playful pastels
- obvious course/progress indicators
- stacked mobile layouts
- friendly icons

**Use for**
- dashboard
- module cards
- lesson completion
- progress surfaces

---

## Reference pattern C — High-contrast black + neon
Observed in the dark course/dashboard references:
- black/near-black shell
- vibrant yellow, cyan, lime
- bright category cards
- strong contrast
- premium application feel

**Use selectively**
- SQL Lab
- ER Lab
- “challenge mode”
- code/results surfaces

Do not make the entire product dark by default for younger learners unless user testing supports it.

---

## Reference pattern D — Bauhaus/geometric educational art
Observed in the bold geometric reference:
- primary geometry
- black outlines
- editorial poster quality
- colour-block artwork
- visual identity independent of photography

**Strong recommendation**
Use this as a basis for SchemaQuest illustration style.

Instead of generic stock photography, create database-themed geometric artwork:
- tables as grids
- key icons
- linked nodes
- stacked data blocks
- relationship lines
- query cursors
- database cylinders reduced to simple geometry

This gives the product a distinctive identity and avoids visual inconsistency from mixed stock imagery.

---

# 5. Recommended colour system

Use an **off-white base + ink + a controlled set of playful accents**.

## Core neutrals

```text
Canvas / Warm White    #F7F5EF
Surface                #FFFFFF
Ink / Primary Text     #121316
Muted Text             #64666D
Border                 #D9D7CF
Soft Surface           #EFEEE8
```

## Brand primary

```text
Quest Violet           #6657E8
Quest Violet Dark      #5142C8
Quest Violet Soft      #E7E2FF
```

Violet works well because it:
- feels imaginative
- works with both technical and playful themes
- bridges the pastel and high-contrast references
- differentiates the product from common “green education” branding

## Supporting accents

```text
Mint                   #BFE9D5
Sky                    #AED8FF
Sun                    #FFD96A
Coral                  #FF8A70
Lime                   #C9F45A
```

## Functional

```text
Success                #2F9B67
Warning                #C88612
Error                  #D64A4A
Info                    #4B73D1
```

### Colour rule
On most screens, use:
- neutral background
- one primary brand colour
- maximum one secondary accent

Do not display violet, mint, sky, sun, coral, and lime simultaneously except in controlled illustrations or a course-map overview.

---

# 6. Dark “Lab Mode”

For ER/SQL environments:

```text
Lab Background         #111214
Lab Surface            #1B1D20
Lab Surface Raised     #24262B
Lab Border             #393C42
Lab Text               #F5F5F2
Lab Muted              #A8ABB2
Lab Accent             #C9F45A
Lab Secondary          #7DE5DC
```

This mode should communicate:
> “You are now building something.”

It also improves contrast for:
- code editor
- schema canvas
- results table
- active nodes

The transition into Lab Mode can be a deliberate visual moment.

---

# 7. Typography

## Recommended primary font
**DM Sans**, **Manrope**, or **Inter**.

Preferred: **DM Sans**

Why:
- friendly without being childish
- high readability
- strong bold weights
- works well in mobile and desktop UI

### Type scale

Desktop:

```text
Display XL       64–72 / 0.95
Display          48–56 / 1.0
H1               40–44 / 1.1
H2               30–34 / 1.15
H3               22–24 / 1.2
Body Large       18 / 1.5
Body             16 / 1.55
Small            14 / 1.45
Micro            12 / 1.4
```

Mobile:

```text
Hero             40–48
H1               32–36
H2               26–30
H3               20–22
Body             16
Small            14
```

### Typography behaviour

Use:
- large direct headings
- short sentences
- sentence case
- bold keywords
- numeric progress in large type

Avoid:
- tiny dashboard labels
- all-caps paragraphs
- code-like fonts for ordinary UI

### Monospace
Use a dedicated monospace only inside:
- SQL editor
- table/schema examples
- query results
- database field names where helpful

Examples:
- Geist Mono
- JetBrains Mono
- IBM Plex Mono

---

# 8. Shape language

## Cards
- radius: 20–28px
- border: 1–1.5px neutral
- minimal shadow
- ample padding

## Buttons
Primary:
- medium-large
- radius: 14–18px
- high contrast
- short action labels

Examples:
- Start lesson
- Check answer
- Run query
- Continue
- Try again

## Pills
Use for:
- difficulty
- module label
- XP
- status
- concept tags

Do not use pills for every label.

## Icon buttons
Minimum touch target:
- 44×44px

---

# 9. Illustration direction

## Preferred
Custom flat/vector/geometric illustrations.

Visual language:
- thick or medium ink line
- flat fills
- simple geometry
- minimal gradients
- occasional texture/grain
- no overly glossy 3D assets

Database-specific motif ideas:
- linked entity cards
- floating field chips
- key shapes
- data blocks connecting
- query cursor weaving through tables
- rows stacking into a database
- bridges representing JOIN
- maps/paths composed of relationship lines

## Character use
Optional, not essential.

If used:
- one consistent character system
- diverse without tokenism
- simple expressive poses
- use characters to demonstrate learning moments, not as decorative stickers everywhere

---

# 10. Grid and spacing

## Desktop
- max app width: 1280–1440px
- content width: 1120–1240px
- 12-column grid
- 24–32px gutters
- 32–48px major vertical rhythm

## Tablet
- 8-column grid
- 24px gutters

## Mobile
- single-column flow
- 16–20px page padding
- 16–24px card gaps

## Spacing scale

```text
4
8
12
16
20
24
32
40
48
64
80
```

Prefer generous spacing over tiny separators.

---

# 11. App navigation

## Desktop
Recommended:
- slim top bar or left rail
- Home
- Learn
- Practice
- Progress
- Profile

Avoid:
- Courses
- Services
- Pricing
- Community
- Messages
- Calendar

Those patterns belong to general education platforms, not this focused tool.

## Mobile
Bottom navigation:

```text
Home
Learn
Practice
Progress
```

Profile/avatar lives in the top-right.

---

# 12. Landing page direction

The landing page should borrow the clarity of the editorial references but use original database-themed illustration.

## Hero composition

Left:
- small eyebrow
- large statement
- short support copy
- single CTA

Right:
- expressive geometric illustration of linked tables / learning journey

Example copy:

**Learn databases by doing.**

Build tables, connect relationships, write real queries, and level up as you learn.

`Start learning`

Below hero:
- 3 principles, not fake statistics

Example:
- Learn in short missions
- Practice with real database tasks
- Get instant feedback

### Do not
- invent “30K students”
- invent ratings
- display meaningless course counts
- make it look like a commercial MOOC marketplace

---

# 13. Dashboard UX

## Primary question
> “What should I do next?”

### Desktop layout

```text
┌─────────────────────────────────────────────────────────┐
│ Logo     Learn   Practice   Progress          Avatar    │
├─────────────────────────────────────────────────────────┤
│ Good morning, Alex              Level 3      420 XP     │
│                                                         │
│ ┌───────────────────────────┐  ┌──────────────────────┐ │
│ │ CONTINUE                  │  │ TODAY                │ │
│ │ Relationships             │  │ 2 lessons complete   │ │
│ │ Lesson 3 of 5             │  │ +70 XP               │ │
│ │ ███████░░ 72%             │  │ streak: 3            │ │
│ │ [ Continue ]              │  └──────────────────────┘ │
│ └───────────────────────────┘                           │
│                                                         │
│ Your path                                               │
│  ✓ Basics ─ ✓ Tables ─ ● Keys ─ ○ Relationships ...    │
└─────────────────────────────────────────────────────────┘
```

### Mobile
Stack:
1. greeting
2. continue card
3. progress
4. path/module cards
5. recent achievement

Avoid dashboard overload.

---

# 14. Learning path direction

The path should be the emotional centre of the product.

Use a semi-linear map with alternating nodes/cards.

States:

### Complete
- check icon
- reduced emphasis
- visible XP/score

### Current
- brand colour
- small pulse/glow
- strong CTA

### Available
- neutral
- clear title

### Locked
- lower contrast
- lock icon
- prerequisite text

Use connector lines that visually reference database relationships.

The path can subtly look like an ER diagram without literally becoming one.

---

# 15. Lesson screen

## Anatomy

```text
Top: Back       Module 3 · Lesson 2        60%
------------------------------------------------
Title
What is a foreign key?

Learning objective
Understand how one table references another.

[ visual concept card ]

Short explanation

[ example table ]

Quick check / activity

[ Continue ]
```

## Reading behaviour
- line length around 60–75 characters on desktop
- avoid giant uninterrupted text blocks
- pair definitions with examples
- keep lesson navigation sticky where useful

---

# 16. Multiple-choice challenge

Question is the hero.

```text
Progress  3 / 5

Which field would make the best primary key?

┌──────────────────────┐
│ name                 │
└──────────────────────┘

┌──────────────────────┐
│ student_id           │
└──────────────────────┘

┌──────────────────────┐
│ age                  │
└──────────────────────┘

[ Check answer ]
```

After submission:
- selected state
- correct state
- explanation panel slides/fades in
- CTA becomes Continue

Do not reveal correct answer using colour alone.

---

# 17. ER Lab UX

This is one of the hero features.

## Desktop structure

```text
┌────────────────────────────────────────────────────────┐
│ ← Relationships          Challenge 2/3         Help    │
├───────────────────┬────────────────────────────────────┤
│ TASK              │                                    │
│                   │         [ STUDENT ]                │
│ Connect Student   │              │                     │
│ and Course using  │              │                     │
│ the correct       │         [ COURSE ]                 │
│ relationship.     │                                    │
│                   │                                    │
│ Cardinality       │                                    │
│ [1:1] [1:N] [M:N]│                                    │
│                   │                                    │
│ [ Check ]         │                                    │
└───────────────────┴────────────────────────────────────┘
```

### Design
Use Lab Mode dark theme.

Entity node:
- strong title
- compact field list
- PK/FK badges
- clear handles/connectors

Feedback:
- contextual panel, not browser alert
- preserve learner construction after incorrect check

### Mobile
ER modelling is inherently spatial.

For MVP:
- allow landscape/tablet
- on small phones show a simplified relationship activity rather than forcing the full canvas
- do not pretend a complex node editor is equally usable at 360px width

---

# 18. SQL Lab UX

## Layout

```text
┌────────────────────────────────────────────────────────┐
│ SQL Lab · Find students older than 12        2 / 4     │
├──────────────────────────────┬─────────────────────────┤
│ students                     │ Query                   │
│ id  name  age                │                         │
│ 1   Ada   11                 │ SELECT * FROM students │
│ 2   Tom   14                 │ WHERE age > 12;        │
│ 3   Mia   13                 │                         │
│                              │ [ Run query ]           │
├──────────────────────────────┴─────────────────────────┤
│ Results                                                │
│ id   name   age                                        │
│ 2    Tom    14                                         │
│ 3    Mia    13                                         │
└────────────────────────────────────────────────────────┘
```

### Principles
- dataset is visible
- task is always visible
- editor is large enough to type comfortably
- results appear without page navigation
- clear Reset
- error panel teaches, not shames

### Feedback example

**Query works — nice job.**  
`WHERE age > 12` filters the table before the results are returned.

`+20 XP`

---

# 19. Completion screen

Use an emotional reward moment without becoming noisy.

```text
          ✓

Quest complete

You finished:
Relationships

Score        90%
XP earned    +80

You can now build:
ER Diagrams

[ Continue ]
[ Review mistakes ]
```

Motion:
- check draws in
- XP number counts up
- one short burst of shapes/confetti
- duration under ~1 second
- respect reduced-motion preference

---

# 20. Motion system

Purposeful microinteraction, not constant animation.

## Use motion for
- page transition
- selected answer
- feedback reveal
- module unlock
- progress update
- completion celebration
- node connection
- Run Query result reveal

## Timing
- micro: 120–180ms
- component: 180–260ms
- celebration: 500–900ms

## Avoid
- parallax everywhere
- long loaders
- bouncing buttons
- auto-playing decorative motion
- excessive glass blur

---

# 21. Accessibility

Because the audience includes students/children, accessibility is not cosmetic.

Minimum bar:
- WCAG-aware colour contrast
- text at least 16px for normal reading
- visible focus rings
- keyboard navigation
- 44px touch targets
- labels for icon-only controls
- no meaning conveyed only by colour
- reduced-motion support
- error messages attached to the relevant action
- plain language
- avoid time-limited answers in MVP

ER drag/drop should have a fallback or accessible equivalent where practical. At minimum, the core learning outcome should not be impossible without precision dragging.

---

# 22. Responsive strategy

This is a **web app**, not a mobile app.

## Mobile-first content
Good on phones:
- dashboard
- lessons
- MCQ
- progress
- simple matching

## Desktop/tablet enhanced
Better on large screens:
- ER Lab
- SQL Lab
- side-by-side examples

### Rule
Do not shrink desktop layouts to fit phones. Recompose.

Example:
Desktop SQL = dataset + editor side-by-side  
Mobile SQL = task → dataset accordion → editor → results

---

# 23. Design tokens

Suggested starting tokens:

```css
--bg: #F7F5EF;
--surface: #FFFFFF;
--surface-soft: #EFEEE8;
--text: #121316;
--text-muted: #64666D;
--border: #D9D7CF;

--brand: #6657E8;
--brand-strong: #5142C8;
--brand-soft: #E7E2FF;

--mint: #BFE9D5;
--sky: #AED8FF;
--sun: #FFD96A;
--coral: #FF8A70;
--lime: #C9F45A;

--success: #2F9B67;
--warning: #C88612;
--error: #D64A4A;

--radius-sm: 12px;
--radius-md: 18px;
--radius-lg: 24px;
--radius-xl: 32px;
```

These are design-direction values, not immutable brand standards. Validate contrast in implementation.

---

# 24. Component inventory

## Foundation
- AppShell
- Header
- MobileNav
- PageHeader
- Button
- IconButton
- Card
- Badge
- ProgressBar
- ProgressRing
- Modal/Sheet
- Toast

## Learning
- LearningPath
- ModuleNode
- ContinueCard
- LessonHeader
- LessonBlock
- ConceptCallout
- ExampleTable
- DefinitionChip

## Exercise
- QuestionCard
- OptionButton
- MatchingBoard
- FeedbackPanel
- RetryAction
- ScoreSummary

## Technical
- EntityNode
- RelationshipEdge
- ERCanvas
- SQLTaskPanel
- SQLEditor
- DatasetTable
- QueryResults
- ErrorPanel

## Reward
- XPChip
- BadgeCard
- ModuleComplete
- UnlockAnimation

Build these as reusable pieces rather than one-off screens.

---

# 25. UI states that must be designed

For every primary component:

- default
- hover
- focus
- active
- disabled
- loading
- empty
- success
- error

For learning nodes:

- locked
- available
- current
- in progress
- complete

For answers:

- unselected
- selected
- submitted-correct
- submitted-incorrect
- correct-answer-reveal

---

# 26. Microcopy style

Tone:
- concise
- intelligent
- encouraging
- never patronising

Good:
- “Nice — that relationship is one-to-many.”
- “Almost. Look at which side can contain multiple records.”
- “Query works.”
- “You unlocked ER Modelling.”

Avoid:
- “Oopsie!”
- “Amazing!!! Superstar!!!”
- “You failed.”
- overly childish mascot language

For older students, respect matters more than cuteness.

---

# 27. Design anti-patterns

Do not copy the references' generic LMS elements blindly.

Avoid:
- fake student counts
- fake ratings
- tutor avatars unless tutors exist
- schedule/calendar screens without a real requirement
- massive analytics dashboard
- glassmorphism across the entire app
- excessive gradient blobs
- a course marketplace
- stock-photo-heavy UI
- dense enterprise sidebar
- visualising “hours spent” as a primary success metric
- dark mode only
- five competing accent colours on one screen
- rounded cards nested three levels deep

---

# 28. Recommended brand identity direction

If using **SchemaQuest**:

## Logo idea
A simple symbol combining:
- 3 connected database/table nodes
- a path/arrow
- subtle “S” silhouette

Avoid literal database-cylinder logos unless highly abstracted.

## Brand motif
A relationship line that travels through:
- cards
- illustrations
- section dividers
- progress path

## Illustrations
Bauhaus-like geometric systems:
- circle = node/key
- rounded rectangle = table
- line = relationship
- coloured block = data/value

This can create a recognisable system without copying the supplied reference artwork.

---

# 29. Screen priority for design

If time is limited, design/implement in this order:

1. Dashboard + learning path
2. Lesson
3. Question/feedback
4. ER Lab
5. SQL Lab
6. Completion state
7. Auth
8. Landing page
9. Progress/profile

Why:
The first six screens are the actual product. The landing page is presentation.

---

# 30. Final visual direction statement

**SchemaQuest should feel like a premium consumer learning app rather than an institutional LMS: warm off-white surfaces, bold ink typography, rounded modular cards, a restrained violet-led palette, playful geometric database illustrations, highly visible progression, and dark high-focus “Lab Mode” experiences for ER modelling and SQL. The attached references should influence spacing, confidence, card composition, colour blocking, and progress visualisation—but the final product should establish its own database-specific identity through tables, nodes, relationship lines, keys, grids, and query motifs.**

The visual system must support the product's central idea:

> **Learning database concepts should feel like progressing through a system you can see, touch, build, and understand.**
