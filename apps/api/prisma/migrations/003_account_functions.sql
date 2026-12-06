-- Invoker privileges preserve the caller's existing table permissions.
-- Explicit schema/search_path avoid resolving objects through caller-controlled schemas.
CREATE FUNCTION public.whisp_account_find(p_username text)
RETURNS SETOF public.accounts
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  SELECT id, username, password_hash, wak_verifier, credential_version
  FROM public.accounts WHERE username = p_username;
$$;

CREATE FUNCTION public.whisp_account_by_id(p_id uuid)
RETURNS SETOF public.accounts
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  SELECT id, username, password_hash, wak_verifier, credential_version
  FROM public.accounts WHERE id = p_id;
$$;

CREATE FUNCTION public.whisp_account_create(p_id uuid, p_username text, p_password_hash text, p_wak_verifier text, p_version integer)
RETURNS boolean
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  WITH inserted AS (
    INSERT INTO public.accounts (id, username, password_hash, wak_verifier, credential_version)
    VALUES (p_id, p_username, p_password_hash, p_wak_verifier, p_version)
    ON CONFLICT (username) DO NOTHING RETURNING id
  ) SELECT EXISTS (SELECT FROM inserted);
$$;

CREATE FUNCTION public.whisp_account_rotate(p_id uuid, p_version integer, p_previous_verifier text, p_next_verifier text)
RETURNS boolean
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  WITH changed AS (
    UPDATE public.accounts SET wak_verifier = p_next_verifier, credential_version = credential_version + 1
    WHERE id = p_id AND credential_version = p_version AND wak_verifier = p_previous_verifier
    RETURNING id
  ) SELECT EXISTS (SELECT FROM changed);
$$;

CREATE FUNCTION public.whisp_account_revoke(p_id uuid, p_version integer)
RETURNS boolean
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  WITH changed AS (
    UPDATE public.accounts SET credential_version = credential_version + 1
    WHERE id = p_id AND credential_version = p_version RETURNING id
  ) SELECT EXISTS (SELECT FROM changed);
$$;

CREATE FUNCTION public.whisp_account_delete(p_id uuid, p_version integer)
RETURNS boolean
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = pg_catalog
AS $$
  WITH removed AS (
    DELETE FROM public.accounts WHERE id = p_id AND credential_version = p_version RETURNING id
  ) SELECT EXISTS (SELECT FROM removed);
$$;

-- PostgreSQL grants function execution to PUBLIC by default. Only the migration
-- owner can execute these until an operator explicitly grants an app role access.
REVOKE ALL ON FUNCTION public.whisp_account_find(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.whisp_account_by_id(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.whisp_account_create(uuid, text, text, text, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.whisp_account_rotate(uuid, integer, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.whisp_account_revoke(uuid, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.whisp_account_delete(uuid, integer) FROM PUBLIC;
