-- Extends the answer-key schema to support a free-form exercise kind (sql-query),
-- whose valid-answer space is not a small enumerable list the way every prior
-- exercise kind's is. A row with an EMPTY valid_options array means "free-form —
-- accept any well-formed submission, only compare against correct_answer."
-- Every existing row keeps its non-empty valid_options and identical strict behavior.

-- Find and drop the original (unnamed, auto-generated) CHECK constraint dynamically
-- rather than guessing its generated name, since that name isn't part of the SQL we wrote.
do $$
declare
  existing_constraint text;
begin
  select conname into existing_constraint
  from pg_constraint
  where conrelid = 'private.exercise_answers'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%correct_answer%valid_options%';
  if existing_constraint is not null then
    execute format('alter table private.exercise_answers drop constraint %I', existing_constraint);
  end if;
end $$;

alter table private.exercise_answers add constraint exercise_answers_correct_answer_check
  check (array_length(valid_options, 1) is null or correct_answer = any(valid_options));

create or replace function public.learning_apply(
  p_action text,
  p_lesson_id text,
  p_exercise_id text default null,
  p_answer text default null,
  p_request_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  learner uuid := (select auth.uid());
  answer_row private.exercise_answers%rowtype;
  prior public.attempts%rowtype;
begin
  if learner is null then
    raise exception 'Sign in to save account progress.' using errcode = 'P0001';
  end if;
  if p_action not in ('open', 'answer', 'complete') then
    raise exception 'Unknown learning action.' using errcode = '22023';
  end if;

  perform private.assert_lesson_unlocked(learner, p_lesson_id);

  if p_action = 'open' then
    insert into public.user_progress(user_id, lesson_id, status)
    values (learner, p_lesson_id, 'in_progress')
    on conflict (user_id, lesson_id) do update set last_accessed_at = now();
  elsif p_action = 'answer' then
    if p_exercise_id is null or p_answer is null or p_request_id is null then
      raise exception 'An exercise, answer, and request ID are required.' using errcode = '22023';
    end if;

    select * into answer_row from private.exercise_answers
    where exercise_id = p_exercise_id and lesson_id = p_lesson_id;
    if not found then
      raise exception 'Choose one of the available answers.' using errcode = '22023';
    end if;
    if array_length(answer_row.valid_options, 1) is not null and not (p_answer = any(answer_row.valid_options)) then
      raise exception 'Choose one of the available answers.' using errcode = '22023';
    end if;

    select * into prior from public.attempts
    where user_id = learner and request_id = p_request_id;
    if found then
      if prior.lesson_id <> p_lesson_id or prior.exercise_id <> p_exercise_id or prior.answer <> p_answer then
        raise exception 'This submission has already been used.' using errcode = '23505';
      end if;
    else
      insert into public.attempts(request_id, user_id, lesson_id, exercise_id, answer, is_correct)
      values (p_request_id, learner, p_lesson_id, p_exercise_id, p_answer, p_answer = answer_row.correct_answer);
    end if;

    insert into public.user_progress(user_id, lesson_id, status)
    values (learner, p_lesson_id, 'in_progress')
    on conflict (user_id, lesson_id) do update set last_accessed_at = now();
  else
    if exists (
      select 1 from private.exercise_answers ea
      where ea.lesson_id = p_lesson_id
      and not exists (
        select 1 from public.attempts at
        where at.user_id = learner and at.exercise_id = ea.exercise_id and at.is_correct
      )
    ) then
      raise exception 'Answer every question correctly before completing the lesson.' using errcode = 'P0001';
    end if;

    insert into public.user_progress(user_id, lesson_id, status, completed_at)
    values (learner, p_lesson_id, 'complete', now())
    on conflict (user_id, lesson_id) do update
      set status = 'complete',
          completed_at = coalesce(public.user_progress.completed_at, excluded.completed_at),
          last_accessed_at = now();
  end if;

  return public.learning_snapshot();
end;
$$;

comment on function public.learning_apply(text, text, text, text, uuid) is
  'Validates lesson/exercise actions, stores per-exercise attempts, and commits completion idempotently once every exercise in the lesson has a correct attempt. An exercise with an empty valid_options array (e.g. sql-query) skips the membership check and is graded on correct_answer alone.';
