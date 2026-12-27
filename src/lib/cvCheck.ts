import { formatBdMobile, toAsciiDigits } from "./phone";

/**
 * The free CV checklist (/cv-checker): fixed rules over pasted text, in English or Bangla. No AI and
 * no score. These are pure functions with no browser APIs and no requests, so the page's promise that
 * the text goes nowhere is easy to verify, and node:test can run them.
 *
 * A wrong warning costs more trust than a missed one, so a rule that can't be sure leaves its check
 * out (it isn't counted) instead of guessing. Every regex here has bounded repeats and no lookbehind:
 * a huge paste must stay fast, and older iPhones can't parse lookbehind.
 */

export type CheckLevel = "fix" | "improve" | "good";

/** Every outcome of every check with its group. Each one has a text at cvCheck.checks.<id>.<outcome>. */
export const OUTCOMES = {
  placeholders: { found: "fix", none: "good" },
  phone: { missing: "fix", wrongLength: "fix", other: "improve", onlyReference: "improve", found: "good" },
  email: { missing: "fix", broken: "fix", typo: "fix", casual: "improve", digits: "improve", onlyReference: "improve", found: "good" },
  education: { missing: "fix", noHeading: "improve", found: "good" },
  experience: { missing: "improve", noHeading: "improve", fresher: "good", found: "good" },
  skills: { missing: "improve", noHeading: "improve", found: "good" },
  numbers: { noDetails: "improve", none: "improve", few: "improve", found: "good" },
  grades: { missing: "improve", found: "good" },
  phrases: { many: "improve", one: "good", none: "good" },
  paragraphs: { long: "improve", none: "good" },
  length: { short: "improve", long: "improve", ok: "good" },
  references: { missing: "improve", references: "good", declaration: "good", both: "good" },
} as const satisfies Record<string, Record<string, CheckLevel>>;

export type CheckId = keyof typeof OUTCOMES;
const LEVELS: Record<string, Record<string, CheckLevel>> = OUTCOMES;

export interface CheckResult {
  id: CheckId;
  level: CheckLevel;
  outcome: string;
  /** Numbers for the text: a count, and what it is out of */
  n?: number;
  total?: number;
  /** Short pieces of the pasted text, so the visitor can find the place */
  examples: string[];
}

export interface CvReport {
  /** "garbled": the letters themselves are broken (old Bijoy fonts, some PDFs), so nothing can be checked */
  status: "empty" | "short" | "garbled" | "ok";
  words: number;
  /** The text came as one or two endless lines, so headings and paragraphs could not be checked */
  flat: boolean;
  /** Longer than MAX_CHARS: only the beginning was checked */
  truncated: boolean;
  checks: CheckResult[];
  passed: number;
}

export interface JobMatch {
  /** "few": no clear skill words in the job post, so there is nothing to compare */
  status: "short" | "few" | "ok";
  found: string[];
  missing: string[];
  /** CV and job post are in different languages: only skills known in both are compared */
  mixed: boolean;
}

export const MAX_CHARS = 60_000;
const MAX_JOB_CHARS = 20_000;
/** Fewer words than this is not a CV yet */
const MIN_WORDS = 25;
const SHORT_CV = 100;
const LONG_CV = 1000;
const LONG_PARAGRAPH = 70;

// ---------------------------------------------------------------------------
// Reading the text
// ---------------------------------------------------------------------------

/** Soft hyphens, joiners, direction marks and emoji selectors: invisible, but they break word matching. */
const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060\uFEFF]|[\uFE00-\uFE0F]/g;
/** Letters and their vowel signs: one Bangla word is several "letters" and marks */
const WORD = /[\p{L}\p{M}]+/gu;
/** Words with digits, and names such as C++ and C# */
const TOKEN = /[\p{L}\p{M}\p{N}]+[+#]{0,2}/gu;
const BANGLA = /[\u0980-\u09FF]/;
const BANGLA_LETTERS = /[\u0980-\u09FF]/g;
const LATIN_LETTERS = /[A-Za-z]/g;
/**
 * Bullets as they come out of Word and PDF files, and "1.", "2)" or "৩।". The Symbol and Wingdings
 * fonts turn into U+F0xx, or into a lone letter such as "o", "v" or "Ø".
 */
const BULLET = /^(?:[•●○◦▪▫■□◆◇❖➢➤►▶→»>√✓✔★☆*·‣⁃–—¤§\uF000-\uF0FF-]+\uFE0F?|[ovqØü](?= |$)|\(?[\d০-৯]{1,2}[.)।](?= ))\s*/;

const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;
/** One form for matching: য় and ড় have two spellings in Unicode, and digits may be Bangla. */
const clean = (text: string) => toAsciiDigits(text.normalize("NFC").replace(INVISIBLE, "")).toLowerCase();
/** " word word word ", so that a word or phrase can be found by plain search */
const tokenText = (text: string) => ` ${(clean(text).match(TOKEN) ?? []).join(" ")} `;
const list = (text: string) => text.normalize("NFC").split("|");
const wordSet = (text: string) => new Set(list(text));

/** A piece of the visitor's own text, cut at a word. `at` is the place that has to stay in it. */
const clip = (text: string, at = 0, max = 70): string => {
  if (text.length <= max) return text;
  const start = at > max / 2 ? text.lastIndexOf(" ", at - 10) + 1 : 0;
  if (start > 0) return `…${clip(text.slice(start), 0, max)}`;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\uD800-\uDBFF]$/, "")}…`;
};

type Section = "education" | "experience" | "skills" | "references" | "declaration" | "training" | "part" | "other";
/** Sections the checklist looks for; the rest only mark where these end */
const isMain = (section: Section) => section !== "training" && section !== "part" && section !== "other";

const SECTIONS: Array<{ id: Section; words: Set<string>; phrases?: Set<string>; not?: Set<string> }> = [
  {
    id: "experience",
    words: wordSet("experience|experiences|employment|internship|internships|অভিজ্ঞতা|অভিজ্ঞতাসমূহ|অভিজ্ঞতার|কর্মঅভিজ্ঞতা|কর্মাভিজ্ঞতা|কর্মজীবন|চাকরিজীবন|ইন্টার্নশিপ|এক্সপেরিয়েন্স"),
    phrases: wordSet("work history|career history|job history|professional history|professional background|work record"),
  },
  {
    id: "education",
    words: wordSet("education|educational|academic|academics|academical|qualification|qualifications|শিক্ষা|শিক্ষাগত|একাডেমিক|অ্যাকাডেমিক|এডুকেশন|যোগ্যতা|যোগ্যতাসমূহ|যোগ্যতার|পড়াশোনা|লেখাপড়া"),
    not: wordSet("project|projects|thesis|research|award|awards|achievement|achievements|activities|প্রজেক্ট|প্রকল্প|অর্জন"),
  },
  {
    id: "skills",
    words: wordSet("skill|skills|competency|competencies|competence|expertise|দক্ষতা|দক্ষতাসমূহ|দক্ষতার|স্কিল|স্কিলস|পারদর্শিতা"),
    phrases: wordSet(
      "computer literacy|computer knowledge|computer proficiency|technical knowledge|technical proficiency|it proficiency|it knowledge|software knowledge|software proficiency|computer application|computer applications|computer operation|tools|কম্পিউটার জ্ঞান|কম্পিউটার বিষয়ক জ্ঞান|কারিগরি জ্ঞান"
    ),
    // "Language skills" is not the skills section
    not: wordSet("language|languages|linguistic|ভাষা|ভাষাগত"),
  },
  { id: "references", words: wordSet("reference|references|referee|referees|রেফারেন্স|রেফারেন্সসমূহ|রেফারেন্সেস") },
  { id: "declaration", words: wordSet("declaration|ঘোষণা|ঘোষণাপত্র|অঙ্গীকার|অঙ্গীকারনামা") },
  {
    id: "training",
    words: wordSet(
      "training|trainings|workshop|workshops|project|projects|course|courses|certification|certifications|certificate|certificates|volunteer|volunteering|voluntary|প্রশিক্ষণ|প্রশিক্ষণসমূহ|ট্রেনিং|কোর্স|কোর্সসমূহ|প্রজেক্ট|প্রজেক্টসমূহ|প্রকল্প|সার্টিফিকেশন|সার্টিফিকেট|স্বেচ্ছাসেবী|স্বেচ্ছাসেবা"
    ),
  },
  // Sub-headings inside a job; they don't end the experience section
  { id: "part", words: wordSet("achievement|achievements|responsibility|responsibilities|duty|duties|দায়িত্ব|দায়িত্বসমূহ|অর্জন|অর্জনসমূহ") },
  {
    id: "other",
    words: wordSet(
      "objective|objectives|summary|profile|personal|contact|language|languages|hobby|hobbies|interest|interests|activities|award|awards|honors|honours|publication|publications|membership|memberships|strength|strengths|thesis|research|about|উদ্দেশ্য|সারসংক্ষেপ|ভাষা|ভাষাগত|ভাষাজ্ঞান|ব্যক্তিগত|যোগাযোগ|যোগাযোগের|শখ|আগ্রহ|আগ্রহের|পুরস্কার|প্রকাশনা|সদস্যপদ|কার্যক্রম"
    ),
  },
];

/** Words that may stand in a heading beside a section's own name ("Relevant work experience", "কাজের অভিজ্ঞতা") */
const HEADING_WORDS = new Set([
  ...SECTIONS.flatMap((section) => [...section.words]),
  ...list(
    "and|or|my|the|of|in|on|to|key|core|main|major|special|specialized|technical|technological|professional|work|working|job|career|relevant|related|additional|other|others|total|brief|details|detail|information|info|background|history|record|records|list|section|area|areas|field|highlights|computer|software|it|soft|hard|digital|office|teaching|practical|industrial|previous|current|past|year|years|available|upon|request|two|formal|highest|extra|curricular|extracurricular|social|proficiency|me|ii|iii|iv|vi|vii|viii|ix|xi|xii|set"
  ),
  ...list(
    "ও|এবং|আমার|কাজের|চাকরির|কর্ম|পেশাগত|পেশাদার|কারিগরি|কম্পিউটার|তথ্য|তথ্যাবলি|তথ্যাবলী|বিবরণ|বিবরণী|সমূহ|অন্যান্য|বিশেষ|প্রধান|মূল|প্রাসঙ্গিক|বিষয়|বিষয়ক|সংক্রান্ত|ক্যারিয়ার|ক্যারিয়ারের|বাস্তব|প্রাতিষ্ঠানিক|সর্বোচ্চ|ডিজিটাল|অতিরিক্ত|পূর্ব|পূর্বের|বর্তমান|জ্ঞান|সহশিক্ষা|সামাজিক|কাজ|চাকুরীর|চাকুরির|চাকরীর"
  ),
]);

/** Headings many PDFs give back as separate letters: "E D U C AT I O N" (pairs such as AT may stay together) */
const SPACED_HEADINGS: Array<[Section, Set<string>]> = [
  ["experience", wordSet("experience|experiences|workexperience|professionalexperience|jobexperience|employmenthistory|workhistory")],
  ["education", wordSet("education|educationalqualification|educationalqualifications|academicqualification|academicqualifications|educationalbackground|academicbackground")],
  ["skills", wordSet("skills|keyskills|technicalskills|computerskills|professionalskills|coreskills|softskills")],
  ["references", wordSet("reference|references")],
  ["declaration", wordSet("declaration")],
  ["training", wordSet("training|trainings|trainingandcertifications|projects|certifications|certification|courses|volunteer|volunteerwork|volunteerexperience")],
  [
    "other",
    wordSet(
      "careerobjective|objective|summary|professionalsummary|careersummary|profile|language|languages|languageproficiency|languageskills|personalinformation|personaldetails|contact|contactinformation|interests|hobbies|awards|awardsachievements|awardsandachievements|achievements|publications|memberships|aboutme"
    ),
  ],
];

interface Heading {
  sections: Section[];
  /** What follows the heading on the same line ("Skills: Excel, Tally") */
  rest: string;
}

interface Line {
  /** As pasted, without the bullet, for showing back to the visitor */
  raw: string;
  /** Lower case with plain digits, for matching */
  text: string;
  words: string[];
  bullet: boolean;
  heading: Heading | null;
  /** The section this line belongs to */
  section: Section | null;
}

/** The sections a short piece of text names, or none when it isn't only a heading */
const sectionsOf = (text: string): Section[] => {
  // "a) Education", "II. Skills": single letters don't count
  // and "যোগ্যতাঃ" is how many people type "যোগ্যতা:"
  const words = (text.match(WORD) ?? []).filter((word) => word.length > 1 || BANGLA.test(word)).map((word) => word.replace(/ঃ$/, ""));
  if (!words.length || words.length > 7) return [];
  const phrase = words.join(" ");
  // "Skills and languages" names two sections; "Language skills" only one
  const joined = /[&,/+]/.test(text) || words.some((word) => word === "and" || word === "or" || word === "ও" || word === "এবং");
  if (!words.every((word) => HEADING_WORDS.has(word)) && !SECTIONS.some((section) => section.phrases?.has(phrase))) return [];
  return SECTIONS.filter(
    (section) =>
      section.phrases?.has(phrase) ||
      (words.some((word) => section.words.has(word)) && (joined || !words.some((word) => section.not?.has(word))))
  ).map((section) => section.id);
};

/** Starts with a small letter, and not with a list mark such as "b)" or "iv." */
const SMALL_START = /^(?!(?:[a-z]|[ivx]{2,4})[.)] )[a-z]/;
/** A line that ends like this goes on in the next one */
const OPEN_END = /(?:,|&|\b(?:and|or|of|the|to|for|with|in|at|by|from|my))$/;

const headingOf = (raw: string, text: string, words: string[], before: string): Heading | null => {
  // "...use my knowledge / and skills.": the end of a sentence that runs over a line break
  if (!words.length || /^(?:and|or) /.test(raw) || (SMALL_START.test(raw) && (/^[^:：]*\.$/.test(raw) || OPEN_END.test(before)))) return null;
  const joined = words.length > 3 && words.length < 40 ? words.join("") : "";
  if (joined && joined.length < words.length * 1.7) {
    const match = SPACED_HEADINGS.find(([, names]) => names.has(joined));
    if (match) return { sections: [match[0]], rest: "" };
  }
  const whole = sectionsOf(text);
  if (whole.length) return { sections: whole, rest: "" };

  // "Skills: Excel, Tally" and "Education - BBA in Accounting"
  const split = /^([^:：]{3,50}?)\s?(?:[:：]|ঃ(?= |$)|\s[–—-]\s)\s?(.*)$/.exec(raw);
  if (split) {
    const sections = sectionsOf(clean(split[1]));
    if (sections.length) return { sections, rest: split[2] };
  }

  // "EDUCATION Bachelor of Business Administration": some PDFs lose the line break after a heading.
  // Longer capitals after it mean a job title ("EDUCATION OFFICER"), not a heading.
  const parts = raw.split(" ", 8);
  const end = parts.findIndex((part) => !/^[A-Z&/]+$/.test(part));
  const capitals = end < 0 ? [] : parts.slice(0, end);
  for (let n = Math.min(capitals.length, 4); n > 0; n--) {
    if (capitals.slice(n).some((part) => part.length > 4)) break;
    const sections = sectionsOf(capitals.slice(0, n).join(" ").toLowerCase()).filter(isMain);
    if (sections.length) return { sections, rest: raw.split(" ").slice(n).join(" ") };
  }
  return null;
};

const makeLine = (raw: string, bullet: boolean): Line => {
  const text = clean(raw);
  return { raw, text, words: text.match(WORD) ?? [], bullet, heading: null, section: null };
};

const parse = (input: string): Line[] => {
  const lines: Line[] = [];
  let bulletBefore = false;
  let section: Section | null = null;
  for (const source of input.split(/\r\n?|[\n\v\f\u0085\u2028\u2029]/)) {
    const whole = source.replace(/[\s\u200B\u2060]+/g, " ").trim();
    const raw = whole.replace(BULLET, "");
    // PDFs often put the bullet on a line of its own, above its text
    if (whole && !raw) {
      bulletBefore = true;
      continue;
    }
    const line = makeLine(raw, Boolean(raw) && (bulletBefore || raw !== whole));
    if (raw) bulletBefore = false;
    line.heading = headingOf(line.raw, line.text, line.words, lines.at(-1)?.text ?? "");
    if (line.heading) {
      const { sections, rest } = line.heading;
      const main = sections.find(isMain);
      // "Project: Padma Bridge" and "Responsibilities:" inside a job don't end the experience section
      if (main) section = main;
      else if (!rest && !sections.includes("part")) section = sections[0];
    }
    line.section = section;
    lines.push(line);
  }
  return lines;
};

interface Doc {
  lines: Line[];
  /** All words in one string, for phrases that run over a line break */
  tokens: string;
  words: number;
  flat: boolean;
}

/** Section names in text without line breaks: only when written like a heading, else we can't tell */
const FLAT_HEADINGS: Partial<Record<Section, RegExp>> = {
  education: /EDUCATION|ACADEMIC|\bEducation|\bAcademic|শিক্ষাগত/,
  experience: /EXPERIENCE|EMPLOYMENT|\bExperience|\bEmployment|অভিজ্ঞতা/,
  skills: /SKILL|\bSkill|দক্ষতা/,
  references: /REFERENCE|\bReference|রেফারেন্স/,
  declaration: /DECLARATION|\bDeclaration|ঘোষণা/,
};

const hasSection = (doc: Doc, section: Section) =>
  doc.lines.some((line) => line.heading?.sections.includes(section) || (doc.flat && FLAT_HEADINGS[section]?.test(line.raw)));

/**
 * A short line that names the section in words we don't know, such as "Banking Experience". It may be the
 * section's heading, so the section can't be called missing. A sentence that runs over a line break isn't one,
 * and neither is an entry such as "Academic Coordinator, Example School, 2019".
 */
const maybeHeading = (doc: Doc, name: RegExp) =>
  doc.lines.some(({ raw, text, words, heading }) => !heading && words.length <= 6 && name.test(text) && !NO_EXPERIENCE.test(text) && !(YEAR.test(text) && text.includes(",")) && !SMALL_START.test(raw) && !/[.।]$/.test(raw));

// ---------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------

const result = <Id extends CheckId>(
  id: Id,
  outcome: keyof (typeof OUTCOMES)[Id] & string,
  extra: { n?: number; total?: number; examples?: string[] } = {}
): CheckResult => ({ id, outcome, level: LEVELS[id][outcome], examples: [], ...extra });

/** Text still to be replaced: brackets, xxxx, "your name", dd/mm/yyyy, and the same in Bangla */
const PLACEHOLDERS = [
  /\byour (?:full |first |last )?(?:name|email|e-mail|phone|mobile|address|photo|degree|job title)\b/,
  // Only where a detail stands: "a lecturer at your university" is an ordinary sentence, also when its line breaks before "your"
  /(?:^|[,:|–—-] ?)your (?:city|university)(?= ?(?:$|[,|(–—-]))/,
  /\b(?:type|write|insert|enter|text|goes) here\b|\bclick (?:here )?to (?:add|enter)\b|lorem ipsum/,
  /x{4,}|(?:^|[^a-z\d])xxx(?![a-z\d])/,
  /\bdd ?[/.-] ?mm\b|\bmm ?[/.-] ?yy|\byyyy\b/,
  /(?:^|\D)01[3-9]0{8}(?!\d)/,
  /\b(?:yourname|youremail|your\.name|your\.email|name|email|abc|xyz)@|@example\.(?:com|org|net)\b/,
  new RegExp(list("আপনার নাম|আপনার পুরো নাম|আপনার ইমেইল|আপনার ঠিকানা|আপনার মোবাইল|আপনার ফোন|এখানে লিখুন|নাম লিখুন|ঠিকানা লিখুন").join("|")),
];
const BRACKETS = /[[<{]([^[\]<>{}@]{2,40})[\]>}]/;
/** Beside any other word these mean a blank: "[Your Address]", "[প্রতিষ্ঠানের নাম]" */
const BLANK_WORDS = wordSet("your|insert|name|আপনার|নাম|লিখুন");
/** These mean a blank only when nothing else is there: "[Dhaka City College]" and "[1 year 6 months]" are real details */
const FIELD_WORDS = wordSet(
  "date|company|organization|organisation|address|phone|mobile|email|title|position|year|month|degree|institute|university|college|city|তারিখ|ঠিকানা|প্রতিষ্ঠান|মোবাইল|পদবি|সাল"
);
/** May stand beside those: "[Passing Year]", "[Month Year – Present]", "[জন্ম তারিখ]" */
const FIELD_PARTS = wordSet("job|start|end|passing|joining|birth|number|of|and|or|to|present|জন্ম|পাসের|যোগদানের|শুরুর|শেষের|নম্বর");
/** Real details made only of those words */
const NOT_BLANK = wordSet("city university|city college|mobile company|to date|present company|present position");
const isBlank = (inside: string) => {
  const words = inside.match(WORD) ?? [];
  if (words.some((word) => BLANK_WORDS.has(word))) return true;
  return (
    !/\d/.test(inside) &&
    words.some((word) => FIELD_WORDS.has(word)) &&
    words.every((word) => FIELD_WORDS.has(word) || FIELD_PARTS.has(word)) &&
    !NOT_BLANK.has(words.join(" "))
  );
};
/** Where the placeholder starts, or -1 */
const placeholderAt = (text: string): number => {
  const bracket = BRACKETS.exec(text);
  // "[Phone] 01712..." is a label with its value, not something to fill in
  if (bracket && isBlank(bracket[1]) && !/\d{5}|@/.test(text)) return bracket.index;
  for (const pattern of PLACEHOLDERS) {
    const at = text.search(pattern);
    if (at >= 0) return at;
  }
  return -1;
};
const isPlaceholder = (text: string) => placeholderAt(text) >= 0;

const placeholders = (doc: Doc): CheckResult => {
  const found = doc.lines.flatMap((line) => {
    const at = placeholderAt(line.text);
    return at < 0 ? [] : [clip(line.raw, at)];
  });
  return found.length ? result("placeholders", "found", { n: found.length, examples: found.slice(0, 4) }) : result("placeholders", "none");
};

/** A Bangladeshi mobile number however it is spaced: 01712-345678, +880 1712 345678, (+88) 01712345678 */
const MOBILE = /(?:^|\D)((?:(?:\+|00) ?)?(?:88[ ().-]{0,3}0?|0)[ ().-]{0,2}1[ .-]?[3-9](?:[ .()-]{0,2}\d){8})(?!\d)/;
/** The same start with too few or too many digits after it */
const NEARLY_MOBILE = /(?:^|\D)(?:\+?88[ -]?)?(0 ?1[ .-]?[3-9](?:[ .-]?\d){4,12})(?!\d)/;
const WITHOUT_ZERO = /(?:^|\D)(1[3-9](?:[ -]?\d){8})(?!\d)/;
const PHONE_LABEL = /\b(?:mobile|phone|cell|contact|call|tel|telephone|whatsapp)\b|মোবাইল|ফোন|যোগাযোগ/;
const OTHER_PHONE = /\+\d(?:[ .()-]{0,2}\d){7,13}(?!\d)/;
const LABELLED_PHONE = /(?:^|\D)(\d(?:[ .()-]{0,2}\d){6,13})(?!\d)/;
/** "01.3.2019-31.12.2021" has the digits of a mobile number, so dates are taken out first */
const DATE = /(^|[^\d./-])(?:0?[1-9]|[12]\d|3[01])([./-])(?:0?[1-9]|1[0-2])\2(?:(?:19|20)\d\d|\d\d)(?!\d)/g;
/** A long dash reads like a hyphen, and "01712 - 345678" like "01712-345678" */
const phoneText = (text: string) =>
  text
    .replace(DATE, "$1 ")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/(\d{3}) - (?=\d{5}|1[3-9]\d{2}[ -]{1,3}\d{6})/g, "$1-");

const phone = (doc: Doc): CheckResult => {
  const mobiles = doc.lines.flatMap((line) => {
    const number = MOBILE.exec(phoneText(line.text))?.[1].trim();
    return number && !/0{8}$/.test(number) ? [{ number, section: line.section }] : [];
  });
  const own = mobiles.find((mobile) => mobile.section !== "references");
  if (own) return result("phone", "found", { examples: [formatBdMobile(own.number)] });

  for (const { text: typed, section } of doc.lines) {
    if (section === "references" || isPlaceholder(typed)) continue;
    const text = phoneText(typed);
    const labelled = PHONE_LABEL.test(text);
    const nearly = NEARLY_MOBILE.exec(text)?.[1] ?? (labelled ? WITHOUT_ZERO.exec(text)?.[1] : undefined);
    const digits = nearly ? count(nearly, /\d/g) : 0;
    // Without a label, a short one could be a date or a roll number
    if (nearly && (labelled || digits >= 9)) return result("phone", "wrongLength", { n: digits, examples: [nearly.trim()] });
    const other = OTHER_PHONE.exec(text)?.[0] ?? (labelled ? LABELLED_PHONE.exec(text)?.[1] : undefined);
    if (other && !YEAR.test(other)) return result("phone", "other", { examples: [other.trim()] });
  }
  return mobiles.length ? result("phone", "onlyReference", { examples: [formatBdMobile(mobiles[0].number)] }) : result("phone", "missing");
};

const EMAIL = /[a-z0-9._%+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){1,4}/;
/** Not a full address: a space around the @, a comma for the dot, or nothing after "gmail" */
const BROKEN_EMAIL = /[a-z0-9._%+-]{1,64} ?@ ?(?:gmail|yahoo|hotmail|outlook|live|icloud)(?:[ .,]{0,2}com)?(?![a-z])/;
const TYPO_DOMAINS = new Set(
  "gmail.con|gmail.co|gmail.cm|gmail.om|gmail.comm|gmai.com|gmial.com|gamil.com|gmal.com|gnail.com|gmaill.com|gmil.com|yahoo.con|yahoo.co|yaho.com|yhoo.com|hotmail.con|hotmial.com|hotmal.com|outlook.con|outlok.com".split("|")
);
/** Clear nicknames only. Prince, King, Angel, Hero and Lovely are real names here. */
const CASUAL_EMAIL = /(?:^|[._+-]|\d)(?:mr|ms|miss|its|im|iam|the|only|real)?(?:cute|sexy|cool|crazy|handsome|naughty|lonely|devil|killer|gangster|gamer|playboy|badboy|lover|rockstar|dangerous|attitude|heartless|broken|pagla|pagol|bindas)|(?:boy|girl)\d{0,8}$/;

const email = (doc: Doc): CheckResult => {
  const emails = doc.lines.flatMap((line) => {
    const address = EMAIL.exec(line.text)?.[0];
    return address && !isPlaceholder(address) ? [{ address, section: line.section }] : [];
  });
  const own = emails.find((item) => item.section !== "references");
  if (own) {
    const examples = [own.address];
    const [name, domain] = own.address.split("@");
    if (TYPO_DOMAINS.has(domain)) return result("email", "typo", { examples });
    if (CASUAL_EMAIL.test(name)) return result("email", "casual", { examples });
    if (count(name, /\d/g) >= 6) return result("email", "digits", { examples });
    return result("email", "found", { examples });
  }
  for (const line of doc.lines) {
    const broken = line.section === "references" || isPlaceholder(line.text) ? null : BROKEN_EMAIL.exec(line.text);
    if (broken) return result("email", "broken", { examples: [broken[0]] });
  }
  return emails.length ? result("email", "onlyReference", { examples: [emails[0].address] }) : result("email", "missing");
};

const EDUCATION_TEXT = new RegExp(
  `\\b(?:s\\.?s\\.?c|h\\.?s\\.?c|b\\.?sc|m\\.?sc|b\\.?b\\.?a|m\\.?b\\.?a|b\\.?com|m\\.?com|bss|mss|llb|mbbs|diploma|bachelor'?s?|masters?|honou?rs|university|college|dakhil|alim|fazil|kamil)\\b|${list("এসএসসি|এইচএসসি|স্নাতক|অনার্স|মাস্টার্স|ডিপ্লোমা|বিবিএ|এমবিএ|বিশ্ববিদ্যালয়|কলেজ|দাখিল|আলিম").join("|")}`
);

/** Whether the text shows education under a heading, without one, or not at all */
const educationState = (doc: Doc) =>
  hasSection(doc, "education") ? "found" : doc.lines.some((line) => EDUCATION_TEXT.test(line.text)) ? "noHeading" : "missing";

const education = (doc: Doc): CheckResult | null => {
  const state = educationState(doc);
  if (state !== "found" && (doc.flat ? state === "noHeading" : maybeHeading(doc, /\b(?:education|academic)|শিক্ষা/))) return null;
  return result("education", state);
};

const GRADES = new RegExp(
  `\\bc?\\.?g\\.?p\\.?a(?![a-z])|\\b(?:1st|first|2nd|second) (?:class|div(?:ision)?)\\b|\\b[1-5]\\.\\d{1,2} ?(?:/|out of|on) ?[45]|${list("জিপিএ|সিজিপিএ|প্রথম বিভাগ|দ্বিতীয় বিভাগ|প্রথম শ্রেণি|দ্বিতীয় শ্রেণি|প্রথম শ্রেণী|দ্বিতীয় শ্রেণী").join("|")}`
);
const MAYBE_GRADES = new RegExp(`\\b(?:grade|class|div|division|result|results|marks|distinction)\\b|%|${list("গ্রেড|ফলাফল|নম্বর|বিভাগ|শ্রেণি|শ্রেণী|রেজাল্ট").join("|")}`);
/** "Golden A+", "A Plus" and "A-" are results too, on a line about education, and so may be a plain "3.38" */
const LETTER_GRADES = new RegExp(`(?:^|[^\\d./-])[1-5]\\.\\d{1,2}(?!\\d|[./-]\\d)|\\ba ?(?:\\+|plus\\b)|\\b[a-d][+-](?![a-z\\d])|\\bgolden\\b|${list("এ প্লাস|এ ?\\+|গোল্ডেন").join("|")}`);
/** "Blood Group: A+" is not */
const BLOOD_GROUP = /(?:blood|রক্ত)[^+,;|-]{0,20}(?:[+-]|plus|প্লাস)/g;

const grades = (doc: Doc): CheckResult | null => {
  if (educationState(doc) === "missing") return null;
  if (doc.lines.some((line) => GRADES.test(line.text))) return result("grades", "found");
  // Another word for the result may be there: we can't tell, so nothing is said
  const unclear = doc.lines.some(
    ({ text, section }) =>
      MAYBE_GRADES.test(text) || ((section === "education" || EDUCATION_TEXT.test(text)) && LETTER_GRADES.test(text.replace(BLOOD_GROUP, "")))
  );
  return unclear ? null : result("grades", "missing");
};

const EXPERIENCE_TEXT = new RegExp(
  `\\b(?:worked|served|employed) (?:as|at|in|with|for)\\b|\\bworking (?:as|at)\\b|\\bcurrently working\\b|${list("কর্মরত|কাজ করেছি|কাজ করছি|চাকরি করেছি|চাকরি করছি").join("|")}`
);

const experience = (doc: Doc): CheckResult | null => {
  if (hasSection(doc, "experience")) return result("experience", "found");
  if (doc.flat) return null;
  if (EXPERIENCE_TEXT.test(doc.lines.map((line) => line.text).join(" "))) return result("experience", "noHeading");
  // "Banking Experience", or dated jobs under a heading we don't know
  const jobs = doc.lines.some(({ text, section }) => section !== "education" && section !== "training" && isTitle(text));
  if (jobs || maybeHeading(doc, /\bexperi[ea]nce|অভিজ্ঞতা/)) return null;
  return result("experience", hasSection(doc, "training") ? "fresher" : "missing");
};

const skills = (doc: Doc): CheckResult | null => {
  if (hasSection(doc, "skills")) return result("skills", "found");
  // "Specialization" heads the skills in many CVs, but it is also a line under a degree
  if (doc.flat || maybeHeading(doc, /\bskill|\bspeciali[sz]ation|দক্ষতা/)) return null;
  const known = SKILLS.filter((skill) => inCv(skill, doc.tokens));
  if (known.length >= 3) return result("skills", "noHeading", { examples: known.slice(0, 5).map((skill) => skill.label) });
  return result("skills", "missing");
};

const DECLARATION_TEXT = new RegExp(
  `\\bhereby (?:declare|certify|solemnly)\\b|\\bi (?:do )?(?:solemnly )?declare that\\b|\\bi certify that\\b|\\bthe undersigned\\b|${list("ঘোষণা করছি|ঘোষণা করিতেছি|অঙ্গীকার করছি|এই মর্মে").join("|")}`
);

const references = (doc: Doc): CheckResult | null => {
  // A line that merely mentions a reference is enough: this is about the visitor having thought of it
  const named = hasSection(doc, "references") || doc.lines.some((line) => /\breferences?\b|\breferees?\b|রেফারেন্স/.test(line.text));
  const declared = hasSection(doc, "declaration") || DECLARATION_TEXT.test(doc.lines.map((line) => line.text).join(" "));
  if (named && declared) return result("references", "both");
  if (named) return result("references", "references");
  if (declared) return result("references", "declaration");
  return doc.flat ? null : result("references", "missing");
};

// --- Results with numbers --------------------------------------------------

const MONTHS = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
/** Digits that are not a result: dates, years, lengths of time, ordinals, versions and classes */
const NOT_A_RESULT = new RegExp(
  [
    "\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}",
    `\\d{1,2}(?:st|nd|rd|th)? (?:${MONTHS})\\b`,
    `\\b(?:${MONTHS})[ ,.'-]{1,2}\\d{1,4}(?:, ?\\d{4})?`,
    "(?:\\b(?:in|since|from|during|until|till|to|by|year) |[–(-] ?)(?:19|20)\\d\\d(?!\\d)",
    `(?:19|20)\\d\\d(?= ?(?:$|[–,.)-]|${list("সাল|সন").join("|")}))`,
    `\\d{1,2}(?:\\.\\d)?\\+? ?(?:years?|yrs?|months?|${list("বছর|মাস").join("|")})`,
    "\\d{1,3}(?:st|nd|rd|th)\\b",
    "24 ?/ ?7",
    "\\b(?:iso|windows|office|class|grade|version|section|act|covid|level|unit|no\\.?) ?-?\\d+",
    "\\b[2-5][gd]\\b",
  ].join("|"),
  "g"
);
const NUMBER_WORDS = new Set([
  ..."two|three|four|five|six|seven|eight|nine|ten|dozen|dozens|hundred|hundreds|thousand|thousands|lakh|lakhs|lac|lacs|crore|crores|million|doubled|tripled|halved".split("|"),
  // Not নয় (nine): it also means "is not"
  ...list("দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|দশ|শত|শতাধিক|হাজার|লাখ|লক্ষ|কোটি|দ্বিগুণ|অর্ধেক").flatMap((word) => [word, `${word}টি`, `${word}টা`, `${word}জন`]),
  ...list("দুটি|দুটো|দুজন|তিনজন|দুইজন"),
]);
const hasResult = (text: string) =>
  /(?:^|[^a-z\d])\d/.test(text.replace(NOT_A_RESULT, " ")) || (text.match(WORD) ?? []).some((word) => NUMBER_WORDS.has(word));

const YEAR = /(?:^|\D)(?:19|20)\d\d(?!\d)/;
// "to present" must end there: "to present reports" is work
const DATE_RANGE = new RegExp(`(?:19|20)\\d\\d\\)? ?(?:[–—-]|to|till|${list("থেকে|হতে").join("|")})|(?:[–—-]|\\bto|\\btill) ?(?:present|current|now|date|continuing|${list("বর্তমান|চলমান").join("|")}) ?(?:$|[),.|:;])`);
const COMPANY = new RegExp(`\\b(?:ltd|limited|plc|inc|llc|pvt)\\b|${list("লিমিটেড|লিঃ|লি\\.|প্রাইভেট").join("|")}`);
/** "Accounts Officer, Example Ltd., 2021 - Present" is the job's title, not what the person did */
const isTitle = (text: string) => DATE_RANGE.test(text) || (YEAR.test(text) && COMPANY.test(text));
const NO_EXPERIENCE = new RegExp(`\\b(?:freshers?|no (?:work |job )?experience|not applicable|nil|none)\\b|\\bn/a\\b|${list("ফ্রেশার|অভিজ্ঞতা নেই|প্রযোজ্য নয়").join("|")}`);

interface Block {
  raw: string;
  text: string;
  words: number;
  bullet: boolean;
}

/** Joins lines that a PDF broke in the middle of a sentence, so each point counts once */
const joinWrapped = (lines: Line[]): Block[] => {
  const blocks: Block[] = [];
  let last = "";
  let gap = false;
  for (const line of lines) {
    if (!line.text) {
      gap = true;
      continue;
    }
    const open = blocks.at(-1);
    const continues =
      open &&
      !line.bullet &&
      last.length >= 40 &&
      !/[.:;।!?]$/.test(last) &&
      (/^[a-z(]/.test(line.raw) || (!gap && (/(?:,|&|\b(?:and|or|of|the|to|for|with|in|at|by|from))$/.test(last) || (last.length >= 55 && BANGLA.test(line.raw.charAt(0))))));
    if (open && continues) {
      open.raw += ` ${line.raw}`;
      open.text += ` ${line.text}`;
      open.words += line.words.length;
    } else {
      blocks.push({ raw: line.raw, text: line.text, words: line.words.length, bullet: line.bullet });
    }
    last = line.text;
    gap = false;
  }
  return blocks;
};

const DUTIES = new RegExp(`^(?:job |key |main |major )?(?:dut(?:y|ies)|responsibilit(?:y|ies))\\b|${list("দায়িত্ব")}`);

const numbers = (doc: Doc): CheckResult | null => {
  if (doc.flat) return null;
  const lines = doc.lines.flatMap((line) => {
    if (line.section !== "experience") return [];
    if (!line.heading) return [line];
    return line.heading.rest ? [makeLine(line.heading.rest, false)] : [];
  });
  const filled = lines.filter((line) => line.text);
  // Nothing under the heading: probably a two-column CV whose text came out in another order
  if (!filled.length || (filled.length <= 3 && filled.some((line) => NO_EXPERIENCE.test(line.text)))) return null;

  const blocks = joinWrapped(lines);
  // "1) Example Ltd." with plain lines below each: the marks count the jobs, not the points
  const marked = blocks.filter((block) => block.bullet);
  const jobs = marked.length > 0 && blocks.every((block, i) => !block.bullet || blocks[i + 1]?.bullet === false) && !marked.some((block) => hasResult(block.text));
  const bullets = jobs ? [] : marked.filter((block) => !isTitle(block.text) && block.words >= 4 && !(COMPANY.test(block.text) && !hasResult(block.text)));
  const points =
    bullets.length >= 2 ? bullets : blocks.filter((block) => block.words >= 6 && !(jobs && block.bullet) && !isTitle(block.text) && !(YEAR.test(block.text) || COMPANY.test(block.text)));
  const total = points.length;
  const n = points.filter((point) => hasResult(point.text)).length;
  // "Area of Expertise: ..." or "Skills: ..." inside a job ends the section too early, so its duties may stand below it
  const cut = doc.lines.some((line, i) => {
    if (!line.heading?.sections.includes("skills") || doc.lines[i - 1]?.section !== "experience") return false;
    const after = doc.lines.slice(i + 1);
    // With its list on the lines below it, only a heading for the duties shows that the job goes on
    if (!line.heading.rest) return DUTIES.test(after.find((other) => other.heading)?.text ?? "");
    const next = after.find((other) => other.text);
    return next && (!next.heading || next.heading.sections.includes("part"));
  });
  if (cut && n < 2) return null;
  if (jobs && !n && total >= 2) return null;
  if (total < 2) {
    if (n) return result("numbers", "found", { n, total });
    const words = filled.reduce((sum, line) => sum + line.words.length, 0);
    return words < 40 ? result("numbers", "noDetails") : null;
  }
  if (!n) return result("numbers", "none", { n, total, examples: points.slice(0, 2).map((point) => clip(point.raw)) });
  return result("numbers", n === 1 && total >= 6 ? "few" : "found", { n, total });
};

// --- Wording and length ----------------------------------------------------

/** Set phrases that say nothing about the person, longest first so "hard working" isn't counted twice */
const PHRASES = list(
  "responsible for|duties included|duties include|hard working|hardworking|team player|self motivated|detail oriented|result oriented|results oriented|go getter|think outside the box|out of the box|quick learner|fast learner|honest and sincere|sincere and honest|reputed organization|reputed organisation|reputed company|reputed institution|reputable organization|reputable organisation|challenging position|challenging job|challenging career|challenging environment|build up my career|build my career|utilize my skills|utilise my skills|utilize my knowledge|prove myself|various tasks|various activities|কঠোর পরিশ্রমী|সৎ ও পরিশ্রমী|সৎ এবং পরিশ্রমী|পরিশ্রমী|স্বনামধন্য প্রতিষ্ঠান|সুনামধন্য প্রতিষ্ঠান|স্বনামধন্য কোম্পানি|চ্যালেঞ্জিং পেশা|চ্যালেঞ্জিং পরিবেশ|চ্যালেঞ্জিং কাজ|চ্যালেঞ্জিং পদ|দ্রুত শিখতে পারি|দ্রুত শিখতে সক্ষম|টিম প্লেয়ার|নিজেকে প্রমাণ কর|দায়িত্বে ছিলাম|দায়িত্ব ছিল|বিভিন্ন কাজ কর|দক্ষতা কাজে লাগ|দক্ষতাকে কাজে লাগ|ক্যারিয়ার গড়তে চাই|ক্যারিয়ার গড়তে"
).sort((a, b) => b.length - a.length);

const phrases = (doc: Doc): CheckResult => {
  let text = doc.tokens;
  let n = 0;
  const examples: string[] = [];
  for (const phrase of PHRASES) {
    // Bangla words take endings (প্রতিষ্ঠানে), so only their start has to match
    const needle = BANGLA.test(phrase) ? ` ${phrase}` : ` ${phrase} `;
    const at = text.indexOf(needle);
    if (at < 0) continue;
    examples.push(text.slice(at + 1, text.indexOf(" ", at + phrase.length + 1)));
    const parts = text.split(needle);
    n += parts.length - 1;
    text = parts.join(" | ");
  }
  if (!n) return result("phrases", "none");
  return result("phrases", n === 1 ? "one" : "many", { n, examples: examples.slice(0, 6) });
};

const paragraphs = (doc: Doc): CheckResult | null => {
  if (doc.flat) return null;
  const long: string[] = [];
  let run: Line[] = [];
  const close = () => {
    // Several lines are one paragraph only when they are about equally wide, as wrapped text is
    const widest = Math.max(0, ...run.map((line) => line.raw.length));
    const groups = run.slice(0, -1).every((line) => line.raw.length >= widest * 0.7) ? [run] : run.map((line) => [line]);
    for (const group of groups) {
      const words = group.reduce((sum, line) => sum + line.words.length, 0);
      const separators = group.reduce((sum, line) => sum + count(line.text, /[,|•;/]/g), 0);
      // A long list of skills isn't a paragraph
      if (words > LONG_PARAGRAPH && words / (separators + 1) >= 4) long.push(group[0].raw);
    }
    run = [];
  };
  for (const line of doc.lines) {
    const previous = run.at(-1);
    if (!line.text || line.heading || line.bullet || YEAR.test(line.text) || (previous && previous.raw.length < 45)) close();
    if (line.heading) {
      if (line.heading.rest) run = [makeLine(line.heading.rest, false)];
    } else if (line.text) {
      run.push(line);
    }
  }
  close();
  return long.length ? result("paragraphs", "long", { n: long.length, examples: long.slice(0, 3).map((text) => clip(text)) }) : result("paragraphs", "none");
};

const length = (doc: Doc): CheckResult => result("length", doc.words < SHORT_CV ? "short" : doc.words > LONG_CV ? "long" : "ok", { n: doc.words });

/**
 * Text whose letters are broken, so every other check would warn wrongly: typed in an old Bijoy
 * font (SutonnyMJ), read in the wrong encoding, or Bangla copied from a PDF with its vowel signs
 * out of place.
 */
const isGarbled = (text: string): boolean => {
  const size = count(text, /\S/g);
  const bangla = count(text, BANGLA_LETTERS);
  const latin = count(text, LATIN_LETTERS);
  const bijoy = count(text, /[†‡¨©ª¯¶Ë][A-Za-z]|[A-Za-z][†‡¨©ª¯¶Ë]/g);
  if (bijoy >= 6 && bijoy >= size * 0.015 && bangla < latin * 0.2) return true;
  if (count(text, /à[¦§]/g) >= 6) return true;
  if (count(text, /\uFFFD/g) >= Math.max(10, size * 0.02)) return true;
  // A Bangla word never starts with a vowel sign, and a full vowel never takes one
  const misplaced = count(text, /(?:^|[\s(])[\u09BE-\u09CD\u09D7]|[\u0985-\u0994][\u09BF-\u09CC]/g);
  return misplaced >= 8 && misplaced >= count(text, /[\u0980-\u09FF]+/g) * 0.05;
};

/** Checks the pasted text of a CV. The checks come in the order they should be read. */
export function checkCv(input: string): CvReport {
  const truncated = input.length > MAX_CHARS;
  const text = truncated ? input.slice(0, MAX_CHARS) : input;
  const words = text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  const report: CvReport = { status: "ok", words, flat: false, truncated, checks: [], passed: 0 };
  if (!words) return { ...report, status: "empty" };
  if (isGarbled(text)) return { ...report, status: "garbled" };
  if (words < MIN_WORDS) return { ...report, status: "short" };

  const lines = parse(text);
  const flat = words >= 100 && words / lines.filter((line) => line.text).length > 40;
  const doc: Doc = { lines, tokens: tokenText(text), words, flat };
  const checks = [placeholders, phone, email, education, experience, skills, numbers, grades, phrases, paragraphs, length, references]
    .map((check) => check(doc))
    .filter((check) => check !== null);
  return { ...report, flat, checks, passed: checks.filter((check) => check.level === "good").length };
}

// ---------------------------------------------------------------------------
// Comparing with a job post
// ---------------------------------------------------------------------------

interface Skill {
  label: string;
  /** Names used in job posts and CVs, English and Bangla */
  names: string[];
  /** Words that show the skill in a CV but are too vague to read as a requirement */
  cvOnly: string[];
}

/** [label, names in both languages, words that also show it in a CV] for skills common in job posts here */
const SKILLS: Skill[] = (
  [
    ["MS Office", "ms office|microsoft office|office application|office package|office suite|এমএস অফিস|মাইক্রোসফট অফিস", "ms word|ms excel|microsoft word|microsoft excel|excel|powerpoint|এমএস ওয়ার্ড|এক্সেল|পাওয়ারপয়েন্ট"],
    ["MS Excel", "ms excel|microsoft excel|advanced excel|excel sheet|excel spreadsheet|এমএস এক্সেল|মাইক্রোসফট এক্সেল|এক্সেল", "excel|spreadsheet"],
    ["MS Word", "ms word|microsoft word|এমএস ওয়ার্ড|মাইক্রোসফট ওয়ার্ড", "ওয়ার্ড"],
    ["PowerPoint", "powerpoint|power point|পাওয়ারপয়েন্ট|পাওয়ার পয়েন্ট", ""],
    ["Typing", "typing|টাইপিং|টাইপ করার", "typist|wpm|টাইপ"],
    ["Data entry", "data entry|ডাটা এন্ট্রি|ডেটা এন্ট্রি", ""],
    ["Data analysis", "data analysis|data analytics|ডেটা অ্যানালাইসিস|ডাটা অ্যানালাইসিস|তথ্য বিশ্লেষণ", "data analyst"],
    ["Tally", "tally|ট্যালি", ""],
    ["ERP", "erp|ইআরপি", "sap|odoo"],
    ["SAP", "sap", ""],
    ["QuickBooks", "quickbooks|quick books|কুইকবুকস", ""],
    ["Accounting", "accounting|accountancy|bookkeeping|book keeping|হিসাবরক্ষণ|হিসাব রক্ষণ|হিসাববিজ্ঞান|অ্যাকাউন্টিং|একাউন্টিং", "accounts|accountant|হিসাবরক্ষক"],
    ["VAT", "vat|ভ্যাট", "mushak|মূসক"],
    ["Tax", "tax|taxation|income tax|আয়কর|ট্যাক্স", ""],
    ["Bank reconciliation", "bank reconciliation|ব্যাংক রিকনসিলিয়েশন|ব্যাংক হিসাব মেলানো", "reconciliation|reconciled|reconcile"],
    ["Auditing", "audit|auditing|internal audit|অডিট|নিরীক্ষা", "auditor|audited"],
    ["Payroll", "payroll|পেরোল|বেতন প্রস্তুত", ""],
    ["Budgeting", "budgeting|budget preparation|বাজেট প্রণয়ন|বাজেট তৈরি", "budget|budgets|বাজেট"],
    ["Financial reporting", "financial reporting|financial statement|financial report|আর্থিক প্রতিবেদন", ""],
    ["Cash handling", "cash handling|cash management|ক্যাশ হ্যান্ডলিং|নগদ লেনদেন", "cashier|ক্যাশিয়ার"],
    ["Inventory", "inventory|stock management|ইনভেন্টরি|মজুত", "stock|স্টক"],
    ["Procurement", "procurement|purchasing|প্রকিউরমেন্ট|ক্রয়", "purchase|procured"],
    ["Supply chain", "supply chain|সাপ্লাই চেইন", ""],
    ["Logistics", "logistics|লজিস্টিকস|লজিস্টিক", ""],
    ["Import and export", "import export|import and export|export import|আমদানি রপ্তানি|আমদানি ও রপ্তানি", "import|export|আমদানি|রপ্তানি"],
    ["Merchandising", "merchandising|মার্চেন্ডাইজিং", "merchandiser|মার্চেন্ডাইজার"],
    ["Compliance", "compliance|কমপ্লায়েন্স", ""],
    ["Quality control", "quality control|quality assurance|মান নিয়ন্ত্রণ|কোয়ালিটি কন্ট্রোল", "qc|qa|quality inspector"],
    ["Production planning", "production planning|উৎপাদন পরিকল্পনা", ""],
    ["Sales", "sales|বিক্রয়|সেলস", "sold|বিক্রি"],
    ["Marketing", "marketing|বিপণন|মার্কেটিং", ""],
    ["Digital marketing", "digital marketing|ডিজিটাল মার্কেটিং", ""],
    ["Facebook ads", "facebook ads|facebook marketing|ফেসবুক মার্কেটিং|ফেসবুক অ্যাড", "meta ads"],
    ["SEO", "seo|search engine optimization|search engine optimisation|এসইও", ""],
    ["Social media", "social media|সোশ্যাল মিডিয়া|সামাজিক যোগাযোগমাধ্যম", "facebook page"],
    ["Content writing", "content writing|content writer|content creation|কনটেন্ট রাইটিং|কনটেন্ট তৈরি", ""],
    ["Graphic design", "graphic design|graphics design|graphic designer|graphics designer|গ্রাফিক ডিজাইন|গ্রাফিক্স ডিজাইন", ""],
    ["Photoshop", "photoshop|ফটোশপ", ""],
    ["Illustrator", "adobe illustrator|illustrator|ইলাস্ট্রেটর", ""],
    ["Video editing", "video editing|video editor|ভিডিও এডিটিং|ভিডিও সম্পাদনা", "premiere"],
    ["AutoCAD", "autocad|auto cad|অটোক্যাড", ""],
    ["Customer service", "customer service|customer support|customer care|client service|গ্রাহক সেবা|গ্রাহকসেবা|কাস্টমার সার্ভিস|কাস্টমার কেয়ার", ""],
    ["Communication", "communication skill|communication|যোগাযোগ দক্ষতা|যোগাযোগের দক্ষতা|যোগাযোগে দক্ষ", ""],
    ["Negotiation", "negotiation|negotiating|দরকষাকষি|দর কষাকষি", "negotiated|negotiate"],
    ["Presentation", "presentation skill|presentation|উপস্থাপনা|প্রেজেন্টেশন", ""],
    ["Leadership", "leadership|নেতৃত্ব", "led|supervised|team leader"],
    ["Teamwork", "teamwork|team work|দলগতভাবে কাজ|দলগত কাজ|টিমওয়ার্ক", "team"],
    ["Problem solving", "problem solving|সমস্যা সমাধান", "solved"],
    ["Time management", "time management|সময় ব্যবস্থাপনা", ""],
    ["Report writing", "report writing|report preparation|প্রতিবেদন তৈরি|রিপোর্ট তৈরি|প্রতিবেদন লেখা", "report|reports|প্রতিবেদন|রিপোর্ট"],
    ["English", "english|ইংরেজি", ""],
    ["Project management", "project management|প্রকল্প ব্যবস্থাপনা", "project manager"],
    ["Monitoring and evaluation", "monitoring and evaluation|monitoring evaluation|পর্যবেক্ষণ ও মূল্যায়ন", ""],
    ["Microfinance", "microfinance|micro finance|microcredit|ক্ষুদ্রঋণ|ক্ষুদ্র ঋণ", ""],
    ["Field work", "field work|fieldwork|field visit|মাঠ পর্যায়|মাঠপর্যায়", "field"],
    ["KYC", "kyc|know your customer", ""],
    ["Labour law", "labour law|labor law|শ্রম আইন", ""],
    ["Driving licence", "driving licence|driving license|ড্রাইভিং লাইসেন্স", ""],
    ["Motorcycle", "motorcycle|motor cycle|motorbike|মোটরসাইকেল", ""],
    ["Teaching", "teaching|শিক্ষকতা|পাঠদান", "teacher|taught|শিক্ষক"],
    ["Research", "research|গবেষণা", ""],
    ["SPSS", "spss", ""],
    ["Nursing", "nursing|নার্সিং", "nurse|নার্স"],
    ["Electrical work", "electrical|ইলেকট্রিক্যাল|বৈদ্যুতিক", "electrician|ইলেকট্রিশিয়ান"],
    ["Maintenance", "maintenance|রক্ষণাবেক্ষণ", ""],
    ["Troubleshooting", "troubleshooting|troubleshoot|ট্রাবলশুটিং", ""],
    ["Networking", "networking|নেটওয়ার্কিং", ""],
    ["SQL", "sql|mysql|postgresql", ""],
    ["Power BI", "power bi|powerbi", ""],
    ["Python", "python|পাইথন", ""],
    ["Java", "java", ""],
    ["JavaScript", "javascript|typescript|জাভাস্ক্রিপ্ট", ""],
    ["PHP", "php", ""],
    ["Laravel", "laravel", ""],
    ["React", "react js|reactjs|react native", "react"],
    ["Node.js", "node js|nodejs", ""],
    ["HTML and CSS", "html css|html|html5|css|css3", ""],
    ["WordPress", "wordpress|ওয়ার্ডপ্রেস", ""],
    ["Git", "git|github", ""],
    ["C++", "c++", ""],
    ["C#", "c#", ""],
    ["IELTS", "ielts|আইইএলটিএস", ""],
  ] as Array<[string, string, string]>
).map(([label, names, cvOnly]) => ({ label, names: list(names), cvOnly: cvOnly ? list(cvOnly) : [] }));

/** Bangla names match with any ending (এক্সেলে, এক্সেলের); English ones as whole words, or with an s */
const needles = (name: string) => (BANGLA.test(name) ? [` ${name}`] : [` ${name} `, ` ${name}s `]);
const hasName = (tokens: string, name: string) => needles(name).some((needle) => tokens.includes(needle));
const inCv = (skill: Skill, tokens: string) => skill.names.some((name) => hasName(tokens, name)) || skill.cvOnly.some((name) => hasName(tokens, name));

/** Longest names first, so "digital marketing" isn't read as "marketing" too */
const SKILL_NAMES = SKILLS.flatMap((skill) => skill.names.map((name) => ({ skill, name }))).sort((a, b) => b.name.length - a.name.length);

/** Everyday words and the words every job post uses: never worth adding to a CV */
const STOP_WORDS = [
  ...list(
    "about|above|across|after|again|against|all|also|always|among|another|any|anyone|apply|are|area|areas|around|because|been|before|being|below|best|better|between|both|but|can|come|could|day|days|does|doing|done|during|each|either|etc|even|every|few|first|follow|following|from|full|further|get|give|given|good|great|had|has|have|having|here|high|highly|him|his|her|how|important|into|its|join|just|keep|kind|know|last|least|less|like|long|look|looking|made|make|making|many|may|more|most|much|must|need|needed|needs|new|next|not|now|off|only|onto|other|others|our|out|over|own|part|per|plus|please|same|she|should|since|some|such|sure|take|than|that|the|their|them|then|there|these|they|this|those|through|time|times|together|too|under|until|upon|use|used|using|very|want|was|way|well|were|what|when|where|which|while|who|whom|whose|will|willing|with|within|without|would|year|years|month|months|monthly|week|weekly|daily|yearly|hour|hours|you|your"
  ),
  ...list(
    "ability|able|added|additional|address|advantage|allowance|annual|applicant|applicants|application|applications|appointment|attached|attractive|background|based|basic|benefit|benefits|bonus|candidate|candidates|career|chance|circular|closing|colleague|colleagues|company|compensation|consider|considered|contact|context|contract|copy|criteria|current|date|deadline|degree|department|description|designation|desired|details|duration|duties|duty|education|educational|email|employee|employees|employer|employment|ensure|environment|equal|essential|excellent|executive|experience|experienced|facilities|facility|female|festival|field|fluent|friday|fresher|freshers|functions|general|graduate|graduation|group|head|hiring|holiday|human|immediate|immediately|includes|including|increment|industry|information|institution|interested|interview|issue|junior|knowledge|language|leading|leave|level|limited|location|lunch|maintain|male|manage|management|manager|mandatory|maximum|member|members|minimum|mobile|nature|negotiable|number|office|officer|offered|opportunity|organization|organisation|package|people|performance|person|personal|phone|photo|photograph|place|position|post|preferable|preferably|preferred|prepare|present|proper|properly|provide|provided|provident|published|qualification|qualifications|qualified|reference|regular|related|relevant|relevent|report|required|requirement|requirements|requires|resource|resources|responsibilities|responsibility|responsible|result|resume|review|role|salary|saturday|selected|send|senior|service|sharp|short|shortlisted|skill|skilled|skills|smart|source|staff|status|strong|subject|submit|successful|summary|sunday|support|supporting|system|task|tasks|team|term|terms|title|training|type|university|vacancies|vacancy|various|walk|website|wise|work|worker|working|workplace|write|written|assistant|associate|bachelor|bachelors|master|masters|honors|honours|diploma|dhaka|bangladesh|bangladeshi|bangla|chattogram|chittagong|gazipur|narayanganj|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|uttara|gulshan|banani|mirpur|savar|motijheel|taka|bdjobs|activities|different|daily|needs|existing|effective|effectively|efficient|efficiently|successfully|timely|time|self|motivated|hard|energetic|dynamic|honest|sincere|pressure|both|males|females|only|age|ages|online|hotjobs|google|form"
  ),
  ...list(
    "এবং|অথবা|কিংবা|জন্য|থেকে|সাথে|সঙ্গে|করা|করতে|করে|করার|করুন|করবেন|করবে|হবে|হতে|হবেন|হয়|হলে|হওয়া|হিসেবে|হিসাবে|আছে|থাকতে|থাকা|থাকলে|থাকবে|প্রার্থী|আবেদন|চাকরি|নিয়োগ|বিজ্ঞপ্তি|যোগ্যতা|অভিজ্ঞতা|অভিজ্ঞ|শিক্ষাগত|দক্ষতা|দক্ষ|বেতন|মাসিক|টাকা|বছর|মাস|ন্যূনতম|কমপক্ষে|সর্বনিম্ন|সর্বোচ্চ|বয়স|বয়সসীমা|পুরুষ|মহিলা|নারী|উভয়|কর্মস্থল|কর্মক্ষেত্র|প্রতিষ্ঠান|কোম্পানি|দায়িত্ব|কর্তব্য|কাজ|কর্ম|কর্মী|কর্মকর্তা|কর্মচারী|সময়|যেকোনো|যেকোন|প্রয়োজন|প্রয়োজনীয়|আগ্রহী|তারিখ|ইমেইল|ঠিকানা|মোবাইল|নম্বর|সিভি|ছবি|সুযোগ|সুবিধা|আলোচনা|সাপেক্ষে|ভালো|উপর|ওপর|বিষয়|বিভাগ|অফিস|প্রতি|দিন|সকল|সব|অন্যান্য|নিয়ে|আমাদের|আপনার|তাদের|একজন|সম্পর্কে|ধারণা|জ্ঞান|অগ্রাধিকার|দেওয়া|দেয়া|দিতে|পাস|স্নাতক|স্নাতকোত্তর|ডিগ্রি|অনার্স|মাস্টার্স|সমমান|এসএসসি|এইচএসসি|পদের|পদবি|পদসংখ্যা|ঢাকা|বাংলাদেশ|চট্টগ্রাম|গাজীপুর|নারায়ণগঞ্জ|সিলেট|খুলনা|রাজশাহী|অবশ্যই|বিশেষ|সংশ্লিষ্ট|সংক্রান্ত|যোগাযোগ|মধ্যে|পর্যন্ত|নির্ধারিত|নিয়মিত|সহকারী|সিনিয়র|জুনিয়র|ম্যানেজার|ব্যবস্থাপক|আগামী|বর্তমান|পরিচালনা|মানসিকতা|সক্ষম|সম্পন্ন|প্রদান|অনুযায়ী|পূর্ণকালীন|ফুলটাইম|বোনাস|উৎসব|জানতে|জানা|রাখতে|রাখা|পারতে|পাঠাতে|পাঠানো|নিতে|বলতে|আবেদনপত্র"
  ),
];

const COMPANY_WORDS = wordSet("ltd|limited|group|plc|inc|llc|foundation|লিমিটেড|লি|লিঃ|গ্রুপ|ফাউন্ডেশন");
const BANGLA_ENDINGS = list("গুলোর|গুলো|সমূহ|দেরকে|দের|ভাবে|য়ের|ের|কে|তে|টি|র|ে|য়").sort((a, b) => b.length - a.length);

/** The word without its plural s or Bangla endings, so its forms count together. Not a word to show. */
const stem = (word: string): string => {
  if (BANGLA.test(word)) {
    const ending = BANGLA_ENDINGS.find((item) => word.endsWith(item) && word.length - item.length >= 3);
    return ending ? stem(word.slice(0, -ending.length)) : word;
  }
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  return word.length > 3 && /[^su]s$/.test(word) ? word.slice(0, -1) : word;
};

const STOP_STEMS = new Set(STOP_WORDS.flatMap((word) => [word, stem(word)]));

/** Words of the same family: "ledger" and "ledgers", "supervision" and "supervised" */
const related = (a: string, b: string) => {
  const longest = Math.max(a.length, b.length);
  let same = 0;
  while (same < a.length && same < b.length && a[same] === b[same]) same++;
  return same >= 4 && same >= longest * 0.55;
};

/** Words the job post repeats that aren't in the skills list, most frequent first */
const repeatedWords = (job: string, used: Set<string>): string[] => {
  const tokens = job.normalize("NFC").replace(INVISIBLE, "").match(WORD) ?? [];
  // "Example Textiles Ltd.": the employer's name is not a skill
  const names = new Set<string>();
  tokens.forEach((token, index) => {
    if (!COMPANY_WORDS.has(token.toLowerCase())) return;
    for (const name of tokens.slice(Math.max(0, index - 3), index)) names.add(stem(name.toLowerCase()));
  });
  const groups = new Map<string, { word: string; n: number; plain: boolean }>();
  for (const token of tokens) {
    const word = token.toLowerCase();
    const key = stem(word);
    if (word.length < 4 || STOP_STEMS.has(key) || used.has(word) || used.has(key) || names.has(key)) continue;
    const group = groups.get(key) ?? { word, n: 0, plain: false };
    group.n += 1;
    // Written only with a capital, it is more likely a name of a place or brand
    group.plain ||= token === word;
    if (word.length < group.word.length) group.word = word;
    groups.set(key, group);
  }
  return [...groups.values()]
    .filter((group) => group.n >= 2 && group.plain)
    .sort((a, b) => b.n - a.n)
    .slice(0, 8)
    .map((group) => group.word);
};

/** Which skills and repeated words of a job post the CV has, and which it doesn't */
export function matchJob(cvInput: string, jobInput: string): JobMatch {
  const cvText = cvInput.slice(0, MAX_CHARS);
  const jobText = jobInput.slice(0, MAX_JOB_CHARS);
  const cv = tokenText(cvText);
  const job = tokenText(jobText);
  const inBangla = (text: string) => count(text, BANGLA_LETTERS) > count(text, LATIN_LETTERS);
  const mixed = inBangla(cvText) !== inBangla(jobText);
  if (count(job, TOKEN) < 8 || isGarbled(jobText)) return { status: "short", found: [], missing: [], mixed };

  // Skills from the list, in the order the job post names them
  const asked = new Map<Skill, { at: number; label: string }>();
  const used = new Set<string>();
  let rest = job;
  for (const { skill, name } of SKILL_NAMES) {
    for (const needle of needles(name)) {
      if (!rest.includes(needle)) continue;
      rest = rest.split(needle).join(" | ");
      const at = job.indexOf(needle);
      const known = asked.get(skill);
      // Shown as the job post writes it: এক্সেল, not MS Excel, in a Bangla post
      asked.set(skill, { at: Math.min(at, known?.at ?? at), label: known?.label ?? (BANGLA.test(name) ? name : skill.label) });
      for (const word of name.split(" ")) used.add(word).add(stem(word));
    }
  }
  // "Excel" alone is a skill only with a capital: "an opportunity to excel" isn't
  const excel = SKILLS.find((skill) => skill.label === "MS Excel");
  if (excel && !asked.has(excel) && /(?:^|[^A-Za-z])(?:Excel|EXCEL)(?![A-Za-z])/.test(jobText)) {
    asked.set(excel, { at: job.indexOf(" excel "), label: excel.label });
    used.add("excel");
  }

  const found: string[] = [];
  const missing: string[] = [];
  for (const [skill, { label }] of [...asked].sort(([, a], [, b]) => a.at - b.at).slice(0, 24)) (inCv(skill, cv) ? found : missing).push(label);
  if (!mixed) {
    const cvWords = [...new Set(cv.match(WORD) ?? [])];
    for (const word of repeatedWords(jobText, used)) (cvWords.some((other) => related(word, other)) ? found : missing).push(word);
  }
  return { status: found.length + missing.length ? "ok" : "few", found, missing, mixed };
}

// ---------------------------------------------------------------------------
// The example behind "Try with a sample"
// ---------------------------------------------------------------------------

/**
 * A made-up person (the same one as lib/resume/sampleContent.ts) with typical faults left in, and a
 * made-up job post. The phone number is not a real one and .example addresses can't exist.
 */
export const SAMPLES: Record<"en" | "bn", { cv: string; job: string }> = {
  en: {
    cv: `Nusrat Jahan
Accounts Officer
Mirpur, Dhaka
Mobile: 01XXX-XXXXXX
Email: nusrat.jahan@mail.example

Career Objective
To build up my career in a reputed organization where I can utilize my skills in a challenging environment.

Work Experience
Accounts Officer, Example Textiles Ltd., Feb 2024 - Present
• Responsible for monthly accounts and supplier payments
• Prepare VAT returns and check bank statements
• Maintain files and vouchers for the accounts department
Junior Accountant, Sample Traders, Jan 2023 - Jan 2024
• Recorded daily sales entries in Tally
• Checked stock against invoices every week

Education
BBA in Accounting, Example University, 2022, CGPA 3.52 out of 4.00
HSC, Business Studies, Example College, 2018, GPA 4.83 out of 5.00
SSC, Business Studies, Example High School, 2016, GPA 4.94 out of 5.00

Skills
Tally, MS Word, VAT, Payroll, Bank statements`,
    job: `Accounts Executive wanted at Sample Foods Ltd.

Requirements:
- BBA in Accounting or Finance with 2 years of experience
- Good knowledge of VAT and tax, bank reconciliation and MS Excel
- Experience with Tally or other ERP software
- Good communication skills in English

Responsibilities:
- Keep the ledger and check supplier invoices
- Close the monthly ledger on time`,
  },
  bn: {
    cv: `নুসরাত জাহান
হিসাবরক্ষণ কর্মকর্তা
মিরপুর, ঢাকা
মোবাইল: ০১XXX-XXXXXX
ইমেইল: nusrat.jahan@mail.example

ক্যারিয়ারের উদ্দেশ্য
একটি স্বনামধন্য প্রতিষ্ঠানে চ্যালেঞ্জিং পরিবেশে কাজ করে নিজের দক্ষতা কাজে লাগাতে চাই। আমি সৎ ও পরিশ্রমী।

কর্ম অভিজ্ঞতা
হিসাবরক্ষণ কর্মকর্তা, উদাহরণ টেক্সটাইলস লি., ফেব্রুয়ারি ২০২৪ - বর্তমান
• মাসিক হিসাব ও সরবরাহকারীর বিল দেখাশোনা করি
• ভ্যাট রিটার্ন তৈরি করি ও ব্যাংকের হিসাব দেখি
• হিসাব বিভাগের ফাইল ও ভাউচার গুছিয়ে রাখি
জুনিয়র হিসাবরক্ষক, নমুনা ট্রেডার্স, জানুয়ারি ২০২৩ - জানুয়ারি ২০২৪
• প্রতিদিনের বিক্রির হিসাব ট্যালিতে তুলেছি
• প্রতি সপ্তাহে চালানের সঙ্গে মজুত মিলিয়েছি

শিক্ষাগত যোগ্যতা
বিবিএ (হিসাববিজ্ঞান), উদাহরণ বিশ্ববিদ্যালয়, ২০২২, সিজিপিএ ৩.৫২ (৪.০০ এর মধ্যে)
এইচএসসি, ব্যবসায় শিক্ষা, উদাহরণ কলেজ, ২০১৮, জিপিএ ৪.৮৩ (৫.০০ এর মধ্যে)
এসএসসি, ব্যবসায় শিক্ষা, উদাহরণ উচ্চ বিদ্যালয়, ২০১৬, জিপিএ ৪.৯৪ (৫.০০ এর মধ্যে)

দক্ষতা
ট্যালি, এমএস ওয়ার্ড, ভ্যাট, বেতন হিসাব`,
    job: `হিসাবরক্ষণ নির্বাহী নিয়োগ, নমুনা ফুডস লিমিটেড

যোগ্যতা:
- হিসাববিজ্ঞানে বিবিএ, সঙ্গে ২ বছরের অভিজ্ঞতা
- ভ্যাট ও আয়কর, এমএস এক্সেল এবং ট্যালিতে ভালো দক্ষতা
- ইংরেজিতে যোগাযোগের দক্ষতা

দায়িত্ব:
- প্রতি মাসের লেজার ঠিক রাখা ও ইনভয়েস যাচাই করা
- মাস শেষে লেজার বন্ধ করে প্রতিবেদন তৈরি করা`,
  },
};
