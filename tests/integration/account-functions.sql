-- Apply migrations through 003 first. Synthetic fixtures are rolled back.
BEGIN;
DO $$
DECLARE
  account_id uuid := '00000000-0000-4000-8000-000000000010';
  found public.accounts;
BEGIN
  IF NOT public.whisp_account_create(account_id, 'routine_fixture', '$argon2id$synthetic', repeat('a', 64), 1) THEN RAISE EXCEPTION 'Create failed'; END IF;
  IF public.whisp_account_create('00000000-0000-4000-8000-000000000011', 'routine_fixture', 'hash', repeat('b', 64), 1) THEN RAISE EXCEPTION 'Duplicate accepted'; END IF;
  SELECT * INTO STRICT found FROM public.whisp_account_find('routine_fixture');
  IF found.id <> account_id OR found.credential_version <> 1 THEN RAISE EXCEPTION 'Lookup mismatch'; END IF;
  SELECT * INTO STRICT found FROM public.whisp_account_by_id(account_id);
  IF found.username <> 'routine_fixture' THEN RAISE EXCEPTION 'ID lookup mismatch'; END IF;
  IF EXISTS (SELECT FROM public.whisp_account_find('missing_fixture')) THEN RAISE EXCEPTION 'Missing lookup returned row'; END IF;
  IF EXISTS (SELECT FROM public.whisp_account_find(''' OR true --')) THEN RAISE EXCEPTION 'Username treated as SQL'; END IF;
  BEGIN
    PERFORM public.whisp_account_create('00000000-0000-4000-8000-000000000012', 'Invalid Username', 'hash', repeat('a', 64), 1);
    RAISE EXCEPTION 'Invalid username accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF public.whisp_account_rotate(account_id, 1, repeat('b', 64), repeat('c', 64)) THEN RAISE EXCEPTION 'Wrong verifier accepted'; END IF;
  IF NOT public.whisp_account_rotate(account_id, 1, repeat('a', 64), repeat('b', 64)) THEN RAISE EXCEPTION 'Rotation failed'; END IF;
  IF public.whisp_account_rotate(account_id, 1, repeat('a', 64), repeat('c', 64)) THEN RAISE EXCEPTION 'Stale rotation accepted'; END IF;
  SELECT * INTO STRICT found FROM public.whisp_account_by_id(account_id);
  IF found.wak_verifier <> repeat('b', 64) OR found.credential_version <> 2 OR found.password_hash <> '$argon2id$synthetic' THEN RAISE EXCEPTION 'Rotation changed incorrect fields'; END IF;
  IF public.whisp_account_revoke(account_id, 1) THEN RAISE EXCEPTION 'Stale revocation accepted'; END IF;
  IF NOT public.whisp_account_revoke(account_id, 2) THEN RAISE EXCEPTION 'Revocation failed'; END IF;
  IF public.whisp_account_delete(account_id, 2) THEN RAISE EXCEPTION 'Stale deletion accepted'; END IF;
  IF NOT public.whisp_account_delete(account_id, 3) THEN RAISE EXCEPTION 'Deletion failed'; END IF;
  IF EXISTS (SELECT FROM public.whisp_account_by_id(account_id)) THEN RAISE EXCEPTION 'Deleted account returned'; END IF;
  IF public.whisp_account_delete(account_id, 3) THEN RAISE EXCEPTION 'Missing deletion accepted'; END IF;
END $$;
ROLLBACK;
