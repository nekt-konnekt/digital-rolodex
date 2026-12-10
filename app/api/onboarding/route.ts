import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { identityProfiles, users } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";
const goals = ["digitise", "share", "organise"] as const;
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) || null : null;
const reserved = new Set(["app", "api", "auth", "u", "privacy", "admin", "introdex", "settings", "login", "sign-in", "sign-up", "support", "help", "about", "terms", "static", "public", "www"]);
const slugOk = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length >= 3 && value.length <= 40 && !reserved.has(value);
const slugBase = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36).replace(/-$/, "");
/** A clean name-based link: tomori-olakunle, then tomori-olakunle-2 if that is taken. */
async function freeSlug(value: string, userId: string) {
  const base = slugOk(slugBase(value)) ? slugBase(value) : "member";
  for (let n = 1; n <= 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const [taken] = await db!.select({ id: users.id }).from(users).where(eq(users.slug, candidate)).limit(1);
    if (!taken || taken.id === userId) return candidate;
  }
  return `${base}-${userId.slice(0, 6)}`;
}
export async function GET() {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const [profile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, user.id)).limit(1);
  return NextResponse.json({ completed: user.onboardingCompleted, goal: user.onboardingGoal, displayName: user.displayName ?? "", slug: user.slug, profile: profile ?? null });
}
export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Please check the information and try again." }, { status: 400 }); }
  const goal = typeof body.goal === "string" && goals.includes(body.goal as (typeof goals)[number]) ? body.goal : user.onboardingGoal;
  const displayName = clean(body.displayName, 160) ?? user.displayName;
  if (!displayName) return NextResponse.json({ error: "Add your name to create your public identity." }, { status: 400 });
  const headline = clean(body.headline, 180), company = clean(body.company, 180), bio = clean(body.bio, 1200);
  const publicEmail = clean(body.publicEmail, 320), publicPhone = clean(body.publicPhone, 20), website = clean(body.website, 500);
  let slug = user.slug || await freeSlug(displayName, user.id);
  if (typeof body.slug === "string" && body.slug.trim().toLowerCase() !== slug) {
    const wanted = body.slug.trim().toLowerCase();
    if (!slugOk(wanted)) return NextResponse.json({ error: "Your link can use letters, numbers and hyphens, 3 to 40 characters, and cannot be a reserved word." }, { status: 400 });
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.slug, wanted)).limit(1);
    if (taken && taken.id !== user.id) return NextResponse.json({ error: "That link is already taken. Try another." }, { status: 409 });
    slug = wanted;
  }
  const [currentProfile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, user.id)).limit(1);
  const isPublished = typeof body.isPublished === "boolean" ? body.isPublished : (currentProfile?.isPublished ?? false);
  await db.update(users).set({ displayName, slug, onboardingGoal: goal, onboardingCompleted: true, updatedAt: new Date() }).where(eq(users.id, user.id));
  await db.insert(identityProfiles).values({ userId: user.id, headline, company, bio, publicEmail, publicPhone, website, isPublished, updatedAt: new Date() }).onConflictDoUpdate({
    target: identityProfiles.userId,
    set: { headline, company, bio, publicEmail, publicPhone, website, isPublished, updatedAt: new Date() },
  });
  return NextResponse.json({ success: true, completed: true, goal, displayName, slug, isPublished });
}
