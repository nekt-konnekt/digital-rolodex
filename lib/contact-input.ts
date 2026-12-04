import { z } from "zod";

// Length limits mirror the column sizes in lib/db/schema.ts.
const text = (max: number, label: string) => z.string().max(max, `${label} is too long.`).nullish();
const phone = z.string().nullish().refine(
  v => { const n = v?.replace(/[\s().-]/g, "") ?? ""; return !n || /^\+?\d{3,19}$/.test(n); },
  "Enter one phone number per field, digits only (a leading + is fine).",
);

const contact = z.object({
  fullName: z.string().trim().min(1, "A name is required.").max(200, "Name is too long."),
  jobTitle: text(160, "Job title"),
  company: text(200, "Company"),
  email: z.union([z.literal(""), z.string().trim().max(320).email("Enter a valid email address.")]).nullish(),
  phoneE164: phone,
  phones: z.array(z.object({ label: z.string().optional(), number: phone })).max(5, "Too many phone numbers.").optional(),
  location: text(200, "Location"),
  category: text(60, "Category"),
  source: text(40, "Source"),
  metAt: text(200, "Where you met"),
  privateNotes: text(10000, "Note"),
});

/** Returns a message for the first invalid field, or null when the input is acceptable. */
export function contactError(body: unknown, partial = false) {
  const result = (partial ? contact.partial() : contact).safeParse(body);
  return result.success ? null : result.error.issues[0].message;
}
