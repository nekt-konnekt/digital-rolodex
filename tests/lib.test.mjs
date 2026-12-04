import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, normalizePhones } from "../lib/phone.ts";
import { toCsv, toVcard } from "../lib/export-contacts.ts";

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
