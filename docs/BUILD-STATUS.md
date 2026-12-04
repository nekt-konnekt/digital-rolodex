# Build status

## Built
- [x] Neon Auth with owner-scoped contact APIs
- [x] Contacts: add, edit, delete, search, categories, multiple phones, duplicate warning
- [x] Card scanning (beta), public identity, QR, vCard
- [x] CSV and vCard export, password reset, sign out, data deletion, privacy page

## Open
- [ ] Separate preview and production databases
- [ ] Rate limiting
- [ ] Per-user default country for phone numbers
- [ ] Remove the sign-in record on account deletion
- [ ] Verify password reset email delivery and OCR on real cards

## Product invariants
1. A contact record is independent from a registered user.
2. Private notes are only visible to the contact owner.
3. Public identity is opt-in; visibility must be explicit.
4. Contact data must be exportable.
5. Store validated phone numbers in E.164 format; never assume one country code.
