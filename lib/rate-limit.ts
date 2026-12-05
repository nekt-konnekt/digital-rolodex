import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import type { Rule } from "@/lib/rate-limit-rules";

/** Vercel sets these headers itself, so visitors cannot choose their own value. */
export function clientIp(request: Request) {
  return request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/**
 * Counts the request against each rule and returns a 429 response once one is over its limit.
 * If the counter cannot be read the request is let through, so a database fault never locks people out.
 */
export async function limited(rules: Rule[]) {
  if (!db) return null;
  try {
    for (const { scope, by, limit, windowSeconds } of rules) {
      // Only a hash is stored, never the address or email itself.
      const key = `${scope}:${createHash("sha256").update(by).digest("hex")}`;
      const result = await db.execute(sql`
        insert into rate_limits (key, count, reset_at) values (${key}, 1, now() + make_interval(secs => ${windowSeconds}))
        on conflict (key) do update set
          count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
          reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
        returning count, ceil(extract(epoch from reset_at - now()))::int as retry_after`);
      const row = result.rows[0] as { count: number; retry_after: number };
      if (row.count > limit) {
        const message = `Too many attempts. Try again in ${Math.max(1, Math.ceil(row.retry_after / 60))} min.`;
        return NextResponse.json({ message, error: message, code: "TOO_MANY_REQUESTS" }, { status: 429, headers: { "Retry-After": String(row.retry_after) } });
      }
    }
    if (Math.random() < 0.01) await db.execute(sql`delete from rate_limits where reset_at < now() - interval '1 day'`);
  } catch (error) {
    console.error("Rate limit check failed", error);
  }
  return null;
}
