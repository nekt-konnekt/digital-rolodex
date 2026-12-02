-- Add persistent onboarding state for newly registered users.
-- Existing accounts are marked complete; new accounts default to incomplete.
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed boolean NOT NULL DEFAULT true;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_goal varchar(40);
ALTER TABLE users ALTER COLUMN onboarding_completed SET DEFAULT false;
