export type CardFields = { fullName: string; jobTitle: string; company: string; email: string; phoneE164: string; officePhone: string; whatsappPhone: string; location: string };

// "Chief" is an honorific in Nigeria ("Chief Ade Bello") but also a title ("Chief Operations Officer").
const honorific = /\b(Prof|Dr|Engr|Mr|Mrs|Ms|Barr|Arc|Pharm|Surv|Pastor|Rev|Chief(?!\s+(?:\p{L}+\s+){0,2}Officer\b)|Alhaji|Alhaja)\b\.?\s+\p{L}/u;
const titleWord = "CEO|CTO|CFO|COO|Founder|Co-Founder|Director|Manager|Lead|Engineer|Designer|Consultant|Partner|President|Officer|Developer|Analyst|Architect|Executive|Lecturer|Dean|Head|Supervisor|Coordinator|Specialist|Representative|Associate|Accountant|Administrator";
const titles = new RegExp(`\\b(${titleWord})\\b`, "i");
const titleSpan = new RegExp(`(?:[\\p{L}&.-]+\\s+){0,2}\\b(?:${titleWord})\\b(?:\\s+(?:of|for)\\s+\\p{L}+)?`, "iu");
const organisations = /\b(ltd|limited|llc|inc|plc|group|ventures|technolog(?:y|ies)|solutions|agency|studio|foundation|bank|university|polytechnic|college|institute|ministry|enterprises|company|co\.|corporation|consulting|services)\b/i;
const addressWords = /\b(road|street|avenue|district|province|state|plaza|close|crescent|floor|suite|p\.?m\.?b|box)\b/i;
const notName = /\b(www|http|email|e-mail|phone|mobile|tel|whatsapp|address|dept|department|faculty|systems|engineering|technology|state|nigeria|china|and|of)\b/i;

/** Drops stray one-character marks that OCR picks up from borders, icons and logos. */
function tidy(line: string) {
  const words = line.replace(/[|_=~]+/g, " ").split(/\s+/).filter(word => word.length > 1 || /[\p{N}&]/u.test(word));
  // Short fragments at the start of a longer line are usually border or icon noise.
  while (words.length > 2 && words[0].length <= 2 && !/^(Dr|Mr|Ms|Er|Co|Pr)\.?$/i.test(words[0])) words.shift();
  return words.join(" ").trim();
}

/** A name is two to four capitalised words. Anything else is more likely OCR noise, so leave the field empty. */
function looksLikeName(line: string) {
  const words = line.split(/\s+/);
  return words.length >= 2 && words.length <= 4 && !notName.test(line) && !titles.test(line) && !organisations.test(line)
    && words.every(word => /^\p{Lu}[\p{L}'’.-]*$/u.test(word))
    && words.filter(word => /\p{L}{3,}/u.test(word)).length >= 2;
}

type Kind = "mobile" | "whatsapp" | "office" | "other";
function kindOf(label: string): Kind {
  if (/whats\s*app/i.test(label)) return "whatsapp";
  if (/\b(mobile|cell|mob|gsm)\b/i.test(label)) return "mobile";
  if (/\b(office|direct|landline|work|desk)\b/i.test(label)) return "office";
  return "other";
}

const givenNames = new Set(("fidelis chinedu chukwuemeka emeka ifeanyi obinna nnamdi uche ugochukwu chioma ngozi amaka adaeze nkechi ada blessing grace joy peace faith favour mercy gift godwin godfrey godspower sunday friday monday tomori olakunle olumide oluwaseun oluwatobi tobi tolu temitope temidayo folake funke funmilayo bukola bukky yetunde kemi kehinde taiwo ayodele ayo ade adebayo adewale adeola adeyemi bola bolanle babatunde segun sola tunde wale yinka femi damilola dami david daniel samuel emmanuel michael john joseph paul peter james stephen simon andrew matthew mark luke thomas philip ruth esther sarah mary elizabeth rebecca rachel hannah deborah victoria victor vincent patrick patricia christopher christian charles richard robert william henry george edward benjamin jonathan nathaniel timothy anthony augustine ibrahim musa abubakar aminu umar usman yusuf suleiman sani garba bello hassan hussein ahmed ahmad mohammed muhammad abdullahi aisha fatima hauwa zainab maryam halima khadija amina amaka kelechi kenneth kingsley innocent ikechukwu ikenna tochukwu somto chiamaka chidinma chinonso chisom nneka onyinye precious patience promise prosper princess isaac isaiah ezekiel ebenezer elijah gabriel raphael caleb joshua jeremiah moses aaron abraham jacob solomon lawrence lucky linus festus felix francis frank fred emmanuella evelyn eunice edith doris dorcas cynthia catherine caroline bernard barnabas basil austin arinze augusta angela anita ifeoma ifeanyichukwu uzoma uchenna obiageli nkiruka ogechi oluchi onyeka").split(" "));
const roleMailbox = /^(info|admin|sales|contact|hello|office|support|enquiries|enquiry|mail|team|hr|ceo|md)$/i;
const caps = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Script and decorative fonts often come out as nonsense names, while the email printed on the same card is plain text.
 * If the read name shares nothing with the email's first part, use the email's spelling instead.
 * Names are only taken from the email when it has separators (ada.okafor) or when one half is a familiar first name.
 */
export function nameFromEmail(read: string, email: string) {
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (!/^[a-z]+([._-][a-z]+)*$/.test(local) || local.replace(/[._-]/g, "").length < 6 || roleMailbox.test(local)) return read;
  const squashed = local.replace(/[._-]/g, "");
  const tokens = read.replace(/^(Prof|Dr|Engr|Mr|Mrs|Ms)\b\.?\s*/i, "").toLowerCase().split(/\s+/).filter(Boolean);
  // The read name agrees with the email when a real part of it appears in the address.
  if (tokens.some(token => token.length >= 4 && squashed.includes(token))) return read;
  const parts = local.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2 && parts.length <= 3 && parts.every(part => part.length >= 2)) return parts.map(caps).join(" ");
  if (parts.length === 1) {
    // Without separators, split where one side is a familiar first name, preferring the longest name at the start.
    for (let i = squashed.length - 3; i >= 3; i--) {
      const left = squashed.slice(0, i), right = squashed.slice(i);
      if (givenNames.has(left)) return `${caps(left)} ${caps(right)}`;
    }
    for (let i = 3; i <= squashed.length - 3; i++) {
      const left = squashed.slice(0, i), right = squashed.slice(i);
      if (givenNames.has(right) && right.length >= 4) return `${caps(right)} ${caps(left)}`;
    }
  }
  return read;
}

const places = /\b(Lagos|Abuja|Port\s?Harcourt|Ibadan|Kano|Kaduna|Enugu|Calabar|Uyo|Benin\s?City|Owerri|Abeokuta|Akure|Jos|Ilorin|Warri|Asaba|Onitsha|Maiduguri|Abakaliki|Awka|Yola|Accra|Kumasi|Nairobi|Kigali|Johannesburg|Cape\s?Town|London|Dubai)\b/i;

/** Pulls a short "City, Country" from the card's address lines, or nothing when no place is named. */
const countries = /^(Nigeria|Ghana|Kenya|Rwanda|South Africa|China|India|United Kingdom|UK|United States|USA|UAE|United Arab Emirates|Canada|Germany|France|Egypt|Tanzania|Uganda|Cameroon|Senegal|Ethiopia)$/i;
const addressPart = /\d|\b(road|rd|street|st|avenue|ave|district|province|state|plaza|close|crescent|floor|suite|building|estate|zone|area|block|p\.?m\.?b|box|way|lane)\b/i;

/** For cities not in the list above: take the last readable places in the address, e.g. "Shenzhen, China". */
function placesFromAddress(lines: string[]) {
  const text = lines.filter(line => addressWords.test(line) && !line.includes("@")).join(", ");
  const parts = text.split(/[,;]/).map(part => part.trim().replace(/[.]+$/, "")).filter(Boolean);
  const country = parts.length && countries.test(parts[parts.length - 1]) ? parts[parts.length - 1] : "";
  const rest = (country ? parts.slice(0, -1) : parts).filter(part => /^\p{Lu}[\p{L} '-]{2,}$/u.test(part) && !addressPart.test(part));
  const city = rest[rest.length - 1] ?? "";
  if (!city) return "";
  return country ? `${city}, ${country.replace(/\b(uk|usa|uae)\b/i, match => match.toUpperCase())}` : city;
}

function locationFrom(lines: string[]) {
  const candidates = lines.filter(line => !line.includes("@") && (addressWords.test(line) || places.test(line) || /\bnigeria\b/i.test(line)));
  const text = candidates.join(", ");
  const city = text.match(places)?.[0].replace(/\s+/g, " ") ?? "";
  if (!city) return placesFromAddress(lines);
  const pretty = city.replace(/\b\w/g, letter => letter.toUpperCase());
  return /\bnigeria\b/i.test(text) ? `${pretty}, Nigeria` : pretty;
}

const nameWords = "renewables|energy|group|solutions|technologies|technology|consulting|consult|logistics|ventures|holdings|global|services|industries|resources|capital|properties|foods|power|telecom|systems|digital|media|labs|limited|nigeria";

/** Last resort when no company line was read: the website or email domain, e.g. nikorenewables.com.ng becomes "Niko Renewables". */
function companyFromDomain(text: string, email: string) {
  const site = text.match(/(?:https?:\/\/|www\.)([a-z0-9-]+)\./i)?.[1] ?? "";
  const label = (site || email.split("@")[1]?.split(".")[0] || "").toLowerCase();
  if (label.length < 4 || /^(gmail|yahoo|hotmail|outlook|icloud|proton|aol|live|mail|ymail)$/.test(label)) return "";
  const parts = label.match(new RegExp(`^([a-z]{3,})(${nameWords})$`));
  const words = parts ? [parts[1], parts[2]] : label.split("-");
  return words.map(word => word.replace(/^./, letter => letter.toUpperCase())).join(" ");
}

export function extractCardFields(text: string): CardFields {
  const clean = text.replace(/\(\s*@/g, "@");
  const lines = clean.split(/\r?\n/).map(tidy).filter(line => line.length > 1);
  const email = clean.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";

  // Numbers follow the label printed before them: Mobile, WhatsApp, Office. Unlabelled ones fill what is left.
  const found: Record<Kind, string[]> = { mobile: [], whatsapp: [], office: [], other: [] };
  for (const line of lines) {
    for (const match of line.matchAll(/\+?\(?\d[\d() .-]{7,}\d/g)) {
      const length = match[0].replace(/\D/g, "").length;
      if (length < 10 || length > 15) continue;
      const before = line.slice(0, match.index);
      const kind = kindOf(before.slice(Math.max(before.lastIndexOf(";"), 0)));
      found[kind].push(match[0].trim());
    }
  }
  const spare = [...found.other];
  const mobile = found.mobile[0] ?? spare.shift() ?? "";
  const office = found.office[0] ?? spare.shift() ?? "";
  const whatsapp = found.whatsapp[0] ?? "";

  const titleIndex = lines.findIndex(line => titles.test(line) && !organisations.test(line) && !honorific.test(line));
  const jobTitle = titleIndex >= 0 ? (lines[titleIndex].match(titleSpan)?.[0].trim() ?? "") : "";
  const company = (lines.find(line => organisations.test(line) && !addressWords.test(line) && !line.includes("@") && !honorific.test(line)) ?? "").replace(/^[\p{L}]{1,3},\s*(?=\p{L}{3})/u, "");
  const titled = lines.find(line => honorific.test(line));
  let fullName = titled?.slice(titled.search(honorific)) ?? "";
  if (!fullName) {
    // Names usually sit just above the job title, so look there first.
    const above = titleIndex > 0 ? lines.slice(Math.max(0, titleIndex - 3), titleIndex).reverse() : [];
    fullName = [...above, ...lines].find(looksLikeName) ?? "";
  }
  if (fullName && email) fullName = nameFromEmail(fullName, email);
  const mailLabel = email.split("@")[1]?.split(".")[0]?.toLowerCase() ?? "";
  let tidyCompany = company;
  if (tidyCompany && mailLabel.length >= 4 && !/^(gmail|yahoo|hotmail|outlook|icloud|proton|aol|live|mail)$/.test(mailLabel)) {
    // The logo is often read as stray letters in front of the real name, e.g. "ER Ssunwoda Energy": use the email domain to find where the name starts.
    const at = tidyCompany.toLowerCase().indexOf(mailLabel);
    if (at > 0 && /^(?:[A-Za-z]{1,3}\s+)?[A-Za-z]?$/.test(tidyCompany.slice(0, at))) tidyCompany = tidyCompany.slice(at).replace(/^./, letter => letter.toUpperCase());
  }
  return { fullName, jobTitle, company: tidyCompany || companyFromDomain(text, email), email, phoneE164: mobile, officePhone: office, whatsappPhone: whatsapp, location: locationFrom(lines) };
}

/** Rates how readable an OCR pass was. Fields that parse are far better evidence than the engine's own confidence. */
export function scoreOcr(text: string, confidence: number) {
  const words = text.split(/\s+/).filter(word => /^\p{L}{3,}[.,:]?$/u.test(word)).length;
  const found = extractCardFields(text);
  const phones = [found.phoneE164, found.officePhone, found.whatsappPhone].filter(Boolean).length;
  return words * (confidence / 100) * 0.3 + (found.email ? 30 : 0) + phones * 12 + (found.fullName ? 8 : 0) + (found.jobTitle ? 4 : 0) + (found.company ? 4 : 0);
}
