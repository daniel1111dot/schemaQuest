-- Expands "Build your first ER diagram" from one construction exercise to three,
-- each reusing a different relationship type already taught (one-to-many,
-- one-to-one, many-to-many) so the exercise tests transfer across everything
-- covered, not just the many-to-many book_authors scenario. Same choice-exercise
-- shape as every prior migration — see 20260910120000_add_er_modelling_module.sql.

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  ('connect-member-and-loan', 'build-your-first-er-diagram', array['One-to-one', 'One-to-many', 'Many-to-many'], 'One-to-many'),
  ('connect-member-and-card', 'build-your-first-er-diagram', array['One-to-one', 'One-to-many', 'Many-to-many'], 'One-to-one')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
