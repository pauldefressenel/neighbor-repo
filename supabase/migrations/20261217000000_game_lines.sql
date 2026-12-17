-- The two games, the Cadavre Exquis en Vers and the Cadavre Exquis en Prose (Exquisite
-- Corpse in Verse / in Prose in English): the neighbours write a poem and
-- a story together, a verse or a sentence each, published at once.
--
-- A new poem and a new story start every Monday (Paris time); the past
-- weeks' stay readable. The French and English games are apart: each
-- language has its own poem and story. A neighbour adds one line a day to
-- each game in each language.
--
-- `week` (the Monday) and `day` are set by the database, not the browser,
-- so a line always goes into the current week and the one-a-day rule
-- holds (a unique index, safe against two clicks at once). A line goes
-- with its author's account (on delete cascade); its author may delete it,
-- anything else is deleted from the dashboard.
--
-- Apply by hand in the SQL Editor, like the others.

create table public.game_lines (
  id uuid primary key default gen_random_uuid(),
  game text not null check (game in ('vers', 'prose')),
  lang text not null check (lang in ('fr', 'en')),
  week date not null,
  day date not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 400),
  created_at timestamptz not null default now()
);

comment on table public.game_lines is 'The games'' verses and sentences, one a day per neighbour, game and language. Public through the game_text view.';

create index game_lines_by_week on public.game_lines (game, lang, week, created_at);
create unique index game_lines_one_a_day on public.game_lines (user_id, game, lang, day);

-- The week and the day, in Paris, whatever the browser sends.
create function public.game_lines_stamp() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  new.day := (now() at time zone 'Europe/Paris')::date;
  new.week := date_trunc('week', now() at time zone 'Europe/Paris')::date;
  new.created_at := now();
  return new;
end;
$$;

create trigger game_lines_stamp
  before insert on public.game_lines
  for each row execute function public.game_lines_stamp();

alter table public.game_lines enable row level security;

-- A neighbour writes as themself only, once they have a profile (their
-- first name is what the line shows). They see and delete their own rows;
-- everyone reads the games through the view below.
create policy "own line: read" on public.game_lines
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own line: write" on public.game_lines
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );
create policy "own line: delete" on public.game_lines
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.game_lines to authenticated;
grant all on public.game_lines to service_role;

-- What everyone sees of a line: its words, its week, its author's first
-- name and id (for the author's colour, and so the website offers its
-- author, and only them, to delete it). Owned by postgres, it reads past
-- row level security, as article_comments does.
create view public.game_text as
  select l.id, l.game, l.lang, l.week, l.user_id, l.body, l.created_at, p.first_name
  from public.game_lines l
  join public.profiles p on p.id = l.user_id;

grant select on public.game_text to anon, authenticated, service_role;
