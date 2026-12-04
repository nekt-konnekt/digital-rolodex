export type ExportContact = {
  fullName: string; jobTitle: string | null; company: string | null; email: string | null;
  phoneE164: string | null; phones: { label: string; number: string }[] | null; location: string | null;
  category: string | null; metAt: string | null; privateNotes: string | null; createdAt: Date;
};

// Older rows may only have phoneE164.
const phonesOf = (c: ExportContact) =>
  c.phones?.length ? c.phones : c.phoneE164 ? [{ label: "Mobile", number: c.phoneE164 }] : [];

function csvCell(value: string) {
  // Stop spreadsheets running text as a formula; plain phone numbers are left as they are.
  const safe = /^[=+\-@\t\r]/.test(value) && !/^\+[\d ]+$/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(rows: ExportContact[]) {
  const header = ["Name", "Job title", "Company", "Email", "Mobile", "Office", "WhatsApp", "Other phones", "Location", "Category", "Where you met", "Private note", "Date added"];
  const known = ["Mobile", "Office", "WhatsApp"];
  const lines = rows.map(c => {
    const phones = phonesOf(c);
    const byLabel = (label: string) => phones.filter(p => p.label === label).map(p => p.number).join("; ");
    const other = phones.filter(p => !known.includes(p.label)).map(p => p.number).join("; ");
    return [c.fullName, c.jobTitle, c.company, c.email, ...known.map(byLabel), other, c.location, c.category, c.metAt, c.privateNotes, c.createdAt.toISOString().slice(0, 10)]
      .map(v => csvCell(v ?? "")).join(",");
  });
  // The byte-order mark makes Excel read the file as UTF-8.
  return "\uFEFF" + [header.map(csvCell).join(","), ...lines].join("\r\n") + "\r\n";
}

const vText = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\;");

export function toVcard(rows: ExportContact[]) {
  const types: Record<string, string> = { Mobile: "CELL", Office: "WORK", WhatsApp: "CELL" };
  return rows.map(c => {
    const parts = c.fullName.trim().split(/\s+/);
    const family = parts.length > 1 ? parts.pop()! : "";
    const notes = [c.metAt && `Met: ${c.metAt}`, c.privateNotes].filter(Boolean).join("\n");
    return [
      "BEGIN:VCARD", "VERSION:3.0",
      `N:${vText(family)};${vText(parts.join(" "))};;;`,
      `FN:${vText(c.fullName)}`,
      c.company && `ORG:${vText(c.company)}`,
      c.jobTitle && `TITLE:${vText(c.jobTitle)}`,
      c.email && `EMAIL;TYPE=INTERNET:${vText(c.email)}`,
      ...phonesOf(c).map(p => `TEL;TYPE=${types[p.label] ?? "VOICE"}:${vText(p.number)}`),
      c.location && `ADR:;;;${vText(c.location)};;;`,
      notes && `NOTE:${vText(notes)}`,
      "END:VCARD",
    ].filter(Boolean).join("\r\n");
  }).join("\r\n") + (rows.length ? "\r\n" : "");
}
