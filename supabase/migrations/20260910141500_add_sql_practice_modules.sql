-- Adds SQL Basics and SQL Relationships: two lessons, five sql-query exercises.
-- Each exercise's correct_answer is the canonical result string produced by running
-- its reference query against the seed dataset (see scripts/generate-sql-answers.mjs
-- and lib/curriculum.ts) — never hand-typed. valid_options is empty on every row here,
-- meaning "free-form" per the schema change in 20260910140000_allow_free_form_exercise_answers.sql.

insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('write-your-first-query', 'Write your first query', 15, 'build-your-first-er-diagram', 20, true),
  ('query-related-tables', 'Query related tables', 16, 'write-your-first-query', 20, true)
on conflict (id) do update set
  title = excluded.title,
  position = excluded.position,
  prerequisite_id = excluded.prerequisite_id,
  xp_reward = excluded.xp_reward,
  published = excluded.published;

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  ('select-title-and-year', 'write-your-first-query', array[]::text[], 'A Map of Stars␟2019␞The Hidden Garden␟2023␞The River Journey␟2021'),
  ('where-member-loans', 'write-your-first-query', array[]::text[], 'L502␟2026-09-20␞L503␟2026-09-22'),
  ('order-loans-by-due-date', 'write-your-first-query', array[]::text[], 'L501␟2026-09-18␞L502␟2026-09-20␞L503␟2026-09-22'),
  ('join-loans-and-books', 'query-related-tables', array[]::text[], 'L501␟The River Journey␞L502␟The Hidden Garden␞L503␟A Map of Stars'),
  ('join-and-filter-member', 'query-related-tables', array[]::text[], 'L502␟The Hidden Garden␞L503␟A Map of Stars')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
