import { NextResponse } from "next/server";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
export async function GET() {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const rows = await db.select().from(contacts).where(eq(contacts.ownerId, user.id)).orderBy(desc(contacts.createdAt));
  return NextResponse.json({ contacts: rows });
}

export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const body = await request.json();
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (!fullName || fullName.length > 200) return NextResponse.json({ error: "A valid full name is required." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const rawPhone = typeof body.phoneE164 === "string" ? body.phoneE164.trim() : "";
  const phoneDigits = rawPhone.replace(/\D/g, "");
  const phoneE164 = !phoneDigits ? "" : rawPhone.startsWith("+") ? `+${phoneDigits}` : phoneDigits.startsWith("234") ? `+${phoneDigits}` : phoneDigits.startsWith("0") && phoneDigits.length >= 10 ? `+234${phoneDigits.slice(1)}` : rawPhone;
  const phoneCandidates = [...new Set([phoneE164, rawPhone].filter(Boolean))];
  if (body.allowDuplicate !== true && (email || phoneE164)) {
    const matches = await db.select({ id: contacts.id, fullName: contacts.fullName, email: contacts.email, phoneE164: contacts.phoneE164 }).from(contacts).where(and(eq(contacts.ownerId, user.id), or(
      ...(email ? [ilike(contacts.email, email)] : []),
      ...(phoneCandidates.length ? [inArray(contacts.phoneE164, phoneCandidates)] : [])
    ))).limit(1);
    if (matches.length) return NextResponse.json({ error: "This contact may already exist in your Rolodex.", duplicate: matches[0] }, { status: 409 });
  }
  const [created] = await db.insert(contacts).values({ ownerId: user.id, fullName, jobTitle: body.jobTitle ?? null, company: body.company ?? null, email: email || null, phoneE164: phoneE164 || null, location: body.location ?? null, category: body.category ?? "Professional", source: body.source ?? "manual", metAt: body.metAt ?? null, privateNotes: body.privateNotes ?? null }).returning();
  return NextResponse.json({ contact: created }, { status: 201 });
}
