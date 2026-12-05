import { auth } from "@/lib/auth/server";
import { authRules } from "@/lib/rate-limit-rules";
import { clientIp, limited } from "@/lib/rate-limit";

const handlers = auth.handler();
export const GET = handlers.GET;

export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join("/");
  const body = await request.clone().json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const blocked = await limited(authRules(path, clientIp(request), email));
  return blocked ?? handlers.POST(request, context);
}
