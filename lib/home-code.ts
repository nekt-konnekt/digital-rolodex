import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { identityProfiles } from "@/lib/db/schema";
import { callingCode } from "@/lib/phone";

/** The user's country calling code, taken from the phone number on their profile. */
export async function homeCallingCode(userId: string) {
  if (!db) return callingCode(null);
  const [profile] = await db.select({ phone: identityProfiles.publicPhone }).from(identityProfiles).where(eq(identityProfiles.userId, userId)).limit(1);
  return callingCode(profile?.phone);
}
