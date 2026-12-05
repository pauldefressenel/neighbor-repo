-- A neighbour may delete their own account, from the website's account panel
-- (src/AccountDrawer.jsx, "Supprimer mon compte") and later from the app,
-- where Apple requires it. The browser can't delete a user itself (that
-- takes the service key), so this function does it for the signed-in user
-- only: it runs as its owner, past row level security, but deletes nothing
-- but auth.uid(). The profile goes with the user (on delete cascade).
--
-- The private photos a neighbour uploaded (the `photos` bucket, under their
-- id) are not removed by this: Storage keeps its files apart from the
-- database. None are uploaded from the website for now.
--
-- Apply by hand in the SQL Editor, like the others.

create function public.delete_my_account() returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
