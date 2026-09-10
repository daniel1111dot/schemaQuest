insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('primary-keys', 'Identify every record', 3, 'choosing-data-types', 20, true),
  ('foreign-keys', 'Connect related records', 4, 'primary-keys', 20, true)
on conflict (id) do update set
  title = excluded.title,
  position = excluded.position,
  prerequisite_id = excluded.prerequisite_id,
  xp_reward = excluded.xp_reward,
  published = excluded.published;

insert into private.exercise_answers(lesson_id, valid_options, correct_answer) values
  ('primary-keys', array['member-id', 'name', 'year-group'], 'member-id'),
  ('foreign-keys', array['loan-id', 'member-id', 'due-date'], 'member-id')
on conflict (lesson_id) do update set
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
