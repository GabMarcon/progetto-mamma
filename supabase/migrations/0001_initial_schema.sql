-- 1. Perfis
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Adriana',
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_study_date date,
  updated_at timestamptz not null default now()
);

-- 2. Progresso de Lições
create table public.lesson_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null check (track in ('grammatica', 'viaggio')),
  lesson_slug text not null,
  completed boolean not null default false,
  last_accessed_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, lesson_slug)
);
create index lesson_progress_user_last_idx on public.lesson_progress (user_id, last_accessed_at desc);

-- 3. Histórico de Quizzes
create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_slug text not null,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  details jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);
create index quiz_attempts_user_completed_idx on public.quiz_attempts (user_id, completed_at desc);
create index quiz_attempts_user_quiz_idx on public.quiz_attempts (user_id, quiz_slug);

-- 4. Caderno de Revisão Inteligente (Erros)
create table public.review_queue (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_slug text not null,
  question_id text not null,
  wrong_count integer not null default 1 check (wrong_count >= 1),
  consecutive_correct integer not null default 0 check (consecutive_correct >= 0),
  mastered boolean not null default false,
  last_reviewed_at timestamptz not null default now(),
  unique (user_id, quiz_slug, question_id)
);
create index review_queue_user_active_idx on public.review_queue (user_id, last_reviewed_at desc) where mastered = false;

-- 5. Frases Favoritas do Guia de Bolso
create table public.saved_phrases (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phrase_id text not null,
  italian_text text not null,
  portuguese_text text not null,
  category text not null,
  created_at timestamptz not null default now(),
  unique (user_id, phrase_id)
);

-- Permissões para role authenticated (Data API)
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.lesson_progress to authenticated;
grant select, insert on table public.quiz_attempts to authenticated;
grant select, insert, update, delete on table public.review_queue to authenticated;
grant select, insert, update, delete on table public.saved_phrases to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Ativar RLS em todas as tabelas
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.review_queue enable row level security;
alter table public.saved_phrases enable row level security;

-- Políticas RLS: profiles
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Políticas RLS: lesson_progress
create policy "lesson_progress_select_own" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "lesson_progress_insert_own" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "lesson_progress_update_own" on public.lesson_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "lesson_progress_delete_own" on public.lesson_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Políticas RLS: quiz_attempts
create policy "quiz_attempts_select_own" on public.quiz_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "quiz_attempts_insert_own" on public.quiz_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Políticas RLS: review_queue
create policy "review_queue_select_own" on public.review_queue
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "review_queue_insert_own" on public.review_queue
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "review_queue_update_own" on public.review_queue
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "review_queue_delete_own" on public.review_queue
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Políticas RLS: saved_phrases
create policy "saved_phrases_select_own" on public.saved_phrases
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "saved_phrases_insert_own" on public.saved_phrases
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "saved_phrases_update_own" on public.saved_phrases
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "saved_phrases_delete_own" on public.saved_phrases
  for delete to authenticated using ((select auth.uid()) = user_id);
