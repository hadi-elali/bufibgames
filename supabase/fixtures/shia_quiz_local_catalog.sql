-- Minimal copy of the public catalog used by the local Expo route and tiles.
create table if not exists public.games (
  id text primary key,
  status text not null check (status in ('coming_soon', 'published', 'hidden'))
);
alter table public.games enable row level security;
grant select on public.games to anon, authenticated;
drop policy if exists "Local quiz catalog" on public.games;
create policy "Local quiz catalog" on public.games for select to anon, authenticated using (true);
insert into public.games (id, status) values
  ('quizduell', 'coming_soon'), ('hangman', 'coming_soon'), ('crossword', 'coming_soon')
on conflict (id) do nothing;
