-- Expose separate destinations; preserve legacy country_code and destination_id on all existing metas.
insert into public.destinations (id, name, country_code, continent) values
  ('AS', 'American Samoa', 'US', 'OC'),
  ('BM', 'Bermuda', 'GB', 'NA'),
  ('CC', 'Cocos Islands', 'AU', 'OC'),
  ('CW', 'Curaçao', 'CW', 'SA'),
  ('CX', 'Christmas Island', 'AU', 'OC'),
  ('FO', 'Faroe Islands', 'DK', 'EU'),
  ('GU', 'Guam', 'US', 'OC'),
  ('IM', 'Isle of Man', 'IM', 'EU'),
  ('JE', 'Jersey', 'JE', 'EU'),
  ('MP', 'Northern Mariana Islands', 'US', 'OC'),
  ('PR', 'Puerto Rico', 'US', 'NA'),
  ('VI', 'US Virgin Islands', 'US', 'NA'),
  ('MQ', 'Martinique', 'FR', 'NA'),
  ('GP', 'Guadeloupe', 'FR', 'NA'),
  ('GF', 'French Guiana', 'FR', 'SA'),
  ('HK', 'Hong Kong', 'CN', 'AS'),
  ('MO', 'Macau', 'CN', 'AS')
on conflict (id) do update set name=excluded.name, country_code=excluded.country_code, continent=excluded.continent;
