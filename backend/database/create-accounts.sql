BEGIN;

CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  passenger_id VARCHAR(10) NOT NULL UNIQUE,

  title VARCHAR(10) NOT NULL,
  gender VARCHAR(20) NOT NULL,

  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,

  date_of_birth DATE NOT NULL,
  nationality VARCHAR(100) NOT NULL,

  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,

  password_hash TEXT NOT NULL,

  accepted_terms BOOLEAN NOT NULL DEFAULT FALSE,

  coin_balance INTEGER NOT NULL DEFAULT 0
    CHECK (coin_balance >= 0),

  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS accounts_email_unique
  ON accounts (LOWER(email));

COMMIT;