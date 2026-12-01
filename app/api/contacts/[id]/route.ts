import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { id } = await context.params;
  const body = await request.json();
  const allowed = ["fullName","jobTitle","company","email","phoneE164","location","category","source","metAt","privateNotes"] as const;
  const values: Record<string, unknown> = {};
  for (const key of allowed) if (key in body) values[key === "fullName" ? "fullName" : key] = body[key];
  if (typeof values.fullName === "string" && !(values.fullName as string).trim()) return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
  const [updated] = await db.update(contacts).set({ ...values, updatedAt: new Date() }).where(and(eq(contacts.id, id), eq(contacts.ownerId, user.id))).returning();
  if (!updated) return NextResponse.json({ error: "Contact not found." }, { status: 404 });
  return NextResponse.json({ contact: updated });
}
export async function DELETE(_request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { id } = await context.params;
  const [deleted] = await db.delete(contacts).where(and(eq(contacts.id, id), eq(contacts.ownerId, user.id))).returning({ id: contacts.id });
  if (!deleted) return NextResponse.json({ error: "Contact not found." }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
