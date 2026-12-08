import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";
import { contactError } from "@/lib/contact-input";
import { normalizePhones } from "@/lib/phone";
import { homeCallingCode } from "@/lib/home-code";
import { limited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
const MAX_ROWS = 500;
const digits = (value: string) => value.replace(/\D/g, "");
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

/** Adds many contacts at once. Anything already in the Introdex, or repeated in the file, is skipped. */
export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const blocked = await limited([{ scope: "import", by: user.id, limit: 10, windowSeconds: 3600 }]);
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.contacts) || !body.contacts.length) return NextResponse.json({ error: "No contacts to import." }, { status: 400 });
  if (body.contacts.length > MAX_ROWS) return NextResponse.json({ error: `Import up to ${MAX_ROWS} contacts at a time.` }, { status: 400 });

  const homeCode = await homeCallingCode(user.id);
  const existing = await db.select({ email: contacts.email, phone: contacts.phoneE164, phones: contacts.phones }).from(contacts).where(eq(contacts.ownerId, user.id));
  const seen = new Set<string>();
  for (const row of existing) {
    if (row.email) seen.add(`e:${row.email.toLowerCase()}`);
    for (const number of [row.phone, ...(row.phones ?? []).map(p => p.number)]) if (number) seen.add(`p:${digits(number)}`);
  }

  const toAdd: (typeof contacts.$inferInsert)[] = [];
  let skipped = 0, invalid = 0;
  for (const raw of body.contacts) {
    const email = typeof raw?.email === "string" ? raw.email.trim().toLowerCase() : "";
    const phones = normalizePhones(Array.isArray(raw?.phones) ? raw.phones : [], homeCode).slice(0, 5);
    const fullName = text(raw?.fullName) ?? (email || phones[0]?.number || "");
    const candidate = { fullName, jobTitle: text(raw?.jobTitle) ?? undefined, company: text(raw?.company) ?? undefined, email: email || undefined, phones, location: text(raw?.location) ?? undefined, metAt: text(raw?.metAt) ?? undefined, privateNotes: text(raw?.privateNotes) ?? undefined };
    if (!fullName || contactError(candidate)) { invalid++; continue; }
    const keys = [...(email ? [`e:${email}`] : []), ...phones.map(p => `p:${digits(p.number)}`)];
    if (keys.some(key => seen.has(key))) { skipped++; continue; }
    keys.forEach(key => seen.add(key));
    toAdd.push({ ownerId: user.id, fullName, jobTitle: candidate.jobTitle ?? null, company: candidate.company ?? null, email: email || null, phoneE164: phones[0]?.number ?? null, phones, location: candidate.location ?? null, category: "Professional", source: "import", metAt: candidate.metAt ?? "Imported", privateNotes: candidate.privateNotes ?? null });
  }
  if (toAdd.length) await db.insert(contacts).values(toAdd);
  return NextResponse.json({ added: toAdd.length, skipped, invalid }, { status: 201 });
}
