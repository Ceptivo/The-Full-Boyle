-- The Full Boyle — Phase 1 schema
-- Two-person couple app: auth, couple auto-linking, and the six Daily
-- Connection features (gratitude jar, brag board, private compliments,
-- mood check-in, ask me anything, read my mind).

-- ============================================================
-- Couples & profiles
-- ============================================================

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  couple_id uuid not null references public.couples (id) on delete cascade,
  partner_slot smallint not null check (partner_slot in (1, 2)),
  display_name text not null,
  created_at timestamptz not null default now(),
  unique (couple_id, partner_slot)
);

-- Returns the couple_id for the currently authenticated user. security
-- definer so it can read profiles without recursing through this table's
-- own RLS policies — every other table's policies key off this.
create or replace function public.current_couple_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select couple_id from public.profiles where id = auth.uid();
$$;

-- Auto-links the only two accounts this app will ever have. First signup
-- creates the couple and takes slot 1; second signup joins it as slot 2;
-- any further signup is rejected. This is the app's entire "invite" flow.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_count int;
  target_couple_id uuid;
  target_slot smallint;
begin
  select count(*) into existing_count from public.profiles;

  if existing_count >= 2 then
    raise exception 'The Full Boyle is a private app for two — both accounts are already taken.';
  end if;

  if existing_count = 0 then
    insert into public.couples default values returning id into target_couple_id;
    target_slot := 1;
  else
    select couple_id into target_couple_id from public.profiles limit 1;
    target_slot := 2;
  end if;

  insert into public.profiles (id, couple_id, partner_slot, display_name)
  values (
    new.id,
    target_couple_id,
    target_slot,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the (signed-out) signup page check remaining slots without exposing
-- any profile data — used to show "both accounts are taken" up front
-- instead of only after a failed signup attempt.
create or replace function public.signup_slots_remaining()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select greatest(0, 2 - (select count(*) from public.profiles)::int);
$$;

grant execute on function public.signup_slots_remaining() to anon, authenticated;

alter table public.couples enable row level security;
alter table public.profiles enable row level security;

create policy "couple members can view their couple"
  on public.couples for select
  using (id = public.current_couple_id());

create policy "couple members can view each other's profile"
  on public.profiles for select
  using (couple_id = public.current_couple_id());

create policy "a user can update their own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================
-- Gratitude Jar
-- ============================================================

create table public.gratitude_entries (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create index gratitude_entries_couple_created_idx
  on public.gratitude_entries (couple_id, created_at desc);

alter table public.gratitude_entries enable row level security;

create policy "couple can view gratitude entries"
  on public.gratitude_entries for select
  using (couple_id = public.current_couple_id());

create policy "couple can add gratitude entries"
  on public.gratitude_entries for insert
  with check (couple_id = public.current_couple_id() and author_id = auth.uid());

-- ============================================================
-- Brag Board
-- ============================================================

create type public.brag_category as enum ('work', 'personal', 'fitness', 'other');

create table public.brag_posts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.profiles (id) on delete cascade,
  category public.brag_category not null default 'personal',
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create index brag_posts_couple_created_idx
  on public.brag_posts (couple_id, created_at desc);

create table public.brag_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.brag_posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

alter table public.brag_posts enable row level security;
alter table public.brag_reactions enable row level security;

create policy "couple can view brag posts"
  on public.brag_posts for select
  using (couple_id = public.current_couple_id());

create policy "couple can add brag posts"
  on public.brag_posts for insert
  with check (couple_id = public.current_couple_id() and author_id = auth.uid());

create policy "couple can view brag reactions"
  on public.brag_reactions for select
  using (
    exists (
      select 1 from public.brag_posts p
      where p.id = post_id and p.couple_id = public.current_couple_id()
    )
  );

create policy "couple can add own brag reaction"
  on public.brag_reactions for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.brag_posts p
      where p.id = post_id and p.couple_id = public.current_couple_id()
    )
  );

create policy "a user can update their own brag reaction"
  on public.brag_reactions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "a user can remove their own brag reaction"
  on public.brag_reactions for delete
  using (user_id = auth.uid());

-- ============================================================
-- Private Compliments Inbox
-- ============================================================

create table public.compliments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  unlock_at timestamptz not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id)
);

create index compliments_recipient_unlock_idx
  on public.compliments (recipient_id, unlock_at);

alter table public.compliments enable row level security;

-- Two permissive SELECT policies OR together: a compliment is visible to
-- its sender at any time, and to its recipient only once unlocked.
create policy "sender can view their sent compliments"
  on public.compliments for select
  using (sender_id = auth.uid());

create policy "recipient can view unlocked compliments"
  on public.compliments for select
  using (recipient_id = auth.uid() and unlock_at <= now());

create policy "couple can send a compliment"
  on public.compliments for insert
  with check (
    couple_id = public.current_couple_id()
    and sender_id = auth.uid()
    and recipient_id in (select id from public.profiles where couple_id = public.current_couple_id())
  );

create policy "recipient can mark an unlocked compliment read"
  on public.compliments for update
  using (recipient_id = auth.uid() and unlock_at <= now())
  with check (recipient_id = auth.uid());

-- ============================================================
-- Mood Check-in
-- ============================================================

create table public.mood_checkins (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  mood_score smallint not null check (mood_score between 1 and 10),
  emoji text not null,
  checkin_date date not null,
  created_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create index mood_checkins_couple_date_idx
  on public.mood_checkins (couple_id, checkin_date desc);

alter table public.mood_checkins enable row level security;

create policy "couple can view mood checkins"
  on public.mood_checkins for select
  using (couple_id = public.current_couple_id());

create policy "a user can add their own mood checkin"
  on public.mood_checkins for insert
  with check (couple_id = public.current_couple_id() and user_id = auth.uid());

-- ============================================================
-- Ask Me Anything
-- ============================================================

create table public.ama_questions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  category text not null,
  tone text not null check (tone in ('light', 'deep'))
);

create table public.ama_daily (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  question_id uuid not null references public.ama_questions (id),
  checkin_date date not null,
  created_at timestamptz not null default now(),
  unique (couple_id, checkin_date)
);

create table public.ama_answers (
  id uuid primary key default gen_random_uuid(),
  daily_id uuid not null references public.ama_daily (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  answer_text text not null check (char_length(trim(answer_text)) > 0),
  created_at timestamptz not null default now(),
  unique (daily_id, user_id)
);

create index ama_daily_couple_date_idx on public.ama_daily (couple_id, checkin_date desc);

alter table public.ama_questions enable row level security;
alter table public.ama_daily enable row level security;
alter table public.ama_answers enable row level security;

create policy "authenticated users can read the question bank"
  on public.ama_questions for select
  to authenticated
  using (true);

create policy "couple can view their daily questions"
  on public.ama_daily for select
  using (couple_id = public.current_couple_id());

create policy "couple can set their daily question"
  on public.ama_daily for insert
  with check (couple_id = public.current_couple_id());

create policy "couple can view their ama answers"
  on public.ama_answers for select
  using (
    exists (
      select 1 from public.ama_daily d
      where d.id = daily_id and d.couple_id = public.current_couple_id()
    )
  );

create policy "a user can add their own ama answer"
  on public.ama_answers for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.ama_daily d
      where d.id = daily_id and d.couple_id = public.current_couple_id()
    )
  );

-- ============================================================
-- Read My Mind
-- ============================================================

create table public.rmm_questions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  category text not null
);

create table public.rmm_rounds (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  question_id uuid not null references public.rmm_questions (id),
  created_at timestamptz not null default now(),
  revealed_at timestamptz,
  match boolean
);

create table public.rmm_answers (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.rmm_rounds (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  answer_text text not null check (char_length(trim(answer_text)) > 0),
  created_at timestamptz not null default now(),
  unique (round_id, user_id)
);

create index rmm_rounds_couple_created_idx on public.rmm_rounds (couple_id, created_at desc);

-- Once both partners have answered a round, reveal it and auto-score a
-- match on case/whitespace-insensitive equality. Either partner can still
-- correct the auto-score afterwards (free text won't always match on
-- wording alone).
create or replace function public.check_rmm_reveal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ans_count int;
  a1 text;
  a2 text;
begin
  select count(*) into ans_count from public.rmm_answers where round_id = new.round_id;

  if ans_count = 2 then
    select answer_text into a1 from public.rmm_answers
      where round_id = new.round_id order by created_at asc limit 1;
    select answer_text into a2 from public.rmm_answers
      where round_id = new.round_id order by created_at desc limit 1;

    update public.rmm_rounds
      set revealed_at = now(), match = (lower(trim(a1)) = lower(trim(a2)))
      where id = new.round_id;
  end if;

  return new;
end;
$$;

create trigger on_rmm_answer_inserted
  after insert on public.rmm_answers
  for each row execute function public.check_rmm_reveal();

alter table public.rmm_questions enable row level security;
alter table public.rmm_rounds enable row level security;
alter table public.rmm_answers enable row level security;

create policy "authenticated users can read the rmm question bank"
  on public.rmm_questions for select
  to authenticated
  using (true);

create policy "couple can view their rounds"
  on public.rmm_rounds for select
  using (couple_id = public.current_couple_id());

create policy "couple can start a round"
  on public.rmm_rounds for insert
  with check (couple_id = public.current_couple_id());

create policy "couple can correct a revealed round's match flag"
  on public.rmm_rounds for update
  using (couple_id = public.current_couple_id() and revealed_at is not null)
  with check (couple_id = public.current_couple_id());

-- Own answer is always visible; the partner's answer only becomes visible
-- once the round has been revealed by the trigger above.
create policy "couple can view rmm answers once revealed"
  on public.rmm_answers for select
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.rmm_rounds r
      where r.id = round_id and r.couple_id = public.current_couple_id() and r.revealed_at is not null
    )
  );

create policy "a user can add their own rmm answer"
  on public.rmm_answers for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.rmm_rounds r
      where r.id = round_id and r.couple_id = public.current_couple_id()
    )
  );
