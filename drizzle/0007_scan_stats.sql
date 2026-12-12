-- Anonymous record of how a card scan turned out. No user, no contact and no card text is stored here.
CREATE TABLE IF NOT EXISTS scan_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  fields_read smallint NOT NULL,
  fields_corrected smallint NOT NULL,
  fields_missed smallint NOT NULL,
  corrected text NOT NULL DEFAULT '',
  missed text NOT NULL DEFAULT ''
);
