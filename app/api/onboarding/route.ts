import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { identityProfiles, users } from "@/lib/db/schema";
import { requireAppUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

const goals = ["digitise", "share", "organise"] as const;

export async function GET() {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const [profile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, user.id)).limit(1);
  return NextResponse.json({
    completed: user.onboardingCompleted,
    goal: user.onboardingGoal,
    displayName: user.displayName ?? "",
    profile: profile ?? null,
  });
}

export async function POST(request: Request) {
  const user = await requireAppUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please check the information and try again." }, { status: 400 });
  }

  const goal = typeof body.goal === "string" && goals.includes(body.goal as (typeof goals)[number]) ? body.goal : null;
  const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) || null : null;
  const displayName = clean(body.displayName, 160);
  const headline = clean(body.headline, 180);
  const company = clean(body.company, 180);
  const publicEmail = clean(body.publicEmail, 320);
  const publicPhone = clean(body.publicPhone, 20);

  await db.update(users).set({
    ...(displayName ? { displayName } : {}),
    onboardingGoal: goal,
    onboardingCompleted: true,
    updatedAt: new Date(),
  }).where(eq(users.id, user.id));

  await db.insert(identityProfiles).values({
    userId: user.id,
    headline,
    company,
    publicEmail,
    publicPhone,
    updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: identityProfiles.userId,
    set: { headline, company, publicEmail, publicPhone, updatedAt: new Date() },
  });

  return NextResponse.json({ success: true, completed: true, goal });
}
