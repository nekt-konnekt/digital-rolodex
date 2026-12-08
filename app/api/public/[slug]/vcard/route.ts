import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { identityProfiles, users } from "@/lib/db/schema";
import { clientIp, limited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!db) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  const blocked = await limited([{ scope: "vcard", by: clientIp(request), limit: 60, windowSeconds: 600 }]);
  if (blocked) return blocked;
  const [user] = await db.select({ id: users.id, displayName: users.displayName }).from(users).where(eq(users.slug, slug)).limit(1);
  if (!user) return new NextResponse("Not found", { status: 404 });
  const [profile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, user.id)).limit(1);
  if (!profile?.isPublished) return new NextResponse("Not found", { status: 404 });
  const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escape(user.displayName || "Introdex member")}`];
  if (profile.company) lines.push(`ORG:${escape(profile.company)}`);
  if (profile.headline) lines.push(`TITLE:${escape(profile.headline)}`);
  if (profile.publicEmail) lines.push(`EMAIL;TYPE=INTERNET,WORK:${escape(profile.publicEmail)}`);
  if (profile.publicPhone) lines.push(`TEL;TYPE=CELL:${escape(profile.publicPhone)}`);
  if (profile.website) lines.push(`URL:${escape(/^https?:\/\//i.test(profile.website) ? profile.website : `https://${profile.website}`)}`);
  lines.push("END:VCARD");
  return new NextResponse(lines.join("\r\n"), { headers: { "Content-Type": "text/vcard; charset=utf-8", "Content-Disposition": `attachment; filename="${slug}.vcf"`, "Cache-Control": "no-store" } });
}
