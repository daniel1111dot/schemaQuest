-- Adds the Relationships and Normalisation modules: six lessons, thirty exercises.
-- Content is drafted in lib/curriculum.ts and source-checked in product/07_content-review-log.md.

insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('one-to-many', 'When one connects to many', 7, 'composite-keys', 20, true),
  ('one-to-one', 'When one connects to exactly one', 8, 'one-to-many', 20, true),
  ('many-to-many', 'When many connect to many', 9, 'one-to-one', 20, true),
  ('why-normalise', 'The trouble with duplicate data', 10, 'many-to-many', 20, true),
  ('first-normal-form', 'First normal form: one value per cell', 11, 'why-normalise', 20, true),
  ('second-third-normal-form', 'Removing partial and indirect dependencies', 12, 'first-normal-form', 20, true)
on conflict (id) do update set
  title = excluded.title,
  position = excluded.position,
  prerequisite_id = excluded.prerequisite_id,
  xp_reward = excluded.xp_reward,
  published = excluded.published;

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  -- When one connects to many
  ('find-the-many-side', 'one-to-many', array['loans-table', 'members-table', 'both-equal'], 'loans-table'),
  ('why-foreign-key-placement', 'one-to-many', array['one-value-per-field', 'members-smaller', 'random-choice'], 'one-value-per-field'),
  ('repeat-detection', 'one-to-many', array['confirms-one-to-many', 'means-duplicate-error', 'means-composite-key'], 'confirms-one-to-many'),
  ('one-book-many-loans', 'one-to-many', array['one-to-many-books', 'one-to-one-books', 'many-to-many-books'], 'one-to-many-books'),
  ('cardinality-language', 'one-to-many', array['correct-sentence', 'reversed-sentence', 'equal-sentence'], 'correct-sentence'),

  -- When one connects to exactly one
  ('why-one-to-one', 'one-to-one', array['unique-fk', 'small-table', 'card-id-primary'], 'unique-fk'),
  ('compare-fk-uniqueness', 'one-to-one', array['shows-relationship-shape', 'shows-error', 'shows-primary-key-change'], 'shows-relationship-shape'),
  ('when-to-split', 'one-to-one', array['optional-data', 'must-split', 'faster-queries-always'], 'optional-data'),
  ('reading-one-to-one', 'one-to-one', array['exactly-one-sentence', 'many-cards-sentence', 'no-connection-sentence'], 'exactly-one-sentence'),
  ('identify-relationship-type', 'one-to-one', array['one-to-one-locker', 'one-to-many-locker', 'many-to-many-locker'], 'one-to-one-locker'),

  -- When many connect to many
  ('why-linking-table', 'many-to-many', array['both-sides-repeat', 'too-many-books', 'authors-have-no-id'], 'both-sides-repeat'),
  ('linking-table-key', 'many-to-many', array['composite-pair', 'book-id-only', 'new-id-column'], 'composite-pair'),
  ('many-to-many-vs-one-to-many', 'many-to-many', array['both-sides-repeat-diff', 'no-difference', 'loans-is-many-to-many'], 'both-sides-repeat-diff'),
  ('trace-many-to-many', 'many-to-many', array['a12-and-a19', 'a12-only', 'a19-only'], 'a12-and-a19'),
  ('identify-many-to-many-scenario', 'many-to-many', array['many-to-many-clubs', 'one-to-many-clubs', 'one-to-one-clubs'], 'many-to-many-clubs'),

  -- The trouble with duplicate data
  ('spot-duplication', 'why-normalise', array['update-anomaly', 'faster-search', 'required-by-sql'], 'update-anomaly'),
  ('insertion-anomaly', 'why-normalise', array['insertion-anomaly-answer', 'too-many-columns', 'no-problem'], 'insertion-anomaly-answer'),
  ('deletion-anomaly', 'why-normalise', array['member-details-lost', 'nothing-lost', 'book-details-lost'], 'member-details-lost'),
  ('why-split-tables', 'why-normalise', array['mixed-facts', 'too-many-rows', 'wrong-data-types'], 'mixed-facts'),
  ('library-schema-benefit', 'why-normalise', array['each-fact-once', 'fewer-rows-total', 'no-foreign-keys-needed'], 'each-fact-once'),

  -- First normal form: one value per cell
  ('identify-1nf-violation', 'first-normal-form', array['multiple-values-one-cell', 'wrong-data-type', 'too-many-rows'], 'multiple-values-one-cell'),
  ('fix-1nf', 'first-normal-form', array['one-author-per-row', 'removes-authors', 'renames-column'], 'one-author-per-row'),
  ('spot-repeating-group', 'first-normal-form', array['repeating-group', 'missing-primary-key', 'wrong-table-name'], 'repeating-group'),
  ('counting-problem', 'first-normal-form', array['requires-parsing', 'not-possible-at-all', 'always-exactly-one'], 'requires-parsing'),
  ('still-1nf-compliant', 'first-normal-form', array['yes-satisfies', 'no-composite-key', 'no-too-few-columns'], 'yes-satisfies'),

  -- Removing partial and indirect dependencies
  ('find-partial-dependency', 'second-third-normal-form', array['depends-on-part-only', 'wrong-data-type-2nf', 'missing-from-table'], 'depends-on-part-only'),
  ('fix-2nf', 'second-third-normal-form', array['move-to-owning-table', 'delete-the-fields', 'add-more-key-columns'], 'move-to-owning-table'),
  ('find-transitive-dependency', 'second-third-normal-form', array['depends-through-member', 'depends-on-nothing', 'primary-key-wrong'], 'depends-through-member'),
  ('fix-3nf', 'second-third-normal-form', array['move-to-members', 'keep-as-is', 'remove-member-id'], 'move-to-members'),
  ('library-schema-check', 'second-third-normal-form', array['directly-depends', 'no-foreign-keys-2nf', 'small-table-2nf'], 'directly-depends')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
