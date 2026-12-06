-- Readers' comments under the articles: one flat list per article, written
-- by signed-in neighbours, published at once. Everyone can read them, signed
-- in or not; a neighbour can delete their own (anything else is deleted
-- from the dashboard, by the service role).
--
-- An article is named by its Sanity document id (`_id`), not its slug,
-- which an editor may change. A comment goes with its author's account (on
-- delete cascade), so deleting an account leaves no comments behind.
--
-- Apply by hand in the SQL Editor, like the others.

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  article_id text not null check (char_length(article_id) between 1 and 200),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

comment on table public.comments is 'Readers'' comments, one flat list per article. Public through the article_comments view.';

create index comments_by_article on public.comments (article_id, created_at);

alter table public.comments enable row level security;

-- A neighbour writes as themself only, and once they have a profile (their
-- first name is what the comment shows). They see and delete their own
-- rows; everyone reads the comments through the view below.
create policy "own comment: read" on public.comments
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own comment: write" on public.comments
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );
create policy "own comment: delete" on public.comments
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.comments to authenticated;
grant all on public.comments to service_role;

-- What everyone sees of a comment: its words, its date, its author's first
-- name, and the author's id (so the website can offer its author, and only
-- them, to delete it). Like the neighbours view, a view owned by postgres
-- reads past row level security: it shows every comment, but no e-mail and
-- nothing else of the profile.
create view public.article_comments as
  select c.id, c.article_id, c.user_id, c.body, c.created_at, p.first_name
  from public.comments c
  join public.profiles p on p.id = c.user_id;

grant select on public.article_comments to anon, authenticated, service_role;
