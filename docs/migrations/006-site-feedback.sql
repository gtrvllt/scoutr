CREATE TABLE public.site_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  overall_rating smallint NOT NULL CHECK (overall_rating BETWEEN 1 AND 10),
  ui_rating smallint NOT NULL CHECK (ui_rating BETWEEN 1 AND 10),
  ux_rating smallint NOT NULL CHECK (ux_rating BETWEEN 1 AND 10),
  overall_comment text CHECK (char_length(overall_comment) <= 1000),
  ui_comment text CHECK (char_length(ui_comment) <= 1000),
  ux_comment text CHECK (char_length(ux_comment) <= 1000),
  suggestions text CHECK (char_length(suggestions) <= 2000)
);
ALTER TABLE public.site_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_feedback FROM PUBLIC, anon, authenticated;
GRANT INSERT (overall_rating, ui_rating, ux_rating, overall_comment, ui_comment, ux_comment, suggestions)
  ON public.site_feedback TO anon, authenticated;
CREATE POLICY visitors_submit_site_feedback ON public.site_feedback
  FOR INSERT TO anon, authenticated WITH CHECK (true);
-- No public SELECT, UPDATE or DELETE; accessible to the project administrator.
-- No account ID, email or IP is stored in this table.
