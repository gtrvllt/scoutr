-- Add destinations without moving any existing metas.
insert into public.destinations (id, name, country_code, continent) values
  ('ES-CN', 'Canary Islands', 'ES', 'AF'),
  ('PT-20', 'Azores', 'PT', 'EU'),
  ('PT-30', 'Madeira', 'PT', 'AF');
