-- Adds the ER Modelling module: a recognition lesson plus a construction lesson.
-- The construction exercise is stored exactly like a choice exercise — its single
-- gradable value is the chosen cardinality, so no schema change is needed; see
-- lib/curriculum.ts's ErConstructionExercise and product/05_delivery-backlog.md.

insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('entities-and-attributes', 'Entities, attributes, and diagrams', 13, 'second-third-normal-form', 20, true),
  ('build-your-first-er-diagram', 'Build your first ER diagram', 14, 'entities-and-attributes', 20, true)
on conflict (id) do update set
  title = excluded.title,
  position = excluded.position,
  prerequisite_id = excluded.prerequisite_id,
  xp_reward = excluded.xp_reward,
  published = excluded.published;

insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer) values
  ('entity-represents-what', 'entities-and-attributes', array['whole-entity', 'one-book', 'the-database'], 'whole-entity'),
  ('attribute-in-diagram', 'entities-and-attributes', array['a-field', 'a-relationship', 'another-entity'], 'a-field'),
  ('reading-attribute-list', 'entities-and-attributes', array['its-attributes', 'three-records', 'three-entities'], 'its-attributes'),
  ('line-meaning', 'entities-and-attributes', array['a-relationship-line', 'a-shared-attribute', 'a-merge'], 'a-relationship-line'),
  ('cardinality-carries-over', 'entities-and-attributes', array['same-meaning', 'new-diagram-rule', 'exact-count'], 'same-meaning'),
  ('connect-book-and-author', 'build-your-first-er-diagram', array['One-to-one', 'One-to-many', 'Many-to-many'], 'Many-to-many')
on conflict (exercise_id) do update set
  lesson_id = excluded.lesson_id,
  valid_options = excluded.valid_options,
  correct_answer = excluded.correct_answer;
