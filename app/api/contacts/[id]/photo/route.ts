import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contactPhotos, contacts } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
const MAX_BYTES = 600 * 1024;
type Context = { params: Promise<{ id: string }> };

async function owned(userId: string, id: string) {
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return false;
  const [row] = await db.select({ id: contacts.id }).from(contacts).where(and(eq(contacts.id, id), eq(contacts.ownerId, userId))).limit(1);
  return !!row;
}

export async function GET(_request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!db || !(await owned(user.id, id))) return new NextResponse("Not found", { status: 404 });
  const [photo] = await db.select({ data: contactPhotos.data }).from(contactPhotos).where(eq(contactPhotos.contactId, id)).limit(1);
  if (!photo) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(photo.data, "base64"), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" } });
}

export async function PUT(request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!db || !(await owned(user.id, id))) return NextResponse.json({ error: "Contact not found." }, { status: 404 });
  const bytes = Buffer.from(await request.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_BYTES) return NextResponse.json({ error: "The card photo is too large." }, { status: 413 });
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return NextResponse.json({ error: "The card photo must be a JPEG." }, { status: 400 });
  const data = bytes.toString("base64");
  await db.insert(contactPhotos).values({ contactId: id, data }).onConflictDoUpdate({ target: contactPhotos.contactId, set: { data, createdAt: new Date() } });
  return NextResponse.json({ saved: true }, { status: 201 });
}

export async function DELETE(_request: Request, context: Context) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!db || !(await owned(user.id, id))) return NextResponse.json({ error: "Contact not found." }, { status: 404 });
  await db.delete(contactPhotos).where(eq(contactPhotos.contactId, id));
  return NextResponse.json({ deleted: true });
}
