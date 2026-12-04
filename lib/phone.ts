// Current behaviour: local numbers starting with 0 are treated as Nigerian.
// TODO: replace with a per-user default country before launching outside Nigeria.
export function normalizePhone(value: string) {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (raw.startsWith("+") || digits.startsWith("234")) return `+${digits}`;
  if (digits.startsWith("0") && digits.length >= 10) return `+234${digits.slice(1)}`;
  return raw;
}

export function normalizePhones(input: unknown) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((p): p is { label?: unknown; number: string } => !!p && typeof p === "object" && typeof p.number === "string")
    .map(p => ({ label: typeof p.label === "string" ? p.label.slice(0, 40) : "Other", number: normalizePhone(p.number) }))
    .filter(p => p.number);
}
