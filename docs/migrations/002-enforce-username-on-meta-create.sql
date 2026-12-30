-- DRAFT future migration. DO NOT apply while the deployed frontend has no username onboarding.
-- Apply only after 001 and together with frontend rollout, after authenticated flow verification.
begin;

-- Existing permissive metas policies still determine owners/admin permissions.
-- A restrictive INSERT policy additionally requires a chosen handle.
create policy metas_insert_requires_username
    on public.metas as restrictive for insert to authenticated
    with check (exists (
        select 1 from public.user_profiles p
        where p.user_id = (select auth.uid())
    ));

commit;
