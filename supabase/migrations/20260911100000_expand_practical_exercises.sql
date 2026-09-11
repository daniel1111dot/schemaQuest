-- Brings every hands-on lesson to four substantial exercises while keeping the
-- ordinary lesson ceiling at five or six short checks. SQL answers are generated
-- by scripts/generate-sql-answers.mjs against lib/sql-sandbox-schema.ts.

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  ('connect-book-and-loan', 'build-your-first-er-diagram', array['One-to-one', 'One-to-many', 'Many-to-many'], 'One-to-many'),
  ('filter-and-order-member-loans', 'write-your-first-query', array[]::text[], 'L503␟2026-09-22␞L502␟2026-09-20'),
  ('join-loans-and-members', 'query-related-tables', array[]::text[], 'L501␟Sam Chen␞L502␟Ada Okafor␞L503␟Ada Okafor'),
  ('join-three-tables', 'query-related-tables', array[]::text[], 'L501␟Sam Chen␟The River Journey␞L502␟Ada Okafor␟The Hidden Garden␞L503␟Ada Okafor␟A Map of Stars')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
