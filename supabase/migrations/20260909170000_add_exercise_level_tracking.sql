-- Move from one exercise per lesson to multiple exercises per lesson.

alter table private.exercise_answers rename to exercise_answers_old;

create table private.exercise_answers (
  exercise_id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  valid_options text[] not null,
  correct_answer text not null,
  check (correct_answer = any(valid_options))
);
create index exercise_answers_lesson_idx on private.exercise_answers(lesson_id);

-- Preserve existing lesson-level answers under their real exercise ids.
insert into private.exercise_answers(exercise_id, lesson_id, valid_options, correct_answer)
select
  case lesson_id
    when 'tables-rows-columns' then 'identify-record'
    when 'choosing-data-types' then 'identify-boolean'
    when 'primary-keys' then 'choose-primary-key'
    when 'foreign-keys' then 'identify-foreign-key'
  end,
  lesson_id, valid_options, correct_answer
from private.exercise_answers_old;

drop table private.exercise_answers_old;

alter table public.attempts add column exercise_id text;
update public.attempts set exercise_id = case lesson_id
  when 'tables-rows-columns' then 'identify-record'
  when 'choosing-data-types' then 'identify-boolean'
  when 'primary-keys' then 'choose-primary-key'
  when 'foreign-keys' then 'identify-foreign-key'
end;
alter table public.attempts alter column exercise_id set not null;
alter table public.attempts add constraint attempts_exercise_fk foreign key (exercise_id) references private.exercise_answers(exercise_id) on delete cascade;

create index attempts_user_exercise_idx on public.attempts(user_id, exercise_id, created_at);

drop function if exists public.learning_apply(text, text, text, uuid);

create or replace function public.learning_snapshot()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'version', 1,
    'completed', coalesce((
      select jsonb_agg(p.lesson_id order by l.position)
      from public.user_progress p join public.lessons l on l.id = p.lesson_id
      where p.user_id = (select auth.uid()) and p.status = 'complete'
    ), '[]'::jsonb),
    'attempts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.request_id::text,
        'lessonId', a.lesson_id,
        'exerciseId', a.exercise_id,
        'answer', a.answer,
        'correct', a.is_correct,
        'createdAt', a.created_at
      ) order by a.created_at, a.id)
      from public.attempts a where a.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'lastLessonId', (
      select p.lesson_id from public.user_progress p
      where p.user_id = (select auth.uid())
      order by p.last_accessed_at desc limit 1
    )
  )
  where (select auth.uid()) is not null;
$$;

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
    if not found or not (p_answer = any(answer_row.valid_options)) then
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

revoke all on function public.learning_apply(text, text, text, text, uuid) from public, anon;
grant execute on function public.learning_apply(text, text, text, text, uuid) to authenticated;

comment on function public.learning_apply(text, text, text, text, uuid) is
  'Validates lesson/exercise actions, stores per-exercise attempts, and commits completion idempotently once every exercise in the lesson has a correct attempt.';
