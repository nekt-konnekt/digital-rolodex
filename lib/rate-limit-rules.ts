export type Rule = { scope: string; by: string; limit: number; windowSeconds: number };

// Mobile networks put many people behind one address, so address-only limits are generous.
export function authRules(path: string, ip: string, email: string): Rule[] {
  const rule = (scope: string, by: string, limit: number, minutes: number): Rule => ({ scope, by, limit, windowSeconds: minutes * 60 });
  if (path === "sign-in/email") return [rule("sign-in", `${ip}|${email}`, 10, 10), rule("sign-in-ip", ip, 100, 10)];
  if (path === "sign-up/email") return [rule("sign-up", ip, 20, 60)];
  if (path === "request-password-reset" || path === "forget-password") return [rule("reset-email", email, 3, 15), rule("reset-ip", ip, 20, 60)];
  if (path === "reset-password") return [rule("reset-password", ip, 20, 10)];
  return [rule("auth", ip, 200, 10)];
}
