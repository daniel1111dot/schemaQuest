-- Deepen the two live modules: two new lessons, and every lesson raised to five exercises.
-- Content is drafted in lib/curriculum.ts and source-checked in product/07_content-review-log.md.

-- Shift positions first, keeping existing prerequisite_id values valid throughout.
update public.lessons set position = 5 where id = 'foreign-keys';
update public.lessons set position = 4 where id = 'primary-keys';

insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('null-values', 'Handling missing information', 3, 'choosing-data-types', 20, true),
  ('composite-keys', 'One key, more than one column', 6, 'foreign-keys', 20, true)
on conflict (id) do update set
  title = excluded.title,
  position = excluded.position,
  prerequisite_id = excluded.prerequisite_id,
  xp_reward = excluded.xp_reward,
  published = excluded.published;

-- Re-point primary-keys now that null-values exists.
update public.lessons set prerequisite_id = 'null-values' where id = 'primary-keys';

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  -- Tables, rows, and columns
  ('identify-column', 'tables-rows-columns', array['year-column', 'book-row', 'database'], 'year-column'),
  ('identify-table', 'tables-rows-columns', array['named-structure', 'one-book', 'the-database'], 'named-structure'),
  ('row-count-varies', 'tables-rows-columns', array['more-rows', 'more-columns', 'new-table'], 'more-rows'),
  ('cell-vs-row', 'tables-rows-columns', array['one-field-value', 'whole-row', 'whole-column'], 'one-field-value'),

  -- Give data the right type
  ('identify-date', 'choosing-data-types', array['date', 'integer', 'boolean'], 'date'),
  ('identify-text', 'choosing-data-types', array['text-type', 'integer-type', 'boolean-type'], 'text-type'),
  ('phone-number-type', 'choosing-data-types', array['text-phone', 'integer-phone', 'boolean-phone'], 'text-phone'),
  ('type-and-required', 'choosing-data-types', array['separate-decisions', 'type-forces-required', 'no-null-ever'], 'separate-decisions'),

  -- Handling missing information (new lesson)
  ('meaning-of-null', 'null-values', array['not-yet-returned', 'zero-days', 'error'], 'not-yet-returned'),
  ('null-vs-empty-string', 'null-values', array['different-meaning', 'same-thing', 'null-is-invalid'], 'different-meaning'),
  ('comparing-null', 'null-values', array['is-null', 'equals-null', 'equals-empty'], 'is-null'),
  ('not-null-rule', 'null-values', array['must-identify', 'saves-space', 'sorting'], 'must-identify'),
  ('zero-vs-null', 'null-values', array['zero', 'null-choice', 'text-choice'], 'zero'),

  -- Identify every record
  ('primary-key-rules', 'primary-keys', array['unique-not-null', 'sorted-numeric', 'readable-changeable'], 'unique-not-null'),
  ('why-not-name', 'primary-keys', array['duplicate-key', 'wrong-type', 'too-long'], 'duplicate-key'),
  ('stability-matters', 'primary-keys', array['avoid-update-work', 'faster-storage', 'looks-neater'], 'avoid-update-work'),
  ('other-unique-fields', 'primary-keys', array['not-automatically', 'yes-any-unique', 'replaces-member-id'], 'not-automatically'),

  -- Connect related records
  ('referential-integrity', 'foreign-keys', array['reject', 'create-member', 'ignore'], 'reject'),
  ('two-foreign-keys', 'foreign-keys', array['two-references', 'same-reference', 'primary-keys-too'], 'two-references'),
  ('repeating-foreign-key', 'foreign-keys', array['repeats-ok', 'must-be-unique', 'creates-new-member'], 'repeats-ok'),
  ('loan-key-roles', 'foreign-keys', array['different-roles', 'same-role', 'foreign-only'], 'different-roles'),

  -- One key, more than one column (new lesson)
  ('why-not-single-column', 'composite-keys', array['repeats', 'wrong-type', 'too-short'], 'repeats'),
  ('identify-composite-key', 'composite-keys', array['pair', 'book-only', 'author-only'], 'pair'),
  ('composite-key-rules', 'composite-keys', array['still-not-null', 'one-column-enough', 'can-repeat-pair'], 'still-not-null'),
  ('foreign-and-composite', 'composite-keys', array['foreign-key-role', 'unrelated', 'replaces-title'], 'foreign-key-role'),
  ('how-many-primary-keys', 'composite-keys', array['one', 'two', 'none'], 'one')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
