export type CardFields = { fullName: string; jobTitle: string; company: string; email: string; phoneE164: string; officePhone: string };

const honorific = /\b(Prof|Dr|Engr|Mr|Mrs|Ms|Barr|Arc|Pharm|Surv|Pastor|Rev|Chief|Alhaji|Alhaja)\b\.?\s+\p{L}/u;
const titles = /\b(CEO|CTO|CFO|COO|Founder|Co-Founder|Director|Manager|Lead|Engineer|Designer|Consultant|Partner|President|Officer|Developer|Analyst|Architect|Executive|Lecturer|Dean|Head of)\b/i;
const organisations = /\b(ltd|limited|llc|inc|plc|group|ventures|technologies|solutions|agency|studio|foundation|bank|university|polytechnic|college|institute|ministry|enterprises)\b/i;
const notName = /\b(www|http|email|e-mail|phone|mobile|tel|address|dept|department|faculty|systems|engineering|technology|state|street|road|nigeria|and|of)\b/i;

/** A name is two to four capitalised words. Anything else is more likely OCR noise, so leave the field empty. */
function looksLikeName(line: string) {
  const words = line.split(/\s+/);
  return words.length >= 2 && words.length <= 4 && !notName.test(line)
    && words.every(word => /^\p{Lu}[\p{L}'’.-]*$/u.test(word))
    && words.filter(word => /\p{L}{3,}/u.test(word)).length >= 2;
}

export function extractCardFields(text: string): CardFields {
  const clean = text.replace(/\(\s*@/g, "@");
  const lines = clean.split(/\r?\n/).map(line => line.replace(/^[^\p{L}\p{N}+(]+|[^\p{L}\p{N}.)]+$/gu, "").trim()).filter(line => line.length > 1);
  const email = clean.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";
  const phones = [...new Set((clean.match(/\+?\(?\d[\d() .-]{7,}\d/g) ?? []).filter(value => {
    const length = value.replace(/\D/g, "").length;
    return length >= 10 && length <= 15;
  }).map(value => value.trim()))];
  const titled = lines.find(line => honorific.test(line));
  const jobTitle = lines.find(line => line !== titled && titles.test(line) && !organisations.test(line)) ?? "";
  const company = lines.find(line => line !== titled && organisations.test(line) && !line.includes("@")) ?? "";
  const fullName = titled?.slice(titled.search(honorific))
    ?? lines.find(line => line !== jobTitle && line !== company && looksLikeName(line)) ?? "";
  return { fullName, jobTitle, company, email, phoneE164: phones[0] ?? "", officePhone: phones[1] ?? "" };
}

/** Rates how much readable content an OCR pass produced, used to pick the right way up. */
export function scoreOcr(text: string, confidence: number) {
  const words = text.split(/\s+/).filter(word => /^\p{L}{3,}[.,:]?$/u.test(word)).length;
  const found = extractCardFields(text);
  return words * (confidence / 100) + (found.email ? 15 : 0) + (found.phoneE164 ? 10 : 0);
}
