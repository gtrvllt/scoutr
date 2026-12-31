-- Local pilot. Keep historical country_code values, including legacy RE.
begin;
create table public.destinations (
  id text primary key check (id ~ '^[A-Z]{2}(-[A-Z0-9]{1,3})?$'),
  name text not null,
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  continent text not null
);
alter table public.destinations enable row level security;
revoke all on public.destinations from anon, authenticated;
grant select on public.destinations to anon, authenticated;
create policy read_destinations on public.destinations for select to anon, authenticated using (true);

insert into public.destinations (id, name, country_code, continent) values
  ('AL', 'Albania', 'AL', 'EU'),
  ('AD', 'Andorra', 'AD', 'EU'),
  ('AM', 'Armenia', 'AM', 'AS'),
  ('AR', 'Argentina', 'AR', 'SA'),
  ('AU', 'Australia', 'AU', 'OC'),
  ('AT', 'Austria', 'AT', 'EU'),
  ('BD', 'Bangladesh', 'BD', 'AS'),
  ('BE', 'Belgium', 'BE', 'EU'),
  ('BT', 'Bhutan', 'BT', 'AS'),
  ('BO', 'Bolivia', 'BO', 'SA'),
  ('BW', 'Botswana', 'BW', 'AF'),
  ('BR', 'Brazil', 'BR', 'SA'),
  ('BG', 'Bulgaria', 'BG', 'EU'),
  ('KH', 'Cambodia', 'KH', 'AS'),
  ('CA', 'Canada', 'CA', 'NA'),
  ('CL', 'Chile', 'CL', 'SA'),
  ('CN', 'China', 'CN', 'AS'),
  ('CO', 'Colombia', 'CO', 'SA'),
  ('CR', 'Costa Rica', 'CR', 'NA'),
  ('HR', 'Croatia', 'HR', 'EU'),
  ('CY', 'Cyprus', 'CY', 'EU'),
  ('CZ', 'Czechia', 'CZ', 'EU'),
  ('DK', 'Denmark', 'DK', 'EU'),
  ('DO', 'Dominican Republic', 'DO', 'NA'),
  ('EC', 'Ecuador', 'EC', 'SA'),
  ('EG', 'Egypt', 'EG', 'AF'),
  ('EE', 'Estonia', 'EE', 'EU'),
  ('SZ', 'Eswatini', 'SZ', 'AF'),
  ('FI', 'Finland', 'FI', 'EU'),
  ('FR', 'France', 'FR', 'EU'),
  ('GE', 'Georgia', 'GE', 'AS'),
  ('DE', 'Germany', 'DE', 'EU'),
  ('GH', 'Ghana', 'GH', 'AF'),
  ('GR', 'Greece', 'GR', 'EU'),
  ('GL', 'Greenland', 'GL', 'NA'),
  ('GT', 'Guatemala', 'GT', 'NA'),
  ('US-HI', 'Hawaii', 'US', 'OC'),
  ('HU', 'Hungary', 'HU', 'EU'),
  ('IS', 'Iceland', 'IS', 'EU'),
  ('IN', 'India', 'IN', 'AS'),
  ('ID', 'Indonesia', 'ID', 'AS'),
  ('IE', 'Ireland', 'IE', 'EU'),
  ('IL', 'Israel', 'IL', 'AS'),
  ('IT', 'Italy', 'IT', 'EU'),
  ('JP', 'Japan', 'JP', 'AS'),
  ('JO', 'Jordan', 'JO', 'AS'),
  ('KE', 'Kenya', 'KE', 'AF'),
  ('KG', 'Kyrgyzstan', 'KG', 'AS'),
  ('LV', 'Latvia', 'LV', 'EU'),
  ('LS', 'Lesotho', 'LS', 'AF'),
  ('LT', 'Lithuania', 'LT', 'EU'),
  ('LU', 'Luxembourg', 'LU', 'EU'),
  ('MG', 'Madagascar', 'MG', 'AF'),
  ('MY', 'Malaysia', 'MY', 'AS'),
  ('MX', 'Mexico', 'MX', 'NA'),
  ('MN', 'Mongolia', 'MN', 'AS'),
  ('MA', 'Morocco', 'MA', 'AF'),
  ('ME', 'Montenegro', 'ME', 'EU'),
  ('NP', 'Nepal', 'NP', 'AS'),
  ('NL', 'Netherlands', 'NL', 'EU'),
  ('NZ', 'New Zealand', 'NZ', 'OC'),
  ('NG', 'Nigeria', 'NG', 'AF'),
  ('MK', 'North Macedonia', 'MK', 'EU'),
  ('NO', 'Norway', 'NO', 'EU'),
  ('PS', 'Palestine', 'PS', 'AS'),
  ('PA', 'Panama', 'PA', 'NA'),
  ('PY', 'Paraguay', 'PY', 'SA'),
  ('PE', 'Peru', 'PE', 'SA'),
  ('PH', 'Philippines', 'PH', 'AS'),
  ('PL', 'Poland', 'PL', 'EU'),
  ('PT', 'Portugal', 'PT', 'EU'),
  ('RE', 'La Réunion', 'FR', 'AF'),
  ('RO', 'Romania', 'RO', 'EU'),
  ('RU', 'Russia', 'RU', 'EU'),
  ('RW', 'Rwanda', 'RW', 'AF'),
  ('SN', 'Senegal', 'SN', 'AF'),
  ('RS', 'Serbia', 'RS', 'EU'),
  ('SG', 'Singapore', 'SG', 'AS'),
  ('SK', 'Slovakia', 'SK', 'EU'),
  ('SI', 'Slovenia', 'SI', 'EU'),
  ('ZA', 'South Africa', 'ZA', 'AF'),
  ('KR', 'South Korea', 'KR', 'AS'),
  ('ES', 'Spain', 'ES', 'EU'),
  ('LK', 'Sri Lanka', 'LK', 'AS'),
  ('SE', 'Sweden', 'SE', 'EU'),
  ('CH', 'Switzerland', 'CH', 'EU'),
  ('TW', 'Taiwan', 'TW', 'AS'),
  ('TZ', 'Tanzania', 'TZ', 'AF'),
  ('TH', 'Thailand', 'TH', 'AS'),
  ('TN', 'Tunisia', 'TN', 'AF'),
  ('TR', 'Turkey', 'TR', 'AS'),
  ('UG', 'Uganda', 'UG', 'AF'),
  ('UA', 'Ukraine', 'UA', 'EU'),
  ('AE', 'United Arab Emirates', 'AE', 'AS'),
  ('GB', 'United Kingdom', 'GB', 'EU'),
  ('US', 'United States', 'US', 'NA'),
  ('UY', 'Uruguay', 'UY', 'SA'),
  ('VN', 'Vietnam', 'VN', 'AS'),
  ('ZW', 'Zimbabwe', 'ZW', 'AF');

-- Preserve every existing meta, including pre-existing country/territory codes
-- not yet featured in the curated frontend catalogue. Do not infer a parent
-- for those records; their legacy country code remains the destination ID.
insert into public.destinations (id, name, country_code, continent)
select distinct on (c.code) c.code, c.name, c.code, c.continent
from public.countries c
where c.code ~ '^[A-Z]{2}$' and c.name is not null and c.continent is not null
  and exists (select 1 from public.metas m where m.country_code = c.code)
order by c.code, c.name, c.continent
on conflict (id) do nothing;

alter table public.metas add column destination_id text references public.destinations(id);
create index metas_destination_id_idx on public.metas(destination_id);
-- Do not guess whether older US or FR clues belong to an island.
update public.metas m set destination_id = d.id
from public.destinations d where m.country_code = d.id;

-- Fail atomically instead of leaving existing, identified clues unassigned.
do $$
begin
  if exists (select 1 from public.metas where country_code is not null and destination_id is null) then
    raise exception 'An existing meta country is missing from the destination catalogue';
  end if;
end;
$$;

create function public.check_meta_destination() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.destination_id is null then
    select d.id into new.destination_id from public.destinations d where d.id = new.country_code;
  elsif not exists (
    select 1 from public.destinations d where d.id = new.destination_id
    and (d.country_code = new.country_code or (d.id = new.country_code and length(d.id) = 2))
  ) then
    raise exception 'Invalid country for destination' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger check_meta_destination before insert or update of country_code, destination_id
on public.metas for each row execute function public.check_meta_destination();
commit;
