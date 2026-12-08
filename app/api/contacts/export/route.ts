import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";
import { toCsv, toVcard } from "@/lib/export-contacts";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const format = new URL(request.url).searchParams.get("format") === "vcf" ? "vcf" : "csv";
  const rows = await db.select().from(contacts).where(eq(contacts.ownerId, user.id)).orderBy(asc(contacts.fullName));
  return new NextResponse(format === "vcf" ? toVcard(rows) : toCsv(rows), {
    headers: {
      "Content-Type": `text/${format === "vcf" ? "vcard" : "csv"}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="introdex-contacts-${new Date().toISOString().slice(0, 10)}.${format}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
