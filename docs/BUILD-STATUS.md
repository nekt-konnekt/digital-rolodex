# Build status

## Milestone 0 — Web foundation
- [x] Create GitHub repository and Next.js App Router project.
- [x] Build responsive contact workspace UI.
- [x] Add contact creation, search, category filtering, detail view, and browser-local prototype persistence.
- [x] Define initial relational schema for users, contacts, and identity profiles.
- [ ] Connect Neon Auth and enforce authenticated ownership.
- [ ] Replace browser-local storage with Neon-backed CRUD APIs.
- [ ] Deploy and verify the first live build.

## Product invariants
1. A contact record is independent from a registered user.
2. Private notes are only visible to the contact owner.
3. Public identity is opt-in; visibility must be explicit.
4. Contact data must be exportable.
5. Store validated phone numbers in E.164 format; never assume one country code.
