import { NextResponse } from "next/server";
import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { contactPhotos, contacts, reminders } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";
import { contactError } from "@/lib/contact-input";
import { normalizePhone, normalizePhones } from "@/lib/phone";
import { homeCallingCode } from "@/lib/home-code";

export const dynamic = "force-dynamic";
export async function GET() {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const rows = await db.select().from(contacts).where(eq(contacts.ownerId, user.id)).orderBy(desc(contacts.createdAt));
  const withPhoto = new Set((await db.select({ id: contactPhotos.contactId }).from(contactPhotos).innerJoin(contacts, eq(contacts.id, contactPhotos.contactId)).where(eq(contacts.ownerId, user.id))).map(r => r.id));
  const due = new Map((await db.select({ id: reminders.contactId, dueOn: reminders.dueOn, note: reminders.note }).from(reminders).innerJoin(contacts, eq(contacts.id, reminders.contactId)).where(eq(contacts.ownerId, user.id))).map(r => [r.id, r]));
  return NextResponse.json({ contacts: rows.map(row => ({ ...row, hasPhoto: withPhoto.has(row.id), remindOn: due.get(row.id)?.dueOn ?? null, remindNote: due.get(row.id)?.note ?? null })) });
}

export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const body = await request.json().catch(() => null);
  const invalid = contactError(body);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (!fullName || fullName.length > 200) return NextResponse.json({ error: "A valid full name is required." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const rawPhone = typeof body.phoneE164 === "string" ? body.phoneE164.trim() : "";
  const homeCode = await homeCallingCode(user.id);
  const phoneE164 = normalizePhone(rawPhone, homeCode);
  const submittedPhones = normalizePhones(body.phones, homeCode);
  const phoneList = submittedPhones.length ? submittedPhones : (phoneE164 ? [{ label: "Mobile", number: phoneE164 }] : []);
  const phoneCandidates = [...new Set([phoneE164, rawPhone, ...phoneList.map(p => p.number)].filter(Boolean))];
  if (body.allowDuplicate !== true && (email || phoneCandidates.length)) {
    const matches = await db.select({ id: contacts.id, fullName: contacts.fullName, email: contacts.email, phoneE164: contacts.phoneE164 }).from(contacts).where(and(eq(contacts.ownerId, user.id), or(
      ...(email ? [ilike(contacts.email, email)] : []),
      ...(phoneCandidates.length ? [inArray(contacts.phoneE164, phoneCandidates)] : []),
      // Also match office, WhatsApp and other secondary numbers.
      ...phoneCandidates.map(number => sql`${contacts.phones} @> ${JSON.stringify([{ number }])}::jsonb`)
    ))).limit(1);
    if (matches.length) return NextResponse.json({ error: "This contact may already exist in your Introdex.", duplicate: matches[0] }, { status: 409 });
  }
  const [created] = await db.insert(contacts).values({ ownerId: user.id, fullName, jobTitle: body.jobTitle ?? null, company: body.company ?? null, email: email || null, phoneE164: phoneList[0]?.number || phoneE164 || null, phones: phoneList, location: body.location ?? null, category: body.category ?? "Professional", source: body.source ?? "manual", metAt: body.metAt ?? null, privateNotes: body.privateNotes ?? null }).returning();
  return NextResponse.json({ contact: created }, { status: 201 });
}
