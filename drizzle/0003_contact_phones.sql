-- Store multiple labelled phone numbers while retaining phone_e164 for compatibility.
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS phones jsonb NOT NULL DEFAULT '[]'::jsonb;
UPDATE contacts
SET phones = jsonb_build_array(jsonb_build_object('label', 'Mobile', 'number', phone_e164))
WHERE phone_e164 IS NOT NULL
  AND phone_e164 <> ''
  AND (phones IS NULL OR phones = '[]'::jsonb);
