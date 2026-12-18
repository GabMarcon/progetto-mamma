create table public.notebook_notes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  italian_text text not null,
  portuguese_text text not null default '',
  personal_note text not null default '',
  tag text not null default 'Duolingo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notebook_notes_user_created_idx on public.notebook_notes (user_id, created_at desc);

grant select, insert, update, delete on table public.notebook_notes to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.notebook_notes enable row level security;

create policy "notebook_notes_select_own" on public.notebook_notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "notebook_notes_insert_own" on public.notebook_notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notebook_notes_update_own" on public.notebook_notes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "notebook_notes_delete_own" on public.notebook_notes
  for delete to authenticated using ((select auth.uid()) = user_id);
