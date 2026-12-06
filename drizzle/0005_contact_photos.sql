-- Optional photo of the business card a contact was scanned from. Removed with the contact.
CREATE TABLE IF NOT EXISTS contact_photos (
  contact_id uuid PRIMARY KEY REFERENCES contacts(id) ON DELETE CASCADE,
  data text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
