import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";
import { checkCv, matchJob, MAX_CHARS, OUTCOMES, SAMPLES, type CheckId, type CvReport } from "./cvCheck";

// Run with: npx tsx --test src/lib/cvCheck.test.ts
// Every person, company and number below is made up.

const outcome = (report: CvReport, id: CheckId) => report.checks.find((check) => check.id === id)?.outcome;
const examples = (report: CvReport, id: CheckId) => report.checks.find((check) => check.id === id)?.examples ?? [];
const problems = (report: CvReport) => report.checks.filter((check) => check.level !== "good").map((check) => `${check.id}.${check.outcome}`);

const GOOD_EN = `RAHIM UDDIN
Senior Accounts Officer
House 12, Road 4, Mirpur, Dhaka 1216
Mobile: +880 1712-345678 | Email: rahim.uddin@gmail.com

CAREER OBJECTIVE
Accounts officer with 5 years of experience in monthly closing, VAT returns and supplier payments, looking for a senior role in a manufacturing company.

WORK EXPERIENCE
Senior Accounts Officer
Meghna Example Textiles Ltd., Gazipur
January 2021 – Present
• Close the monthly accounts of 2 factories within 5 working days
• Prepare VAT returns and reconcile 4 bank accounts every month
• Cut late supplier payments from 18 to 3 a month by moving to a weekly schedule
• Trained new staff on Tally and voucher filing
Accounts Assistant
Sample Traders, Dhaka
March 2018 – December 2020
• Recorded about 40 sales entries a day in Tally
• Checked stock against invoices every week

EDUCATIONAL QUALIFICATION
BBA in Accounting, Example University, 2017, CGPA 3.45 out of 4.00
HSC, Business Studies, Dhaka Board, 2013, GPA 4.80 out of 5.00
SSC, Business Studies, Dhaka Board, 2011, GPA 5.00 out of 5.00

COMPUTER SKILLS
MS Excel (pivot tables, VLOOKUP), Tally ERP, MS Word, email

LANGUAGES
Bangla (native), English (fluent)

REFERENCES
Dr. Karim Hossain, Professor, Example University, 01812-345678, karim@example-university.edu

DECLARATION
I hereby declare that the information given above is true to the best of my knowledge.`;

const GOOD_BN = `মোঃ রহিম উদ্দিন
হিসাবরক্ষণ কর্মকর্তা
মিরপুর, ঢাকা
মোবাইল: ০১৭১২-৩৪৫৬৭৮
ইমেইল: rahim.uddin@gmail.com

ক্যারিয়ারের উদ্দেশ্য
মাসিক হিসাব সমাপনী, ভ্যাট রিটার্ন ও সরবরাহকারীর বিল পরিশোধে ৫ বছরের অভিজ্ঞতা আছে। উৎপাদন প্রতিষ্ঠানে জ্যেষ্ঠ পদে কাজ করতে চাই।

কর্ম অভিজ্ঞতা
হিসাবরক্ষণ কর্মকর্তা, উদাহরণ টেক্সটাইলস লিমিটেড, জানুয়ারি ২০২১ - বর্তমান
• ২টি কারখানার মাসিক হিসাব ৫ কর্মদিবসের মধ্যে সম্পন্ন করি
• ভ্যাট রিটার্ন তৈরি করি ও ৪টি ব্যাংক হিসাব মিলিয়ে দেখি
• সরবরাহকারীর বিল সাপ্তাহিক সূচিতে এনে বিলম্ব ফি বন্ধ করেছি
সহকারী হিসাবরক্ষক, নমুনা ট্রেডার্স, মার্চ ২০১৮ - ডিসেম্বর ২০২০
• প্রতিদিন প্রায় চল্লিশটি বিক্রির হিসাব ট্যালিতে তুলেছি
• প্রতি সপ্তাহে চালানের সঙ্গে মজুত মিলিয়েছি

শিক্ষাগত যোগ্যতা
বিবিএ (হিসাববিজ্ঞান), উদাহরণ বিশ্ববিদ্যালয়, ২০১৭, সিজিপিএ ৩.৪৫ (৪.০০ এর মধ্যে)
এইচএসসি, ব্যবসায় শিক্ষা, ঢাকা বোর্ড, ২০১৩, জিপিএ ৪.৮০ (৫.০০ এর মধ্যে)
এসএসসি, ব্যবসায় শিক্ষা, ঢাকা বোর্ড, ২০১১, জিপিএ ৫.০০ (৫.০০ এর মধ্যে)

কম্পিউটার দক্ষতা
এমএস এক্সেল, ট্যালি, এমএস ওয়ার্ড

ভাষাগত দক্ষতা
বাংলা (মাতৃভাষা), ইংরেজি (সাবলীল)

রেফারেন্স
ড. করিম হোসেন, অধ্যাপক, উদাহরণ বিশ্ববিদ্যালয়, ০১৮১২-৩৪৫৬৭৮

ঘোষণা
আমি এই মর্মে ঘোষণা করছি যে, উপরে প্রদত্ত সকল তথ্য আমার জানা মতে সত্য ও নির্ভুল।`;

const WEAK = `Your Name
Address: [Your Address]
cuteboy_rahim@gmail.com

Objective
To work in a challenging environment of a reputed organization and utilize my skills. I am hard working and a team player.

I am a very sincere person and I like to work with other people. I want to learn new things every day.`;

describe("good CVs raise no false alarms", () => {
  test("English", () => {
    const report = checkCv(GOOD_EN);
    assert.equal(report.status, "ok");
    assert.deepEqual(problems(report), []);
    assert.equal(report.checks.length, Object.keys(OUTCOMES).length);
    assert.equal(report.passed, report.checks.length);
    assert.deepEqual(examples(report, "phone"), ["+880 1712-345678"]);
    assert.deepEqual(examples(report, "email"), ["rahim.uddin@gmail.com"]);
    assert.equal(outcome(report, "references"), "both");
  });

  test("Bangla", () => {
    const report = checkCv(GOOD_BN);
    assert.equal(report.status, "ok");
    assert.deepEqual(problems(report), []);
    assert.equal(report.passed, report.checks.length);
    assert.equal(outcome(report, "references"), "both");
    assert.equal(outcome(report, "numbers"), "found");
  });

  test("Bangla with the other spelling of য় and ড় (decomposed letters)", () => {
    assert.deepEqual(problems(checkCv(GOOD_BN.normalize("NFD"))), []);
  });
});

describe("a weak CV", () => {
  const report = checkCv(WEAK);

  test("puts the serious gaps first", () => {
    assert.equal(outcome(report, "placeholders"), "found");
    assert.equal(outcome(report, "phone"), "missing");
    assert.equal(outcome(report, "education"), "missing");
    for (const id of ["placeholders", "phone", "education"] as const) assert.equal(report.checks.find((check) => check.id === id)?.level, "fix");
  });

  test("finds the rest", () => {
    assert.equal(outcome(report, "email"), "casual");
    assert.equal(outcome(report, "experience"), "missing");
    assert.equal(outcome(report, "skills"), "missing");
    assert.equal(outcome(report, "length"), "short");
    assert.equal(outcome(report, "phrases"), "many");
    assert.ok(examples(report, "phrases").includes("hard working"));
    assert.ok(examples(report, "phrases").includes("team player"));
  });

  test("leaves out checks that need a section it doesn't have", () => {
    assert.equal(outcome(report, "numbers"), undefined);
    assert.equal(outcome(report, "grades"), undefined);
  });
});

describe("text that can't be checked", () => {
  test("empty", () => {
    for (const text of ["", "   \n\t \n", "• • •", "\u200B\u200B"]) assert.equal(checkCv(text).status, "empty", JSON.stringify(text));
  });

  test("very short", () => {
    const report = checkCv("Rahim Uddin, Accounts Officer, 01712345678");
    assert.equal(report.status, "short");
    assert.deepEqual(report.checks, []);
  });

  test("typed in an old Bijoy font", () => {
    const bijoy = "wk¶vMZ †hvM¨Zv wcZvi bvg gvZvi bvg ¯’vqx wVKvbv eZ©gvb wVKvbv Awf¨Zv Kg© †gvevBj b¤^i ag© RvZxqZv Rb¥ ZvwiL ˆeevwnK Ae¯’v XvKv wek¦we`¨vjq †_‡K ¯œvZK cvm K‡iwQ Ges eZ©gv‡b GKwU cÖwZôv‡b Kg©iZ AvwQ ";
    assert.equal(checkCv(bijoy).status, "garbled");
  });

  test("Bangla copied from a PDF with its vowel signs out of place", () => {
    const broken = "িশক্ষাগত েযাগ্যতা অিভজ্ঞতা িহসাব িবভাগ েমাবাইল িঠকানা েজলা িবষয় িবশ্বিবদ্যালয় ".repeat(4);
    assert.equal(checkCv(broken).status, "garbled");
  });

  test("a good CV is never called garbled", () => {
    assert.equal(checkCv(`${GOOD_EN}\nTrade mark: Example® © 2024, résumé, 100 µm, § 4`).status, "ok");
  });
});

describe("phone numbers", () => {
  const withPhone = (line: string) => checkCv(GOOD_EN.replace("Mobile: +880 1712-345678 | ", `${line}\n`).replace(", 01812-345678", ""));

  test("every usual way of writing a Bangladeshi mobile number", () => {
    for (const number of ["01712345678", "01712-345678", "017 1234 5678", "+8801712345678", "+88 01712 345678", "(+88) 01712345678", "+88-017-12345678", "8801712345678", "০১৭১২৩৪৫৬৭৮", "+৮৮০ ১৭১২-৩৪৫৬৭৮", "01712 345 678"]) {
      const report = withPhone(number);
      assert.equal(outcome(report, "phone"), "found", number);
      assert.deepEqual(examples(report, "phone"), ["+880 1712-345678"], number);
    }
  });

  test("a long dash, or spaces around the hyphen", () => {
    for (const number of ["01712 - 345678", "01712–345678", "01712 – 345678", "017–12345678", "+880–1712–345678", "+880 - 1712-345678", "+880 - 1712 - 345678", "০১৭১২–৩৪৫৬৭৮", "০১৭১২ - ৩৪৫৬৭৮", "Dhaka 1216 – 01712345678"]) {
      const report = withPhone(number);
      assert.equal(outcome(report, "phone"), "found", number);
      assert.deepEqual(examples(report, "phone"), ["+880 1712-345678"], number);
    }
    const short = withPhone("Mobile: 01712–34567");
    assert.equal(outcome(short, "phone"), "wrongLength");
    assert.equal(short.checks.find((check) => check.id === "phone")?.n, 10);
  });

  test("a bracket after the country code", () => {
    for (const number of ["(+880) 1712 345678", "(+880)1712-345678", "+880 (0) 1712-345678", "+88(0)1712345678", "Mobile: (+880) 1712 345678"]) {
      const report = withPhone(number);
      assert.equal(outcome(report, "phone"), "found", number);
      assert.deepEqual(examples(report, "phone"), ["+880 1712-345678"], number);
    }
  });

  test("a digit too few or too many", () => {
    const short = withPhone("Mobile: 0171234567");
    assert.equal(outcome(short, "phone"), "wrongLength");
    assert.equal(short.checks.find((check) => check.id === "phone")?.n, 10);
    assert.equal(outcome(withPhone("Mobile: 017123456789"), "phone"), "wrongLength");
    assert.equal(outcome(withPhone("Mobile: 1712345678"), "phone"), "wrongLength");
  });

  test("a number from another country, or a landline, is not called missing", () => {
    assert.equal(outcome(withPhone("Mobile: +971 50 123 4567"), "phone"), "other");
    assert.equal(outcome(withPhone("Phone: 02-9876543"), "phone"), "other");
  });

  test("an NID, a date and years are not phone numbers", () => {
    assert.equal(outcome(withPhone("NID: 19881712345678901, Date of birth: 01/03/1988, Session 2009-2013"), "phone"), "missing");
  });

  test("date ranges, rolls and an NID with a long dash or a spaced hyphen are not phone numbers", () => {
    for (const line of [
      "Sales Officer, 01.3.2019–31.12.2021",
      "Sales Officer, 01.3.2019-31.12.2021",
      "Sales Officer, 01.3.19 - 31.12.20",
      "Sales Officer, 01-3-2019–31-12-2021",
      "Contact person, 01.03.2019 – 31.12.2021",
      "Call centre agent, 2019 - 2021",
      "Contact: Session 2009–2013",
      "জন্ম তারিখ: ০১.৩.১৯৯৮",
      "NID: 1988 - 1712345678901",
      "NID: 1988–1712345678901",
      "SSC Roll: 171234 – 567890, Year 2015",
      "Roll 101712 - 345678",
    ]) {
      assert.equal(outcome(withPhone(line), "phone"), "missing", line);
    }
  });

  test("the referee's number is not the applicant's", () => {
    const report = checkCv(GOOD_EN.replace("Mobile: +880 1712-345678 | ", ""));
    assert.equal(outcome(report, "phone"), "onlyReference");
    // The applicant's own number, even with a digit missing, comes first
    assert.equal(outcome(checkCv(GOOD_EN.replace("1712-345678", "1712-34567")), "phone"), "wrongLength");
  });
});

describe("email addresses", () => {
  const withEmail = (address: string) => checkCv(GOOD_EN.replace("Email: rahim.uddin@gmail.com", `Email: ${address}`));

  test("typing mistakes that would lose the reply", () => {
    assert.equal(outcome(withEmail("rahim.uddin@gmail.con"), "email"), "typo");
    assert.equal(outcome(withEmail("rahim.uddin@gamil.com"), "email"), "typo");
    assert.equal(outcome(withEmail("rahim.uddin @gmail.com"), "email"), "broken");
    assert.equal(outcome(withEmail("rahim.uddin@gmail,com"), "email"), "broken");
    assert.equal(outcome(withEmail("rahim.uddin@gmail"), "email"), "broken");
  });

  test("nicknames and long numbers", () => {
    assert.equal(outcome(withEmail("lonely_rahim@gmail.com"), "email"), "casual");
    assert.equal(outcome(withEmail("handsomeboy99@yahoo.com"), "email"), "casual");
    assert.equal(outcome(withEmail("rahim19951231@gmail.com"), "email"), "digits");
  });

  test("real names that look like nicknames are fine", () => {
    for (const address of ["prince.mahmud@gmail.com", "lovely.akter@gmail.com", "angel.gomes@yahoo.com", "hero.alam12@gmail.com", "info@executive-example.com", "md.king1990@gmail.com"]) {
      assert.equal(outcome(withEmail(address), "email"), "found", address);
    }
  });
});

describe("placeholders", () => {
  const withLine = (line: string) => checkCv(`${GOOD_EN}\n${line}`);

  test("found", () => {
    for (const line of ["[Company Name]", "<Job Title>", "NID: XXXXXXXXXX", "Date of birth: DD/MM/YYYY", "Mobile: 01700000000", "Type here", "আপনার নাম", "ঠিকানা: এখানে লিখুন"]) {
      assert.equal(outcome(withLine(line), "placeholders"), "found", line);
    }
  });

  test("brackets that hold only the name of a detail", () => {
    for (const line of ["[Your Address]", "[Passing year]", "[Month / Year]", "[University name]", "[Institute, City]", "[Date of Birth]", "[Month Year – Present]", "[Start Date] – [End Date]", "[সাল]", "[আপনার পদবি]", "[প্রতিষ্ঠানের নাম]", "[জন্ম তারিখ]"]) {
      assert.equal(outcome(withLine(line), "placeholders"), "found", line);
    }
  });

  test("real details in brackets are not placeholders", () => {
    for (const line of [
      "HSC, Science [Dhaka City College]",
      "BBA [University of Dhaka]",
      "BBA [City University]",
      "Sales Officer [1 year 6 months]",
      "Debate competition [1st position]",
      "Trainee [Square Food Company]",
      "Agent [Mobile Banking]",
      "Accounts Officer, 2021 [to date]",
      "এইচএসসি [সুনামগঞ্জ সরকারি কলেজ]",
      "এজেন্ট [মোবাইল ব্যাংকিং]",
      "এইচএসসি [২০১৯ সাল]",
    ]) {
      assert.equal(outcome(withLine(line), "placeholders"), "none", line);
    }
  });

  test("your university and your city: a blank only where a detail stands", () => {
    for (const line of ["BBA, Your University, 2019", "Your University | 2019", "Address: Your City"]) assert.equal(outcome(withLine(line), "placeholders"), "found", line);
    // The second is the first broken over two lines by a PDF
    for (const line of ["I want to work as a lecturer at your university and help students do well.", "I want to work as a lecturer at\nyour university and help students do well.", "I would be glad to move to your city"]) {
      assert.equal(outcome(withLine(line), "placeholders"), "none", line);
    }
  });

  test("the example shows the place, also in a long line", () => {
    const line = `Father's name Md. Abdul Karim, mother's name Mst. Rokeya Begum, date of birth 12 March 2000, NID XXXXXXXXXX, nationality Bangladeshi`;
    const [example] = examples(withLine(line), "placeholders");
    assert.ok(example.includes("XXXX") && example.length < 80, example);
  });

  test("signature lines, labels and ordinary sentences are not placeholders", () => {
    for (const line of ["Signature: ____________  Date: ________", "Signature .................", "I would like to work in your company", "Expected salary: negotiable", "[Phone] 01712345678", "Size XXL garments", "<rahim@gmail.com>"]) {
      assert.equal(outcome(withLine(line), "placeholders"), "none", line);
    }
  });
});

describe("headings and sections", () => {
  test("headings are found in the ways people write them", () => {
    for (const heading of ["Education", "EDUCATION:", "1. Educational Qualification:", "❖ Academic Background", "Academic Qualifications", "E D U C A T I O N", "E D U C AT I O N", "Education & Training", "শিক্ষাগত যোগ্যতার বিবরণ", "শিক্ষাগত যোগ্যতাঃ", "Education Qualification :-"]) {
      assert.equal(outcome(checkCv(GOOD_EN.replace("EDUCATIONAL QUALIFICATION", heading)), "education"), "found", heading);
    }
    for (const heading of ["Employment History", "Work History", "Job Experience:", "Professional Experience", "কাজের অভিজ্ঞতা", "W O R K  E X P E R I E N C E"]) {
      const report = checkCv(GOOD_EN.replace("WORK EXPERIENCE", heading));
      assert.equal(outcome(report, "experience"), "found", heading);
      assert.equal(outcome(report, "numbers"), "found", heading);
    }
  });

  test("a section whose heading has a word we don't know is not called missing", () => {
    for (const heading of ["Banking Experience", "Experience in Banking", "Work Experiance", "Professional Career", "ব্যাংকিং অভিজ্ঞতা"]) {
      const cv = GOOD_EN.replace("WORK EXPERIENCE", heading);
      assert.ok(["found", undefined].includes(outcome(checkCv(cv), "experience")), heading);
      assert.ok(["found", undefined].includes(outcome(checkCv(`${cv}\n\nTRAINING\nTally and VAT, Example Institute, 2019`), "experience")), heading);
    }
    for (const heading of ["Skill Set", "Skills in Software", "Tools and Skills"]) {
      assert.ok(["found", undefined].includes(outcome(checkCv(GOOD_EN.replace("COMPUTER SKILLS", heading)), "skills")), heading);
    }
    assert.ok(["found", undefined].includes(outcome(checkCv(GOOD_EN.replace("EDUCATIONAL QUALIFICATION", "Education Timeline")), "education")));
    assert.equal(outcome(checkCv(GOOD_EN.replace("WORK EXPERIENCE", "চাকুরীর অভিজ্ঞতা")), "experience"), "found");
  });

  test("the end of a sentence on a new line is not a heading", () => {
    const start = GOOD_EN.indexOf("COMPUTER SKILLS");
    const noSkills = GOOD_EN.slice(0, start) + GOOD_EN.slice(GOOD_EN.indexOf("LANGUAGES"));
    const objective = noSkills.replace("looking for a senior role in a manufacturing company.", "looking for a role where I can use my knowledge\nand skills.");
    assert.notEqual(outcome(checkCv(objective), "skills"), "found");
    const report = checkCv(GOOD_EN.replace("• Trained new staff on Tally and voucher filing", "• Trained new staff on office work, Tally, letter writing\nand computer skills\n• Trained 120 students a year in 6 batches"));
    assert.equal(outcome(report, "numbers"), "found");
  });

  test("lettered headings, and headings in small letters", () => {
    const body = (mark: (n: number) => string, small = false) => {
      const cv = GOOD_EN.replace("WORK EXPERIENCE\n", `${mark(0)}Experience:\n`)
        .replace("EDUCATIONAL QUALIFICATION\n", `${mark(1)}Education: Details below.\n`)
        .replace("COMPUTER SKILLS\nMS Excel (pivot tables, VLOOKUP), Tally ERP, MS Word, email", `${mark(2)}Skills: MS Excel, Tally ERP, MS Word.`);
      return checkCv(small ? cv.toLowerCase() : cv);
    };
    for (const [name, report] of [
      ["a)", body((n) => `${"abc"[n]}) `)],
      ["i)", body((n) => `${["i", "ii", "iii"][n]}) `)],
      ["iv.", body((n) => `${["iv", "v", "vi"][n]}. `)],
      ["small letters", body(() => "", true)],
    ] as const) {
      for (const id of ["experience", "education", "skills"] as const) assert.equal(outcome(report, id), "found", `${name} ${id}`);
    }
    const referee = checkCv(`${GOOD_EN.slice(0, GOOD_EN.indexOf("REFERENCES")).replace("Mobile: +880 1712-345678 | Email: rahim.uddin@gmail.com", "")}d) References: Example Ali, teacher, 01712-111222, ali@example-school.edu.`);
    assert.equal(outcome(referee, "phone"), "onlyReference");
    assert.equal(outcome(referee, "email"), "onlyReference");
  });

  test("a sentence that ends on a new line without a full stop makes no section", () => {
    const noSkills = GOOD_EN.slice(0, GOOD_EN.indexOf("COMPUTER SKILLS")) + GOOD_EN.slice(GOOD_EN.indexOf("LANGUAGES"));
    const objective = noSkills.replace("looking for a senior role in a manufacturing company.", "looking for a company that values people, learning and\nskills");
    assert.notEqual(outcome(checkCv(objective), "skills"), "found");
  });

  test("an ordinary line with the section's word doesn't hide that the section is missing", () => {
    const noEducation = GOOD_EN.slice(0, GOOD_EN.indexOf("EDUCATIONAL")) + GOOD_EN.slice(GOOD_EN.indexOf("COMPUTER SKILLS"));
    const job = noEducation.replace("Accounts Assistant\nSample Traders, Dhaka\nMarch 2018 – December 2020", "Academic Coordinator, Example School, 2019 - Present").replace(/Dr\. Karim.*\n/, "Available on request\n");
    assert.equal(outcome(checkCv(job), "education"), "missing");
  });

  test("Specialization and Computer Application as the skills heading", () => {
    for (const heading of ["Specialization", "Fields of Specialization:"]) {
      for (const list of ["MS Office, Tally, Accounting, VAT", "Dyeing, Finishing, Washing, Lab dip"]) {
        const cv = GOOD_EN.replace("COMPUTER SKILLS\nMS Excel (pivot tables, VLOOKUP), Tally ERP, MS Word, email", `${heading}\n${list}`);
        assert.ok(["found", undefined].includes(outcome(checkCv(cv), "skills")), `${heading} ${list}`);
      }
    }
    for (const heading of ["Computer Applications", "Computer Operation:"]) assert.equal(outcome(checkCv(GOOD_EN.replace("COMPUTER SKILLS", heading)), "skills"), "found", heading);
  });

  test("a heading on the same line as its text", () => {
    assert.equal(outcome(checkCv(GOOD_EN.replace("COMPUTER SKILLS\n", "Skills: ")), "skills"), "found");
    assert.equal(outcome(checkCv(GOOD_EN.replace("EDUCATIONAL QUALIFICATION\n", "EDUCATION ")), "education"), "found");
  });

  test("language skills alone are not a skills section", () => {
    const report = checkCv(GOOD_EN.replace("COMPUTER SKILLS\nMS Excel (pivot tables, VLOOKUP), Tally ERP, MS Word, email\n", "").replace("LANGUAGES", "LANGUAGE SKILLS"));
    assert.notEqual(outcome(report, "skills"), "found");
  });

  test("a section without its heading is not called missing", () => {
    assert.equal(outcome(checkCv(GOOD_EN.replace("EDUCATIONAL QUALIFICATION\n", "")), "education"), "noHeading");
    assert.equal(outcome(checkCv(GOOD_EN.replace("COMPUTER SKILLS\n", "")), "skills"), "noHeading");
  });

  test("a fresher with training or projects is not told off for having no job", () => {
    const start = GOOD_EN.indexOf("WORK EXPERIENCE");
    const end = GOOD_EN.indexOf("EDUCATIONAL QUALIFICATION");
    const report = checkCv(`${GOOD_EN.slice(0, start)}PROJECTS\nLibrary app in Laravel for a university course\n\n${GOOD_EN.slice(end)}`);
    assert.equal(outcome(report, "experience"), "fresher");
    assert.equal(outcome(report, "numbers"), undefined);
    // A course has dates too, but is not a job
    const course = checkCv(`${GOOD_EN.slice(0, start)}TRAINING\nTally and VAT, Example Institute, Jan 2022 - Mar 2022\n\n${GOOD_EN.slice(end)}`);
    assert.equal(outcome(course, "experience"), "fresher");
  });

  test("results without a grade", () => {
    const report = checkCv(GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, ""));
    assert.equal(outcome(report, "grades"), "missing");
    // "First class" and an unclear word: the first passes, the second is left out
    assert.equal(outcome(checkCv(GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, ", First Class")), "grades"), "found");
    assert.equal(outcome(checkCv(GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, ", Grade A")), "grades"), undefined);
  });

  test("short ways of writing a result", () => {
    const withResult = (text: string) => checkCv(GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, text));
    for (const text of [", GPA5.00", ", GPA5", ", G.P.A 5.00", ", 1st Div."]) assert.equal(outcome(withResult(text), "grades"), "found", text);
    // Possibly a result: nothing is said
    for (const text of [", Golden A+", ", A+", ", A Plus", ", A-", ", 3rd Div.", ", এ প্লাস", ", এ+", ", গোল্ডেন এ প্লাস"]) assert.equal(outcome(withResult(text), "grades"), undefined, text);
  });

  test("a result without the word GPA, or with the scale in brackets", () => {
    const withResult = (text: string) => checkCv(GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, text));
    for (const text of [", 3.38 (out of 4.00)", ", 3.38", " (5.00)", ", 3.38 of 4.00", ", Point: 4.5", ", ৪.৫০"]) assert.notEqual(outcome(withResult(text), "grades"), "missing", text);
    for (const text of [", 12.3.2016", ", 01.05.2011", ", 3.6.13"]) assert.equal(outcome(withResult(text), "grades"), "missing", text);
  });

  test("a blood group is not a result", () => {
    const noResults = GOOD_EN.replace(/, C?GPA [\d.]+ out of [\d.]+/g, "");
    for (const line of ["PERSONAL INFORMATION\nBlood Group: A+", "ব্যক্তিগত তথ্য\nরক্তের গ্রুপ: এ+"]) assert.equal(outcome(checkCv(`${noResults}\n\n${line}`), "grades"), "missing", line);
    // Also when it stands under the education, without a heading of its own
    for (const line of ["Blood Group: A+", "Blood group (B+)", "Blood Group: A-", "রক্তের গ্রুপ: এ+"]) assert.equal(outcome(checkCv(noResults.replace("COMPUTER SKILLS", `${line}\n\nCOMPUTER SKILLS`)), "grades"), "missing", line);
    // ...and it doesn't hide a real one
    assert.equal(outcome(checkCv(noResults.replace("2011", "2011, Golden A+").replace("COMPUTER SKILLS", "Blood Group: B+\n\nCOMPUTER SKILLS")), "grades"), undefined);
  });
});

describe("numbers in the experience", () => {
  const withPoints = (points: string[]) =>
    checkCv(`${GOOD_EN.slice(0, GOOD_EN.indexOf("• Close"))}${points.map((point) => `• ${point}`).join("\n")}\n\n${GOOD_EN.slice(GOOD_EN.indexOf("EDUCATIONAL"))}`);

  test("dates, years and versions are not results", () => {
    const report = withPoints(["Worked on office accounts since March 2021", "Used Windows 10 and MS Office 2016 for daily letters", "Helped the audit team for 2 years", "Followed ISO 9001 rules in the store"]);
    assert.equal(outcome(report, "numbers"), "none");
    assert.equal(report.checks.find((check) => check.id === "numbers")?.total, 4);
  });

  test("counts, money, percentages and number words are", () => {
    for (const point of ["Served 60+ customers a day at the counter", "Raised monthly sales by 20% in one year", "Handled Tk 5,00,000 of cash every day", "Looked after two branches in Cumilla district", "Trained 2000 garment workers on fire safety", "প্রতিদিন ৬০ জন গ্রাহককে সেবা দিয়েছি", "তিনটি শাখার হিসাব দেখাশোনা করেছি"]) {
      assert.equal(outcome(withPoints([point, "Kept the daily files in good order"]), "numbers"), "found", point);
    }
  });

  test("a line about skills inside a job does not hide its duties", () => {
    const from = GOOD_EN.indexOf("• Close");
    const to = GOOD_EN.indexOf("EDUCATIONAL");
    const area = checkCv(`${GOOD_EN.slice(0, from)}Area of Expertise: Accounts, VAT\nDuties/Responsibilities:\n${GOOD_EN.slice(from, GOOD_EN.indexOf("Accounts Assistant"))}\n${GOOD_EN.slice(to)}`);
    assert.equal(outcome(area, "numbers"), undefined);
    // ...also with its list on the next line
    const below = checkCv(`${GOOD_EN.slice(0, from)}Area of Expertise\nAccounts, VAT\nDuties/Responsibilities:\n${GOOD_EN.slice(from, GOOD_EN.indexOf("Accounts Assistant"))}\n${GOOD_EN.slice(to)}`);
    assert.equal(outcome(below, "numbers"), undefined);
    // The CV's own skills section, on one line after the jobs, changes nothing
    const own = checkCv(`${GOOD_EN.slice(0, from)}• Prepared vouchers and kept the daily files in order\n• Helped the senior officers with bank letters\n\nSkills: MS Excel, Tally\n\n${GOOD_EN.slice(to).replace(/COMPUTER SKILLS\n.*\n/, "")}`);
    assert.equal(outcome(own, "numbers"), "none");
  });

  test("numbered employers are not points", () => {
    const from = GOOD_EN.indexOf("Senior Accounts Officer\nMeghna");
    const to = GOOD_EN.indexOf("EDUCATIONAL");
    const report = checkCv(`${GOOD_EN.slice(0, from)}1. Example Foods Limited, Dhaka\nVisited 40 shops a day and took their orders\n2. Sample Traders Limited, Bogura\nTrained 12 new sales officers in two districts\n\n${GOOD_EN.slice(to)}`);
    assert.equal(outcome(report, "numbers"), "found");
    assert.equal(report.checks.find((check) => check.id === "numbers")?.total, 2);
  });

  test("only a job title and nothing about the work", () => {
    const report = checkCv(`${GOOD_EN.slice(0, GOOD_EN.indexOf("• Close"))}\n${GOOD_EN.slice(GOOD_EN.indexOf("EDUCATIONAL"))}`);
    assert.equal(outcome(report, "numbers"), "noDetails");
  });
});

describe("phrases, paragraphs and length", () => {
  test("one overused phrase is mentioned but passes", () => {
    const report = checkCv(GOOD_EN.replace("Trained new staff on", "Responsible for training on"));
    assert.equal(outcome(report, "phrases"), "one");
    assert.equal(report.checks.find((check) => check.id === "phrases")?.level, "good");
  });

  test("phrases that run over a line break, and Bangla ones with endings", () => {
    assert.deepEqual(examples(checkCv(`${GOOD_EN}\nI am hard\nworking and a quick learner`), "phrases").sort(), ["hard working", "quick learner"]);
    const bangla = checkCv(`${GOOD_BN}\nআমি কঠোর পরিশ্রমী। স্বনামধন্য প্রতিষ্ঠানে কাজ করতে চাই।`);
    assert.deepEqual(examples(bangla, "phrases").sort(), ["কঠোর পরিশ্রমী", "স্বনামধন্য প্রতিষ্ঠানে"].map((text) => text.normalize("NFC")).sort());
  });

  const sentence = "I joined the company as a trainee and learned how the store room and the office work together on busy days";
  test("a very long paragraph, on one line or wrapped by a PDF", () => {
    const long = `${sentence}, then ${sentence.toLowerCase()}. After that ${sentence.toLowerCase()} and ${sentence.toLowerCase()}.`;
    assert.equal(outcome(checkCv(`${GOOD_EN}\n\n${long}`), "paragraphs"), "long");
    const wrapped = (long.match(/.{1,85}(?: |$)/g) ?? []).map((line) => line.trim()).join("\n");
    assert.ok(wrapped.split("\n").length >= 4);
    const report = checkCv(`${GOOD_EN}\n\n${wrapped}`);
    assert.equal(outcome(report, "paragraphs"), "long");
    assert.ok(examples(report, "paragraphs")[0].startsWith("I joined the company"));
  });

  test("a long list of skills is not a paragraph", () => {
    const skills = Array.from({ length: 50 }, (_, index) => `office skill${"abcdefghij"[index % 10]}`).join(", ");
    assert.equal(outcome(checkCv(`${GOOD_EN}\n\n${skills}`), "paragraphs"), "none");
  });

  test("a CV of many pages", () => {
    const report = checkCv(`${GOOD_EN}\n${`• ${sentence}\n`.repeat(50)}`);
    assert.equal(outcome(report, "length"), "long");
  });
});

describe("text pasted from PDFs", () => {
  test("bullets that Word turned into letters or signs", () => {
    for (const bullet of ["o ", "v ", "Ø ", "> ", "➢", "- ", "1. "]) {
      const report = checkCv(GOOD_EN.replace(/• /g, bullet));
      assert.deepEqual(problems(report), [], bullet);
      assert.equal(report.checks.find((check) => check.id === "numbers")?.total, 6, bullet);
    }
  });

  test("bullets on lines of their own, broken lines and Windows line endings", () => {
    const pasted = GOOD_EN.replace(/• /g, "\uF0B7\n")
      .replace("Cut late supplier payments from 18 to 3 a month by moving to a weekly schedule", "Cut late supplier payments from 18 to 3 a month by\nmoving to a weekly schedule")
      .replace(/\n/g, "\r\n");
    const report = checkCv(pasted);
    assert.deepEqual(problems(report), []);
    assert.equal(report.checks.find((check) => check.id === "numbers")?.total, 6);
  });

  test("no line breaks at all: only what can be known is checked", () => {
    for (const text of [GOOD_EN, GOOD_BN]) {
      const report = checkCv(text.replace(/\s+/g, " "));
      assert.equal(report.flat, true);
      assert.deepEqual(problems(report), []);
      assert.equal(outcome(report, "paragraphs"), undefined);
      assert.equal(outcome(report, "numbers"), undefined);
    }
  });

  test("a two-column CV whose headings come out together", () => {
    const report = checkCv(GOOD_EN.replace("WORK EXPERIENCE\n", "").replace("CAREER OBJECTIVE", "WORK EXPERIENCE\nCAREER OBJECTIVE"));
    assert.equal(outcome(report, "experience"), "found");
    assert.equal(outcome(report, "numbers"), undefined);
  });
});

describe("a huge paste stays fast", () => {
  const cases: Record<string, string> = {
    "a CV repeated 400 times": `${GOOD_EN}\n`.repeat(400),
    "a Bangla CV repeated 400 times": `${GOOD_BN}\n`.repeat(400),
    "one endless word": "a".repeat(500_000),
    "one endless Bangla word": "কা".repeat(250_000),
    "spaces and digits": "0 1 ".repeat(120_000),
    "phone-like digits": "0171-".repeat(100_000),
    "at signs": "a@".repeat(200_000),
    "dots and at signs": "a.a@a.".repeat(80_000),
    "open brackets": "[<{".repeat(150_000),
    "short lines": "a\n".repeat(200_000),
    "spaced letters": "E D U C A T I O N ".repeat(30_000),
    "capitals": "EDUCATION AND ".repeat(40_000),
    "dashes": "- ".repeat(200_000),
    "empty lines": "\n".repeat(400_000),
    "x marks": "x".repeat(500_000),
    "digits and spaced hyphens": "123 - ".repeat(80_000),
    "digits and long dashes": "1712–".repeat(100_000),
    "dates": "01.3.2019-".repeat(50_000),
    "blood groups": "blood group a ".repeat(35_000),
    "words of a template": "[date/your university, ".repeat(20_000),
  };
  for (const [name, text] of Object.entries(cases)) {
    test(name, () => {
      // CPU time, not the clock: the computer may be busy with something else
      const start = process.cpuUsage();
      const report = checkCv(text);
      matchJob(text, text);
      const ms = process.cpuUsage(start).user / 1000;
      assert.ok(ms < 1500, `took ${Math.round(ms)} ms`);
      assert.equal(report.truncated, text.length > MAX_CHARS);
    });
  }
});

describe("comparing with a job post", () => {
  const JOB_EN = `Example Foods Limited is looking for an Accounts Executive for our Dhaka office.
Requirements: Candidates must have a BBA degree and at least 2 years of experience. You should have good knowledge of VAT, bank reconciliation and MS Excel. Experience with SAP is required. Must be hard working.
Responsibilities: Prepare the ledger every month. Keep the ledger and the vouchers for the auditors. Send the vouchers to the head office. We are looking for candidates who can join immediately.
Salary: negotiable. Interested candidates should apply before the deadline. An opportunity to excel in your career.`;

  test("skills named in the post", () => {
    const match = matchJob(GOOD_EN, JOB_EN);
    assert.equal(match.status, "ok");
    assert.equal(match.mixed, false);
    for (const label of ["VAT", "Bank reconciliation", "MS Excel"]) assert.ok(match.found.includes(label), label);
    assert.ok(match.missing.includes("SAP"));
    assert.ok(match.missing.includes("ledger"));
    // "voucher filing" in the CV answers "vouchers" in the post
    assert.ok(match.found.includes("vouchers"));
  });

  test("stop words, places and the employer's name never show up", () => {
    const match = matchJob("Rahim Uddin", JOB_EN);
    const all = [...match.found, ...match.missing].map((word) => word.toLowerCase());
    for (const word of ["candidates", "should", "looking", "experience", "example", "foods", "dhaka", "office", "salary", "with", "must", "have", "month"]) assert.ok(!all.includes(word), word);
  });

  test("Bangla post and Bangla CV", () => {
    const job = `নমুনা ফুডস লিমিটেড হিসাবরক্ষণ কর্মকর্তা নিয়োগ দেবে। প্রার্থীকে অবশ্যই বিবিএ পাস হতে হবে এবং কমপক্ষে ২ বছরের অভিজ্ঞতা থাকতে হবে।
ভ্যাট ও আয়কর বিষয়ে ধারণা থাকতে হবে। এমএস এক্সেলে দক্ষ হতে হবে। ইংরেজিতে যোগাযোগের দক্ষতা থাকতে হবে।
প্রতি মাসে লেজার তৈরি করতে হবে এবং লেজারের কপি প্রধান অফিসে পাঠাতে হবে। আগ্রহী প্রার্থীদের আবেদন করতে হবে।`;
    const match = matchJob(GOOD_BN, job);
    const nfc = (words: string[]) => words.map((word) => word.normalize("NFC"));
    assert.equal(match.mixed, false);
    for (const word of nfc(["ভ্যাট", "এমএস এক্সেল", "ইংরেজি"])) assert.ok(match.found.includes(word), word);
    for (const word of nfc(["আয়কর", "লেজার", "যোগাযোগের দক্ষতা"])) assert.ok(match.missing.includes(word), word);
    const all = [...match.found, ...match.missing];
    for (const word of nfc(["হবে", "হতে", "থাকতে", "প্রার্থী", "প্রার্থীকে", "নমুনা", "ফুডস", "করতে", "অভিজ্ঞতা", "দক্ষতা", "পাঠাতে"])) assert.ok(!all.includes(word), word);
  });

  test("Bangla CV, English post: skills are matched across languages, other words are left out", () => {
    const match = matchJob(GOOD_BN, JOB_EN);
    assert.equal(match.mixed, true);
    for (const label of ["VAT", "MS Excel"]) assert.ok(match.found.includes(label), label);
    assert.ok(match.missing.includes("SAP"));
    assert.ok(!match.missing.includes("ledger"));
  });

  test("Excel is a skill, to excel is not", () => {
    const post = (text: string) => `We need a sales person for our shop who can talk to customers. ${text}`;
    assert.ok(matchJob("", post("Must know Excel well.")).missing.includes("MS Excel"));
    assert.ok(!matchJob("", post("A place to excel and grow.")).missing.includes("MS Excel"));
  });

  test("longer names win, and MS Office is covered by its programs", () => {
    const match = matchJob("MS Word, MS Excel and marketing", "Wanted: a digital marketing person who knows MS Office and can start work in our shop soon.");
    assert.deepEqual(match.missing, ["Digital marketing"]);
    assert.deepEqual(match.found, ["MS Office"]);
  });

  test("too short, or nothing to compare", () => {
    assert.equal(matchJob(GOOD_EN, "Accountant wanted").status, "short");
    assert.equal(matchJob(GOOD_EN, "").status, "short");
    assert.equal(matchJob(GOOD_EN, "We are looking for a good person to join our office in Dhaka. Please send your CV soon.").status, "few");
  });
});

describe("the samples on the page", () => {
  for (const lang of ["en", "bn"] as const) {
    test(lang, () => {
      const report = checkCv(SAMPLES[lang].cv);
      assert.equal(report.status, "ok");
      // Shows all three groups: two things to fix, some to improve, and what is already good
      assert.deepEqual(problems(report), ["placeholders.found", "phone.missing", "numbers.none", "phrases.many", "references.missing"]);
      assert.equal(report.passed, 7);
      const match = matchJob(SAMPLES[lang].cv, SAMPLES[lang].job);
      assert.equal(match.mixed, false);
      assert.ok(match.found.length >= 3, match.found.join());
      assert.ok(match.missing.length >= 4, match.missing.join());
    });
  }
});

describe("texts", () => {
  const locale = (lang: string) => JSON.parse(fs.readFileSync(new URL(`../i18n/locales/${lang}.json`, import.meta.url), "utf8")).cvCheck?.checks as Record<string, Record<string, { found?: string; fix?: string }>> | undefined;
  for (const lang of ["en", "bn"]) {
    test(`${lang}: every outcome has its text`, { skip: locale(lang) ? false : "cvCheck is not in the locale files yet" }, () => {
      for (const [id, outcomes] of Object.entries(OUTCOMES)) {
        for (const [name, level] of Object.entries(outcomes)) {
          assert.ok(locale(lang)?.[id]?.[name]?.found, `${id}.${name}.found`);
          if (level !== "good") assert.ok(locale(lang)?.[id]?.[name]?.fix, `${id}.${name}.fix`);
        }
      }
    });
  }
});
