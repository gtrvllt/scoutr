-- Keep the existing table and default for compatibility with the deployed quiz.
ALTER TABLE public.meta_outdated_reports
  ADD COLUMN IF NOT EXISTS reason text NOT NULL DEFAULT 'outdated',
  ADD COLUMN IF NOT EXISTS comment text;
ALTER TABLE public.meta_outdated_reports
  ADD CONSTRAINT meta_report_reason_valid CHECK (reason IN ('outdated', 'incorrect', 'inappropriate', 'hate_harassment', 'spam', 'copyright', 'other')),
  ADD CONSTRAINT meta_report_comment_length CHECK (comment IS NULL OR char_length(comment) <= 500);

-- Only outdated reports count towards the public outdated warning.
CREATE OR REPLACE FUNCTION scoutr_private.sync_outdated_reports_count()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.reason = 'outdated' THEN
      UPDATE public.metas SET outdated_reports = outdated_reports + 1 WHERE id = NEW.meta_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.reason = 'outdated' THEN
      UPDATE public.metas SET outdated_reports = outdated_reports - 1 WHERE id = OLD.meta_id;
    END IF;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$function$;
-- Existing per-user RLS and unique key remain in force; no report is publicly visible.

-- Permit the reporter to submit only the category and comment (not impersonate a user).
GRANT INSERT (reason, comment) ON public.meta_outdated_reports TO authenticated;
