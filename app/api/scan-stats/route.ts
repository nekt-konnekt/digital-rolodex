import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { scanStats } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
const FIELDS = new Set(["fullName", "jobTitle", "company", "email", "phoneE164", "officePhone", "whatsappPhone", "website", "location", "address"]);
const names = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && FIELDS.has(v)) : []).slice(0, 12);

// Counts only. The caller must be signed in, but who they are is not stored.
export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  const read = names(body.read), corrected = names(body.corrected), missed = names(body.missed);
  await db.insert(scanStats).values({ fieldsRead: read.length, fieldsCorrected: corrected.length, fieldsMissed: missed.length, corrected: corrected.join(","), missed: missed.join(",") });
  return NextResponse.json({ ok: true });
}
