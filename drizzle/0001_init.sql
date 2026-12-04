-- Base tables, so a new database can be built from this folder. Safe to run on an existing one.
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id text NOT NULL UNIQUE,
  display_name varchar(160),
  email varchar(320) NOT NULL,
  slug varchar(80) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name varchar(200) NOT NULL,
  job_title varchar(160),
  company varchar(200),
  email varchar(320),
  phone_e164 varchar(20),
  location varchar(200),
  category varchar(60) DEFAULT 'Professional',
  source varchar(40) DEFAULT 'manual',
  met_at varchar(200),
  private_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contacts_owner_idx ON contacts (owner_id);
CREATE INDEX IF NOT EXISTS contacts_name_idx ON contacts (owner_id, full_name);
CREATE TABLE IF NOT EXISTS identity_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  headline varchar(180),
  company varchar(180),
  bio text,
  public_email varchar(320),
  public_phone varchar(20),
  website varchar(500),
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
