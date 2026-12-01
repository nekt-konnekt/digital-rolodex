import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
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
  const [created] = await db.insert(contacts).values({ ownerId: user.id, fullName, jobTitle: body.jobTitle ?? null, company: body.company ?? null, email: body.email ?? null, phoneE164: body.phoneE164 ?? null, location: body.location ?? null, category: body.category ?? "Professional", source: body.source ?? "manual", metAt: body.metAt ?? null, privateNotes: body.privateNotes ?? null }).returning();
  return NextResponse.json({ contact: created }, { status: 201 });
}
