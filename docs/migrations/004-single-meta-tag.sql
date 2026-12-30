INSERT INTO public.meta_tags (name) VALUES ('Guardrail') ON CONFLICT (name) DO NOTHING;
UPDATE public.metas
SET tags = jsonb_build_array(
  CASE
    WHEN tags::jsonb = '["Road"]'::jsonb AND name IN ('Amber guardrail reflectors','Yellow bridge railings') THEN 'Guardrail'
    WHEN name = 'Address abbreviations on shop signs' AND country_code='VN' AND tags::jsonb ? 'Language' THEN 'Language'
    ELSE (SELECT value FROM jsonb_array_elements_text(tags::jsonb) WITH ORDINALITY AS t(value,ord) WHERE lower(btrim(value)) <> 'road' ORDER BY ord LIMIT 1)
  END
)::text
WHERE tags::jsonb ? 'Road' OR jsonb_array_length(tags::jsonb)>1;
DELETE FROM public.meta_tags WHERE lower(btrim(name))='road';
ALTER TABLE public.meta_tags ADD CONSTRAINT meta_tags_no_road CHECK (lower(btrim(name)) <> 'road');
ALTER TABLE public.metas ADD CONSTRAINT metas_exactly_one_tag CHECK (
  CASE WHEN tags IS NULL THEN false
       WHEN jsonb_typeof(tags::jsonb) <> 'array' THEN false
       WHEN jsonb_array_length(tags::jsonb) <> 1 THEN false
       ELSE jsonb_typeof(tags::jsonb -> 0) = 'string'
            AND btrim(tags::jsonb ->> 0) <> ''
            AND lower(btrim(tags::jsonb ->> 0)) <> 'road'
  END
);
