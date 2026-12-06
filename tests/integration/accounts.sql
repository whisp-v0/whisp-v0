-- Run against a disposable database after applying migrations 001 and 002.
BEGIN;
INSERT INTO accounts VALUES ('00000000-0000-4000-8000-000000000001', 'synthetic_user', '$argon2id$synthetic', repeat('a', 64), 1);
DO $$
BEGIN
  IF (SELECT count(*) FROM information_schema.columns WHERE table_name = 'accounts') <> 5 THEN
    RAISE EXCEPTION 'Unexpected account persistence';
  END IF;
  BEGIN
    INSERT INTO accounts VALUES ('00000000-0000-4000-8000-000000000002', 'synthetic_user', 'hash', repeat('b', 64), 1);
    RAISE EXCEPTION 'Duplicate username accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO accounts VALUES ('00000000-0000-4000-8000-000000000003', 'Invalid Username', 'hash', repeat('b', 64), 1);
    RAISE EXCEPTION 'Invalid username accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;
UPDATE accounts SET credential_version = credential_version + 1 WHERE username = 'synthetic_user' AND credential_version = 1;
DO $$ BEGIN
  IF (SELECT credential_version FROM accounts WHERE username = 'synthetic_user') <> 2 THEN RAISE EXCEPTION 'Revocation failed'; END IF;
END $$;
DELETE FROM accounts WHERE username = 'synthetic_user' AND credential_version = 2;
DO $$ BEGIN
  IF EXISTS (SELECT FROM accounts WHERE username = 'synthetic_user') THEN RAISE EXCEPTION 'Deletion failed'; END IF;
END $$;
ROLLBACK;

-- Rotation compare-and-swap: an old version must not replace a committed key.
BEGIN;
INSERT INTO accounts VALUES ('00000000-0000-4000-8000-000000000004', 'rotation_fixture', '$argon2id$synthetic', repeat('a', 64), 1);
UPDATE accounts SET wak_verifier = repeat('b', 64), credential_version = credential_version + 1
WHERE username = 'rotation_fixture' AND credential_version = 1 AND wak_verifier = repeat('a', 64);
UPDATE accounts SET wak_verifier = repeat('c', 64), credential_version = credential_version + 1
WHERE username = 'rotation_fixture' AND credential_version = 1 AND wak_verifier = repeat('a', 64);
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM accounts WHERE username = 'rotation_fixture' AND credential_version = 2 AND wak_verifier = repeat('b', 64)) THEN
    RAISE EXCEPTION 'Stale rotation overwrote newer credentials';
  END IF;
END $$;
ROLLBACK;
