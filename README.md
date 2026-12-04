# Digital Rolodex

A personal digital Rolodex for professionals. Capture paper business cards, organise contacts, manage professional relationships, and exchange digital identities through QR codes and shareable profiles.

## Product promise

Never lose a professional connection again. Capture, organise and exchange professional identities in one place.

## Status

Early development: accounts, private contact book, card scanning (beta, in-browser OCR), public digital identity, CSV/vCard export.

## Stack

- Next.js App Router and TypeScript
- Neon Postgres
- Neon Auth (Better Auth)
- Vercel deployment

## Principles

- Contacts can exist without owning an account.
- A user's private contact book and notes are never public.
- Public profile fields are explicitly controlled by the profile owner.
- Contact details, verified channels, and verified professional identity are distinct concepts.
- Data portability is a first-class feature.

## Development

1. Copy `.env.example` to `.env.local` and fill it in.
2. Run the SQL files in `drizzle/` in number order.
3. `npm ci`, then `npm run dev`. Checks: `npm run typecheck`, `npm test`, `npm run lint`.
