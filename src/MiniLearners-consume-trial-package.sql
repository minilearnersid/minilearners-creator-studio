-- MiniLearners Creator Studio: shared free-package allowance
-- Run this once in the Supabase SQL Editor for the development project.
-- The function deducts one package atomically across BOTH Storybook and Worksheet Studio.
-- Full Access accounts bypass the free-trial counter.

CREATE OR REPLACE FUNCTION public.consume_trial_package()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid;
  v_access_level text;
  v_status text;
  v_packages_used integer;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'not_authenticated',
      'message', 'Please sign in to generate a package.'
    );
  END IF;

  SELECT e.access_level, e.status
    INTO v_access_level, v_status
  FROM public.entitlements AS e
  WHERE e.user_id = v_user_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'missing_entitlement',
      'message', 'No account entitlement was found.'
    );
  END IF;

  IF COALESCE(lower(v_status), '') <> 'active' THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'inactive_entitlement',
      'message', 'Your account entitlement is not active.'
    );
  END IF;

  -- The canonical Full Access value is "full_access".
  IF lower(COALESCE(v_access_level, '')) = 'full_access' THEN
    RETURN jsonb_build_object(
      'allowed', true,
      'unlimited', true,
      'access_level', 'full_access',
      'packages_used', NULL,
      'packages_remaining', NULL
    );
  END IF;

  IF lower(COALESCE(v_access_level, '')) <> 'free' THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'unsupported_access_level',
      'message', 'This account access level is not configured for package generation.'
    );
  END IF;

  -- The signup trigger creates this row. Lock it so simultaneous requests
  -- cannot consume the same remaining package twice.
  SELECT tu.packages_used
    INTO v_packages_used
  FROM public.trial_usage AS tu
  WHERE tu.user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'missing_trial_record',
      'message', 'Your free-trial usage record is missing. Please contact support.'
    );
  END IF;

  v_packages_used := GREATEST(COALESCE(v_packages_used, 0), 0);

  IF v_packages_used >= 2 THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'trial_exhausted',
      'packages_used', v_packages_used,
      'packages_remaining', 0,
      'message', 'Both free packages have been used.'
    );
  END IF;

  UPDATE public.trial_usage
  SET
    packages_used = v_packages_used + 1,
    updated_at = pg_catalog.now()
  WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'allowed', true,
    'unlimited', false,
    'access_level', 'free',
    'packages_used', v_packages_used + 1,
    'packages_remaining', GREATEST(0, 2 - (v_packages_used + 1))
  );
END;
$function$;

-- Only authenticated users may invoke the function. The function itself
-- derives the user ID from auth.uid(), never from a client-supplied ID.
REVOKE ALL ON FUNCTION public.consume_trial_package() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.consume_trial_package() FROM anon;
GRANT EXECUTE ON FUNCTION public.consume_trial_package() TO authenticated;
