# SchemaQuest — Content Review Log

Created: 2026-09-09

## Review standard

Each lesson should take roughly 5–8 minutes for a beginner and contain one focused concept, a concrete example, a common misconception or boundary, and practice with explanatory feedback. SQL and ER construction lessons may run longer when the task requires it.

“Source verified” means the technical claims were checked against authoritative documentation. It does not replace review by the project’s nominated subject-matter or academic reviewer.

## Source baseline

- [PostgreSQL 18 tutorial: relational database concepts](https://www.postgresql.org/docs/current/tutorial.html)
- [PostgreSQL 17 tutorial: tables, rows, columns, and data types](https://www.postgresql.org/docs/17/tutorial-concepts.html)
- [PostgreSQL 18 data types](https://www.postgresql.org/docs/current/datatype.html)
- [PostgreSQL 18 constraints: primary and foreign keys](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [PostgreSQL 18 comparison functions: IS NULL / IS NOT NULL](https://www.postgresql.org/docs/current/functions-comparison.html)
- Standard relational-model normal-form definitions (1NF/2NF/3NF and the update/insertion/deletion anomalies they address), per Codd's normal forms. These are vendor-independent relational theory rather than PostgreSQL-specific documentation, so no single vendor doc link applies; content review checked the lessons' claims against this standard theory rather than a PostgreSQL manual page.
- [SQLite SELECT statement syntax](https://www.sqlite.org/lang_select.html) and [SQLite JOIN operators](https://www.sqlite.org/syntax/join-operator.html) — the SQL Basics and SQL Relationships lessons target SQLite specifically (the practice sandbox runs `sql.js`, SQLite compiled to WASM), not PostgreSQL. The SELECT/FROM/WHERE/ORDER BY/JOIN surface taught is standard core SQL with identical behavior in both engines, so this is a difference in which manual was checked, not a difference in what's taught.

## Reviewed lessons

| Lesson | Module | Duration | Source verification | Internal content review | External subject review |
| --- | --- | ---: | --- | --- | --- |
| Tables, rows, and columns | Database Basics & Tables | 7 min | Verified against PostgreSQL table and relational concepts | Complete | Pending |
| Give data the right type | Database Basics & Tables | 7 min | Verified against PostgreSQL column/data-type concepts | Complete | Pending |
| Handling missing information | Database Basics & Tables | 6 min | Verified against PostgreSQL null/comparison semantics | Complete | Pending |
| Identify every record | Keys | 8 min | Verified against PostgreSQL primary-key constraints | Complete | Pending |
| Connect related records | Keys | 8 min | Verified against PostgreSQL foreign-key constraints | Complete | Pending |
| One key, more than one column | Keys | 7 min | Verified against PostgreSQL multi-column primary-key constraints | Complete | Pending |
| When one connects to many | Relationships | 7 min | Verified against PostgreSQL foreign-key/referential-integrity concepts | Complete | Pending |
| When one connects to exactly one | Relationships | 6 min | Verified against PostgreSQL unique-constraint concepts | Complete | Pending |
| When many connect to many | Relationships | 8 min | Verified against PostgreSQL composite primary-key concepts | Complete | Pending |
| The trouble with duplicate data | Normalisation | 7 min | Verified against standard relational-model anomaly definitions (update/insertion/deletion) | Complete | Pending |
| First normal form: one value per cell | Normalisation | 6 min | Verified against the standard definition of first normal form | Complete | Pending |
| Removing partial and indirect dependencies | Normalisation | 8 min | Verified against the standard definitions of second and third normal form | Complete | Pending |
| Entities, attributes, and diagrams | ER Modelling | 6 min | Verified against standard entity-relationship diagram conventions (entities, attributes, relationship lines) — vendor-independent notation, not PostgreSQL-specific | Complete | Pending |
| Build your first ER diagram | ER Modelling | 11 min | Reuses cardinalities already verified for the Relationships module (one-to-many, one-to-one, many-to-many); no new technical claim introduced | Complete | Pending |
| Write your first query | SQL Basics | 10 min | Verified against SQLite SELECT statement syntax | Complete | Pending |
| Query related tables | SQL Relationships | 9 min | Verified against SQLite JOIN operator syntax | Complete | Pending |

## Content decisions

- The library schema remains consistent across modules: `books`, `members`, `loans`, `book_authors` (introduced for composite keys, then named as a many-to-many linking table in Relationships), plus `membership_cards` for one-to-one and flattened `loan_records` / `loan_items` / `loan_history` examples used only to illustrate normalisation problems, not as ongoing course tables.
- Beginner copy uses “row/record” and “column/field” together before later lessons become stricter about SQL terminology.
- Primary-key teaching includes uniqueness, non-null values, stable identifiers, and the possibility of a multi-column key without introducing candidate-key theory yet.
- Foreign-key teaching says a present foreign-key value must match a referenced record. Nullability and referential actions are deferred until learners have the base relationship model.
- Null is taught as "unknown," distinct from zero, an empty value, or an error, and framed through `IS NULL` rather than `= NULL`, ahead of the primary-key non-null rule.
- Composite keys are introduced narrowly, as a key spanning two columns, without yet naming many-to-many relationships or junction-table theory — that belongs to the Relationships module.
- Each lesson now carries five exercises rather than one or two, so a lesson's check step is a short practice set rather than a single question, except a lesson whose sole focus is a longer construction/query task — "Build your first ER diagram" (three construction exercises) and the two SQL lessons (three and two query challenges respectively) — matching this doc's own allowance that ER/SQL lessons may run longer and hold fewer, richer exercises. Each MCQ answer option keeps misconception-specific feedback plus a concise rule recap.
- ER Modelling deliberately does not introduce new domain facts: its three construction exercises reuse the exact one-to-many, one-to-one, and many-to-many relationships already taught in the Keys and Relationships modules, so the exercise tests transferring understood relationships into diagram form.
- SQL Basics and SQL Relationships likewise introduce no new domain facts — every query challenge runs against the same `books`/`members`/`loans` rows already familiar from every earlier module, so the exercise tests writing SQL for something already understood conceptually, not learning new data.
- Every SQL exercise's expected result is computed by `scripts/generate-sql-answers.mjs`, which actually runs the reference query against the seed dataset rather than a hand-typed expected value — this is the same "generate, don't hand-type" discipline used for the matching exercises' permutation lists earlier in the project.

## Content depth for future modules

The full seven-module curriculum from the original roadmap (`02_product-roadmap.md`) is now built: Database Basics & Tables, Keys, Relationships, Normalisation, ER Modelling, SQL Basics, and SQL Relationships. Any future module should apply the same standard used throughout:

- Five exercises per lesson, each with misconception-specific per-option feedback, unless the lesson's value is one or more longer construction/query tasks instead (as with ER construction and SQL practice).
- Full source verification against an authoritative reference (or standard relational/SQL theory where no single vendor doc applies) before a lesson is marked reviewed.
- Continue the `books` / `members` / `loans` / `book_authors` library schema, extending it only as far as each new concept requires.
- Generate any computed expected answer (permutations, query results, and so on) from a script that actually derives it, never hand-type it.

## Next content review

All sixteen lessons across all seven modules are drafted and source-verified. External subject review is still pending for all sixteen. The remaining work is evaluation readiness (Milestone 5 in `05_delivery-backlog.md`): the formal browser/accessibility matrix, and dedicated screen-reader/keyboard-only passes on the ER canvas and the SQL editor specifically, since neither has had one yet.
