-- Portraits drawn from a selfie, by the draw-avatar Edge Function
-- (supabase/functions/draw-avatar). Each drawing costs an image model's
-- call, so each is written down here and a neighbour gets a few a day
-- (the function counts them). Only the function writes here, with the
-- service role; a neighbour reads nothing of it.
--
-- The drawing lands in the public `avatars` bucket under the neighbour's
-- id, and becomes their portrait (profiles.avatar_path) only when they keep
-- it, from the account panel; the selfie stays in the private `photos`
-- bucket, under their id, like the 128 imported ones.
--
-- Apply by hand in the SQL Editor, like the others.

create table public.avatar_drawings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  photo_path text not null,
  avatar_path text,
  activity text,
  created_at timestamptz not null default now()
);

comment on table public.avatar_drawings is 'Each portrait drawn from a selfie, to limit how many a neighbour asks for. Written by the draw-avatar function only.';

create index avatar_drawings_by_user on public.avatar_drawings (user_id, created_at);

alter table public.avatar_drawings enable row level security;
grant all on public.avatar_drawings to service_role;

-- A neighbour may replace their own selfie (the same name, uploaded again).
create policy "own photo: replace" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
