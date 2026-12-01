import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function requireAppUser() {
  const result = await auth.getSession();
  const authUser = result.data?.user;
  if (!authUser) return null;
  if (!db) throw new Error("DATABASE_URL is not configured");
  const [existing] = await db.select().from(users).where(eq(users.authUserId, authUser.id)).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(users).values({ authUserId: authUser.id, email: authUser.email, displayName: authUser.name ?? null }).onConflictDoUpdate({ target: users.authUserId, set: { email: authUser.email, displayName: authUser.name ?? null, updatedAt: new Date() } }).returning();
  return created;
}
