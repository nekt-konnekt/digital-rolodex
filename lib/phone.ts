const DEFAULT_CODE = "234";
// Country calling codes that are two digits long. 1 and 7 are single digits, the rest are three.
const TWO_DIGIT_CODES = new Set("20 27 30 31 32 33 34 36 39 40 41 43 44 45 46 47 48 49 51 52 53 54 55 56 57 58 60 61 62 63 64 65 66 81 82 84 86 90 91 92 93 94 95 98".split(" "));
// Places where a leading 0 is not simply swapped for the country code.
const NO_TRUNK_ZERO = new Set(["1", "7", "39"]);

/** The country calling code of an international number such as "+233 24 555 0198". Nigeria when unknown. */
export function callingCode(number: string | null | undefined) {
  const raw = number?.trim() ?? "";
  if (!raw.startsWith("+")) return DEFAULT_CODE;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8) return DEFAULT_CODE;
  if (digits[0] === "1" || digits[0] === "7") return digits[0];
  return TWO_DIGIT_CODES.has(digits.slice(0, 2)) ? digits.slice(0, 2) : digits.slice(0, 3);
}

/** Local numbers starting with 0 are read as belonging to the user's own country. */
export function normalizePhone(value: string, homeCode = DEFAULT_CODE) {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (raw.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith(homeCode) && digits.length >= 11) return `+${digits}`;
  if (digits.startsWith("0") && digits.length >= 10 && !NO_TRUNK_ZERO.has(homeCode)) return `+${homeCode}${digits.slice(1)}`;
  return raw;
}

export function normalizePhones(input: unknown, homeCode = DEFAULT_CODE) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((p): p is { label?: unknown; number: string } => !!p && typeof p === "object" && typeof p.number === "string")
    .map(p => ({ label: typeof p.label === "string" ? p.label.slice(0, 40) : "Other", number: normalizePhone(p.number, homeCode) }))
    .filter(p => p.number);
}
