import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts, reminders } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

async function owned(userId: string, id: string) {
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return false;
  const [row] = await db.select({ id: contacts.id }).from(contacts).where(and(eq(contacts.id, id), eq(contacts.ownerId, userId))).limit(1);
  return !!row;
}

// Sets or changes the follow-up date (and an optional short note) for one contact.
export async function PUT(request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!db || !(await owned(user.id, id))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => null);
  const dueOn = typeof body?.dueOn === "string" ? body.dueOn : "";
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(dueOn) && !Number.isNaN(Date.parse(`${dueOn}T00:00:00Z`)) && new Date(`${dueOn}T00:00:00Z`).toISOString().startsWith(dueOn);
  if (!valid) return NextResponse.json({ error: "Pick a valid date." }, { status: 400 });
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 200) : "";
  await db.insert(reminders).values({ contactId: id, dueOn, note: note || null }).onConflictDoUpdate({ target: reminders.contactId, set: { dueOn, note: note || null, createdAt: sql`now()` } });
  return NextResponse.json({ dueOn, note });
}

export async function DELETE(_request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!db || !(await owned(user.id, id))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(reminders).where(eq(reminders.contactId, id));
  return NextResponse.json({ removed: true });
}
