CREATE TABLE IF NOT EXISTS public.submission_correction_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  submission_id uuid NOT NULL
    REFERENCES public.owner_listing_submissions(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS submission_correction_tokens_submission_id_idx
  ON public.submission_correction_tokens (submission_id);

ALTER TABLE public.submission_correction_tokens ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.submission_correction_tokens FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.submission_correction_tokens TO service_role;

DROP POLICY IF EXISTS service_role_manage_submission_correction_tokens
  ON public.submission_correction_tokens;
CREATE POLICY service_role_manage_submission_correction_tokens
  ON public.submission_correction_tokens
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.validate_correction_token(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  token_row public.submission_correction_tokens%ROWTYPE;
  submission_status public.owner_submission_status;
  submission_code text;
BEGIN
  SELECT token_record, submission.status, submission.submission_code
  INTO token_row, submission_status, submission_code
  FROM public.submission_correction_tokens AS token_record
  JOIN public.owner_listing_submissions AS submission
    ON submission.id = token_record.submission_id
  WHERE token_record.token = p_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'valid', false,
      'error', 'This correction link is invalid, expired, or already used.'
    );
  END IF;

  IF token_row.used_at IS NOT NULL
    OR token_row.expires_at <= now()
    OR submission_status <> 'changes_requested'
  THEN
    RETURN jsonb_build_object(
      'valid', false,
      'error', 'This correction link is invalid, expired, or already used.'
    );
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'submission_id', token_row.submission_id,
    'submission_code', submission_code
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_correction_token_used(p_token text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.submission_correction_tokens
  SET used_at = COALESCE(used_at, now())
  WHERE token = p_token;
$$;

REVOKE ALL ON FUNCTION public.validate_correction_token(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_correction_token_used(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_correction_token(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_correction_token_used(text) TO service_role;
