CREATE TABLE accounts (
  id uuid PRIMARY KEY,
  username varchar(32) NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,32}$'),
  password_hash text NOT NULL,
  wak_verifier char(64) NOT NULL CHECK (wak_verifier ~ '^[a-f0-9]{64}$'),
  credential_version integer NOT NULL DEFAULT 1 CHECK (credential_version > 0)
);
