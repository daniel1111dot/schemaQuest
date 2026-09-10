create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.lessons (
  id text primary key,
  title text not null,
  position integer not null unique check (position > 0),
  prerequisite_id text references public.lessons(id),
  xp_reward integer not null default 20 check (xp_reward >= 0),
  published boolean not null default false
);

create table private.exercise_answers (
  lesson_id text primary key references public.lessons(id) on delete cascade,
  valid_options text[] not null,
  correct_answer text not null,
  check (correct_answer = any(valid_options))
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id),
  answer text not null,
  is_correct boolean not null,
  created_at timestamptz not null default now(),
  unique (user_id, request_id)
);

create table public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id),
  status text not null check (status in ('in_progress', 'complete')),
  last_accessed_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, lesson_id),
  check ((status = 'complete') = (completed_at is not null))
);

create index attempts_user_lesson_created_idx on public.attempts(user_id, lesson_id, created_at);
create index progress_user_accessed_idx on public.user_progress(user_id, last_accessed_at desc);

alter table public.profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.attempts enable row level security;
alter table public.user_progress enable row level security;

revoke all on table public.profiles, public.lessons, public.attempts, public.user_progress from anon, authenticated;
grant select, update on table public.profiles to authenticated;
grant select on table public.lessons to authenticated;
grant select on table public.attempts, public.user_progress to authenticated;

create policy "Learners read their profile" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "Learners update their profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Learners read published lessons" on public.lessons for select to authenticated
  using (published);
create policy "Learners read their attempts" on public.attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Learners read their progress" on public.user_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function private.ensure_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60), ''));
  return new;
end;
$$;

create trigger create_profile_after_signup
after insert on auth.users
for each row execute function private.ensure_profile();

create or replace function private.assert_lesson_unlocked(p_user_id uuid, p_lesson_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  prerequisite text;
begin
  select prerequisite_id into prerequisite
  from public.lessons
  where id = p_lesson_id and published;

  if not found then
    raise exception 'This lesson is not available.' using errcode = 'P0001';
  end if;

  if prerequisite is not null and not exists (
    select 1 from public.user_progress
    where user_id = p_user_id and lesson_id = prerequisite and status = 'complete'
  ) then
    raise exception 'Complete the previous lesson first.' using errcode = 'P0001';
  end if;
end;
$$;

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
    if p_answer is null or p_request_id is null then
      raise exception 'An answer and request ID are required.' using errcode = '22023';
    end if;

    select * into answer_row from private.exercise_answers where lesson_id = p_lesson_id;
    if not found or not (p_answer = any(answer_row.valid_options)) then
      raise exception 'Choose one of the available answers.' using errcode = '22023';
    end if;

    select * into prior from public.attempts
    where user_id = learner and request_id = p_request_id;
    if found then
      if prior.lesson_id <> p_lesson_id or prior.answer <> p_answer then
        raise exception 'This submission has already been used.' using errcode = '23505';
      end if;
    else
      insert into public.attempts(request_id, user_id, lesson_id, answer, is_correct)
      values (p_request_id, learner, p_lesson_id, p_answer, p_answer = answer_row.correct_answer);
    end if;

    insert into public.user_progress(user_id, lesson_id, status)
    values (learner, p_lesson_id, 'in_progress')
    on conflict (user_id, lesson_id) do update set last_accessed_at = now();
  else
    if not exists (
      select 1 from public.attempts
      where user_id = learner and lesson_id = p_lesson_id and is_correct
    ) then
      raise exception 'Answer the lesson question correctly before completing it.' using errcode = 'P0001';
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

revoke all on function public.learning_snapshot() from public, anon;
revoke all on function public.learning_apply(text, text, text, uuid) from public, anon;
grant execute on function public.learning_snapshot() to authenticated;
grant execute on function public.learning_apply(text, text, text, uuid) to authenticated;

insert into public.lessons(id, title, position, prerequisite_id, xp_reward, published) values
  ('tables-rows-columns', 'Tables, rows, and columns', 1, null, 20, true),
  ('choosing-data-types', 'Give data the right type', 2, 'tables-rows-columns', 20, true);

insert into private.exercise_answers(lesson_id, valid_options, correct_answer) values
  ('tables-rows-columns', array['record', 'field', 'database'], 'record'),
  ('choosing-data-types', array['text', 'boolean', 'integer'], 'boolean');

comment on function public.learning_apply(text, text, text, uuid) is
  'Validates lesson actions, stores attempts, and commits completion idempotently.';
