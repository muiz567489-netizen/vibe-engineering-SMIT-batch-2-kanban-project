create table if not exists public.kanban_boards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  board jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.kanban_boards enable row level security;

create policy "Users can read their own board"
  on public.kanban_boards for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own board"
  on public.kanban_boards for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own board"
  on public.kanban_boards for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
