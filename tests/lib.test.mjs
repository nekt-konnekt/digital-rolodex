import test from "node:test";
import assert from "node:assert/strict";
import { callingCode, normalizePhone, normalizePhones } from "../lib/phone.ts";
import { toCsv, toVcard } from "../lib/export-contacts.ts";
import { parseCsv, parseVcard } from "../lib/import-contacts.ts";
import { authRules } from "../lib/rate-limit-rules.ts";
import { extractCardFields, scoreOcr } from "../lib/card-fields.ts";

test("phone normalisation", () => {
  assert.equal(normalizePhone("0803 123 4567"), "+2348031234567");
  assert.equal(normalizePhone("+233 24 555 0198"), "+233245550198");
  assert.equal(normalizePhone(""), "");
  assert.deepEqual(normalizePhones([null, { number: "" }, { label: "Office", number: "+1 555 0100" }]), [{ label: "Office", number: "+15550100" }]);
});

const row = { fullName: "Ada Okafor", jobTitle: null, company: "A, B", email: null, phoneE164: "+2348031234567", phones: [], location: null, category: null, metAt: null, privateNotes: "=1+1", createdAt: new Date("2026-12-04") };

test("exports escape text", () => {
  assert.match(toCsv([row]), /"'=1\+1"/);
  assert.match(toVcard([row]), /ORG:A\\, B/);
  assert.equal(toVcard([]), "");
});

test("card text parsing", () => {
  const card = extractCardFields("Prof. Jane Example\nUNIVERSITY OF EXAMPLE\n| E-mail: jane(@example.edu.ng\nTel: +234 7000000001; +234 8000000002");
  assert.equal(card.fullName, "Prof. Jane Example");
  assert.equal(card.company, "UNIVERSITY OF EXAMPLE");
  assert.equal(card.email, "jane@example.edu.ng");
  assert.equal(card.phoneE164, "+234 7000000001");
  assert.equal(card.officePhone, "+234 8000000002");
  assert.equal(extractCardFields("EE CRE g k\n~~ aq").fullName, "");
  assert.ok(scoreOcr("Example University Engineering\njane@example.com", 80) > scoreOcr("aq ~ EE g k", 40));
});

test("local numbers follow the user's country", () => {
  assert.equal(callingCode("+233 24 555 0198"), "233");
  assert.equal(callingCode("+44 20 7946 0958"), "44");
  assert.equal(callingCode("+1 202 555 0100"), "1");
  assert.equal(callingCode("0803 123 4567"), "234");
  assert.equal(callingCode(null), "234");
  assert.equal(normalizePhone("024 555 0198", "233"), "+233245550198");
  assert.equal(normalizePhone("233245550198", "233"), "+233245550198");
  assert.equal(normalizePhone("00 44 20 7946 0958", "233"), "+442079460958");
  assert.equal(normalizePhone("02 0255 5010", "1"), "02 0255 5010");
  assert.equal(normalizePhone("2348031234567"), "+2348031234567");
});

test("auth rate limit rules", () => {
  const signIn = authRules("sign-in/email", "1.2.3.4", "a@example.com");
  assert.deepEqual(signIn.map(r => [r.scope, r.limit]), [["sign-in", 10], ["sign-in-ip", 100]]);
  assert.equal(authRules("request-password-reset", "1.2.3.4", "a@example.com")[0].by, "a@example.com");
  assert.equal(authRules("sign-out", "1.2.3.4", "")[0].scope, "auth");
});

test("card text from a photo with noise", () => {
  const text = "En Be. a fe od\nANGER Ff TR a.\nf Oyewole Oyediran _\n- Sales Manager l SUNWVODA\n: 2 EN\nLe Mobile: +2348163003320 NERCH\n7 WhatsApp: +2348163553909\nBE Email: oyewole@sunwoda.com\n; Sunwoda Energy Technology Co., Ltd.\n/ e 18 Tangjia South Road, Guangming District,\nShenzhen, Guangdong Province, China\n[= www.sunwodaenergy.com";
  const card = extractCardFields(text);
  assert.equal(card.fullName, "Oyewole Oyediran");
  assert.equal(card.jobTitle, "Sales Manager");
  assert.equal(card.company, "Sunwoda Energy Technology Co., Ltd.");
  assert.equal(card.email, "oyewole@sunwoda.com");
  assert.equal(card.phoneE164, "+2348163003320");
  assert.equal(card.whatsappPhone, "+2348163553909");
  assert.equal(card.officePhone, "");
});

test("noise at the start of a line is dropped", () => {
  assert.equal(extractCardFields("he Sales Manager\nIi Oyewole Oyediran").jobTitle, "Sales Manager");
  assert.equal(extractCardFields("Ii Oyewole Oyediran\nSales Manager").fullName, "Oyewole Oyediran");
});

test("contact import parsing", () => {
  const vcf = "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Ada Okafor\r\nORG:Okafor Ltd;\r\nTITLE:Director\r\nEMAIL;TYPE=INTERNET:ada@okafor.com\r\nTEL;TYPE=CELL:+234 803 000 0001\r\nTEL;TYPE=WORK:01 234 5678\r\nNOTE:Met at expo\\, Lagos\r\nEND:VCARD\r\nBEGIN:VCARD\r\nVERSION:2.1\r\nN:Bello;Musa;;;\r\nTEL;CELL:08031112222\r\nEND:VCARD\r\n";
  const rows = parseVcard(vcf);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].fullName, "Ada Okafor");
  assert.equal(rows[0].company, "Okafor Ltd");
  assert.deepEqual(rows[0].phones.map(p => p.label), ["Mobile", "Office"]);
  assert.equal(rows[0].privateNotes, "Met at expo, Lagos");
  assert.equal(rows[1].fullName, "Musa Bello");
  const csv = parseCsv('First Name,Last Name,Organization,E-mail Address,Mobile\n"Ada","Okafor","Okafor, Ltd",ada@okafor.com,+2348030000001\n,,,,\n');
  assert.equal(csv.length, 1);
  assert.equal(csv[0].fullName, "Ada Okafor");
  assert.equal(csv[0].company, "Okafor, Ltd");
  assert.equal(csv[0].phones[0].label, "Mobile");
  const own = parseCsv(toCsv([{ fullName: "Zed Zee", jobTitle: "CEO", company: "Z", email: "z@z.com", phoneE164: "+2348000000000", phones: [{ label: "Office", number: "+2341000000" }], location: null, category: null, metAt: "Expo", privateNotes: "Hi", createdAt: new Date() }]));
  assert.equal(own[0].fullName, "Zed Zee");
  assert.equal(own[0].metAt, "Expo");
  assert.equal(parseCsv("foo,bar\n1,2").length, 0);
});

test("card name is checked against the email and stray company fragments are dropped", () => {
  const garbled = "Duel Tulelis Af\n(ENERGY SYSTEMS MODELLING, EXERGY)\nfi, UNIVERSITY OF CALABAR\nPMB 1115, CALABAR\nE-mail: fidelisabam@unical.edu.ng\nTel: +234 7038236800; +234 8023081940";
  const fields = extractCardFields(garbled);
  assert.equal(fields.fullName, "Fidelis Abam");
  assert.equal(fields.company, "UNIVERSITY OF CALABAR");
  // A correct read is left alone, and unrelated mailboxes never rewrite a name.
  assert.equal(extractCardFields("Ada Okafor\nDirector\nada@okafor.com").fullName, "Ada Okafor");
  assert.equal(extractCardFields("Musa Bello\nDirector\ninfo@bellogroup.com").fullName, "Musa Bello");
  assert.equal(extractCardFields("Qwerty Zxcvb\nManager\nada.okafor@x.com").fullName, "Ada Okafor");
});

test("takes a short location from the card address", () => {
  const card = extractCardFields("Ada Obi\nManaging Director\nAcme Ltd\n12 Marina Road, Lagos Island\nLagos, Nigeria\nada@acme.com");
  assert.equal(card.location, "Lagos, Nigeria");
  assert.equal(extractCardFields("Ada Obi\nManaging Director\nada@acme.com").location, "");
});

test("reads a Chinese supplier card: clean company and a city from the address", () => {
  const card = extractCardFields("Oyewole Oyediran\nSales Manager\nMobile: +2348163003320\nWhatsApp: +2348163553909\nEmail: oyewole@sunwoda.com\nER Ssunwoda Energy Technology Co., Ltd.\n18 Tangjia South Road, Guangming District,\nShenzhen, Guangdong Province, China\nwww.sunwodaenergy.com");
  assert.equal(card.company, "Sunwoda Energy Technology Co., Ltd.");
  assert.equal(card.location, "Shenzhen, China");
  assert.equal(extractCardFields("IBM Nigeria Ltd\nAda Obi\nCEO\nada@ibm.com").company, "IBM Nigeria Ltd");
});

test("falls back to the website domain for a company when the card has no company line", () => {
  const card = extractCardFields("Fetuga Adekoyejo\nChief Operations Officer\nLagos Office: 15, Alh Ope-Odu Street, Ifako, Gbagada, Lagos, Nigeria.\n+2348038199019, +2349028946583\ncontactus@nikorenewables.com.ng\nhttps://nikorenewables.com.ng");
  assert.equal(card.company, "Niko Renewables");
  assert.equal(card.jobTitle, "Chief Operations Officer");
});

import { binariseUnderShadow } from "../lib/shadow.ts";
test("shadow levelling keeps dark text readable inside a shadowed half", () => {
  const w = 200, h = 120, grey = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const paper = x < 100 ? 60 : 235; // left half sits in shadow
    const ink = (y > 50 && y < 56 && x % 50 > 10 && x % 50 < 40);
    grey[y * w + x] = ink ? paper * 0.25 : paper;
  }
  const out = binariseUnderShadow(grey, w, h);
  assert.equal(out[53 * w + 25], 0, "ink in the shadow is black");
  assert.equal(out[53 * w + 125], 0, "ink in the light is black");
  assert.equal(out[20 * w + 25], 255, "shadowed paper is white");
  assert.equal(out[20 * w + 125], 255, "lit paper is white");
});
