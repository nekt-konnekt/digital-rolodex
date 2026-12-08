import { NextResponse } from "next/server";
import { and, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts, identityProfiles, users } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";
import { limited } from "@/lib/rate-limit";
import { normalizePhone } from "@/lib/phone";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ slug: string }> };

export async function POST(_request: Request, context: Context) {
  const owner = await requireAppUser();
  if (!owner) return NextResponse.json({ error: "Sign in to save this identity to your Introdex." }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  const blocked = await limited([{ scope: "save", by: owner.id, limit: 60, windowSeconds: 600 }]);
  if (blocked) return blocked;

  const { slug } = await context.params;
  const [person] = await db.select({ id: users.id, displayName: users.displayName }).from(users).where(eq(users.slug, slug)).limit(1);
  if (!person) return NextResponse.json({ error: "This identity could not be found." }, { status: 404 });
  if (person.id === owner.id) return NextResponse.json({ error: "This is your own identity." }, { status: 400 });

  const [profile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, person.id)).limit(1);
  if (!profile?.isPublished) return NextResponse.json({ error: "This identity is not currently public." }, { status: 404 });

  const email = profile.publicEmail?.trim().toLowerCase() || null;
  const phone = normalizePhone(profile.publicPhone ?? "") || null;
  const conditions = [];
  if (email) conditions.push(eq(contacts.email, email));
  if (phone) conditions.push(eq(contacts.phoneE164, phone));
  if (conditions.length) {
    const [existing] = await db.select({ id: contacts.id }).from(contacts).where(and(eq(contacts.ownerId, owner.id), or(...conditions))).limit(1);
    if (existing) return NextResponse.json({ saved: true, alreadySaved: true, contactId: existing.id });
  }

  const [created] = await db.insert(contacts).values({
    ownerId: owner.id,
    fullName: person.displayName || "Introdex member",
    jobTitle: profile.headline,
    company: profile.company,
    email,
    phoneE164: phone,
    phones: phone ? [{ label: "Mobile", number: phone }] : [],
    // Contacts have no website column yet, so keep it in the note.
    privateNotes: profile.website ? `Website: ${profile.website}` : null,
    category: "Professional",
    source: "introdex",
    metAt: "Shared via Introdex",
  }).returning({ id: contacts.id });

  return NextResponse.json({ saved: true, alreadySaved: false, contactId: created.id }, { status: 201 });
}
