-- Already applied to production as remove_anonymous_image_write_policies.
-- Anonymous visitors may read public media, never overwrite or delete it.
DROP POLICY IF EXISTS "Give anon users access to JPG images in folder 1ffg0oo_2" ON storage.objects;
DROP POLICY IF EXISTS "Give anon users access to JPG images in folder 1ffg0oo_3" ON storage.objects;
