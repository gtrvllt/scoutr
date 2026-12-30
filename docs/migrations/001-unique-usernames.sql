-- DRAFT development migration. Apply and verify on a separate development DB first.
-- No access to public.users or auth.users attributes is granted to API clients.
begin;

create table public.user_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    username text not null,
    constraint user_profiles_username_format check (
        username collate "C" ~ '^[A-Za-z0-9_]{3,24}$'
        and lower(username collate "C") <> 'scoutr'
    )
);

-- Preserve the chosen spelling, while preventing variants such as Alice / alice.
create unique index user_profiles_username_ci_key
    on public.user_profiles (lower(username collate "C"));

alter table public.user_profiles enable row level security;
revoke all on table public.user_profiles from public, anon, authenticated;
grant select on table public.user_profiles to anon, authenticated;
grant insert on table public.user_profiles to authenticated;

-- A handle is public only after the user has published a community meta.
-- A signed-in user can additionally look up their own handle during onboarding.
create policy user_profiles_read_published
    on public.user_profiles for select to anon, authenticated
    using (exists (
        select 1 from public.metas m
        where m.user_id = user_profiles.user_id and not m.scoutr
    ));
create policy user_profiles_read_own
    on public.user_profiles for select to authenticated
    using (user_id = (select auth.uid()));
create policy user_profiles_insert_own
    on public.user_profiles for insert to authenticated
    with check (user_id = (select auth.uid()));

-- 001 grants no UPDATE/DELETE. Additive migration 003 allows the owner to
-- edit ONLY username. The database, not the browser, arbitrates uniqueness.

-- Deliberately additive: the existing deployed web frontend can keep creating metas.
-- Apply 002 only together with the frontend that requires username onboarding.
commit;
