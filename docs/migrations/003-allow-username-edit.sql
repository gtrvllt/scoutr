-- Additive profile editing migration. Requires 001; independent of 002.
begin;

-- Authenticated users can update ONLY username, never the owner's UUID.
grant update (username) on table public.user_profiles to authenticated;
create policy user_profiles_update_own
    on public.user_profiles for update to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id = (select auth.uid()));

commit;
