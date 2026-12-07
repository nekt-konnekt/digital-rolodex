-- One follow-up reminder per contact. Removed with the contact.
CREATE TABLE IF NOT EXISTS reminders (
  contact_id uuid PRIMARY KEY REFERENCES contacts(id) ON DELETE CASCADE,
  due_on date NOT NULL,
  note varchar(200),
  created_at timestamptz NOT NULL DEFAULT now()
);
