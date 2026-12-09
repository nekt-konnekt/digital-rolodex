import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts, identityProfiles, users } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

// Removes this user's Introdex data. The page then removes the sign-in record held by Neon Auth.
export async function DELETE(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (body?.confirm !== "DELETE") return NextResponse.json({ error: "Type DELETE to confirm." }, { status: 400 });
  await db.batch([
    db.delete(contacts).where(eq(contacts.ownerId, user.id)),
    db.delete(identityProfiles).where(eq(identityProfiles.userId, user.id)),
    db.delete(users).where(eq(users.id, user.id)),
  ]);
  return NextResponse.json({ deleted: true });
}
