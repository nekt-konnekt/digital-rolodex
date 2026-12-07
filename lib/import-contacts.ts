export type ImportRow = { fullName: string; jobTitle: string; company: string; email: string; phones: { label: string; number: string }[]; location: string; metAt: string; privateNotes: string };

const blank = (): ImportRow => ({ fullName: "", jobTitle: "", company: "", email: "", phones: [], location: "", metAt: "", privateNotes: "" });
const vUnescape = (value: string) => value.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();

/** Reads vCard 2.1, 3.0 and 4.0 text, including folded lines. Photos and other fields are ignored. */
export function parseVcard(text: string): ImportRow[] {
  const lines = text.replace(/^﻿/, "").replace(/\r\n|\r/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const rows: ImportRow[] = [];
  let row: ImportRow | null = null;
  for (const line of lines) {
    const upper = line.trim().toUpperCase();
    if (upper === "BEGIN:VCARD") { row = blank(); continue; }
    if (upper === "END:VCARD") { if (row && (row.fullName || row.email || row.phones.length)) rows.push(row); row = null; continue; }
    if (!row) continue;
    const colon = line.indexOf(":");
    if (colon < 1) continue;
    const [property, ...params] = line.slice(0, colon).split(";");
    const name = property.split(".").pop()!.toUpperCase();
    const value = line.slice(colon + 1);
    if (name === "FN") row.fullName = vUnescape(value);
    else if (name === "N" && !row.fullName) { const [family = "", given = ""] = value.split(";"); row.fullName = vUnescape(`${given} ${family}`).replace(/\s+/g, " "); }
    else if (name === "ORG") row.company = vUnescape(value.split(";")[0]);
    else if (name === "TITLE") row.jobTitle = vUnescape(value);
    else if (name === "EMAIL" && !row.email) row.email = vUnescape(value);
    else if (name === "TEL") {
      const kinds = params.join(";").toUpperCase();
      row.phones.push({ label: /WORK/.test(kinds) ? "Office" : /CELL|MOBILE/.test(kinds) ? "Mobile" : "Other", number: vUnescape(value).replace(/^tel:/i, "") });
    } else if (name === "ADR" && !row.location) row.location = vUnescape(value.split(";").filter(Boolean).slice(-3).join(", "));
    else if (name === "NOTE") row.privateNotes = vUnescape(value);
  }
  return rows;
}

/** Splits CSV text into rows, handling quotes and line breaks inside quotes. */
function csvRows(text: string) {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const source = text.replace(/^﻿/, "");
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) { if (c === '"') { if (source[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === "," || c === ";") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && source[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(v => v.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell);
  if (row.some(v => v.trim())) rows.push(row);
  return rows;
}

const norm = (header: string) => header.toLowerCase().replace(/[^a-z0-9]/g, "");
// Headers from this app's own export, Google Contacts and common spreadsheets.
const columns: Record<string, keyof ImportRow | "mobile" | "office" | "whatsapp" | "phone" | "first" | "last"> = {
  name: "fullName", fullname: "fullName", displayname: "fullName", contactname: "fullName", firstname: "first", givenname: "first", lastname: "last", familyname: "last", surname: "last",
  jobtitle: "jobTitle", title: "jobTitle", role: "jobTitle", position: "jobTitle", company: "company", organization: "company", organisation: "company", companyname: "company", org: "company",
  email: "email", emailaddress: "email", email1value: "email", workemail: "email", mobile: "mobile", cell: "mobile", mobilephone: "mobile", mobilenumber: "mobile", phone: "phone", phonenumber: "phone", phone1value: "phone", tel: "phone", telephone: "phone",
  office: "office", workphone: "office", whatsapp: "whatsapp", whatsappnumber: "whatsapp", location: "location", city: "location", address: "location",
  wheredidyoumeet: "metAt", whereyoumet: "metAt", wheredidyoumeetthem: "metAt", metat: "metAt", privatenote: "privateNotes", notes: "privateNotes", note: "privateNotes",
};

export function parseCsv(text: string): ImportRow[] {
  const table = csvRows(text);
  if (table.length < 2) return [];
  const map = table[0].map(h => columns[norm(h)]);
  if (!map.some(Boolean)) return [];
  const rows: ImportRow[] = [];
  for (const cells of table.slice(1)) {
    const row = blank();
    let first = "", last = "";
    cells.forEach((raw, i) => {
      const value = raw.trim();
      const field = map[i];
      if (!value || !field) return;
      if (field === "first") first = value;
      else if (field === "last") last = value;
      else if (field === "mobile" || field === "office" || field === "whatsapp" || field === "phone") {
        const label = field === "mobile" ? "Mobile" : field === "office" ? "Office" : field === "whatsapp" ? "WhatsApp" : "Other";
        for (const number of value.split(/\s*;\s*|\s*\/\s*/).filter(Boolean)) row.phones.push({ label, number });
      } else if (!row[field as keyof ImportRow] || typeof row[field as keyof ImportRow] === "string") (row as Record<string, unknown>)[field] = row[field as keyof ImportRow] || value;
    });
    if (!row.fullName) row.fullName = `${first} ${last}`.trim();
    if (row.fullName || row.email || row.phones.length) rows.push(row);
  }
  return rows;
}

export function parseContactFile(name: string, text: string) {
  return /\.vcf$/i.test(name) || /BEGIN:VCARD/i.test(text.slice(0, 2000)) ? parseVcard(text) : parseCsv(text);
}
