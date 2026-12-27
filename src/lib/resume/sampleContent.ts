import type { ResumeContent } from "@/types";
import { normalizeContent, type CvLang } from "./model";

/**
 * One made-up person, used wherever a template needs to be shown filled in: template cards, the
 * Free/Premium PDF comparison and "show me an example" on the try-it page. Label it as an example
 * wherever it appears. Names, companies and numbers are invented; the phone number can't be a real one.
 */
const EN: Partial<ResumeContent> = {
  personalInfo: {
    fullName: "Nusrat Jahan",
    jobTitle: "Accounts Officer",
    email: "nusrat@example.com",
    phone: "01XXX-XXXXXX",
    location: "Mirpur, Dhaka",
    summary: "",
  },
  careerObjective:
    "Accounts officer with 3 years of experience in monthly closing, VAT returns and supplier payments, looking for a role in a growing company where careful work matters.",
  experience: [
    {
      id: "sample-exp-1",
      company: "Example Textiles Ltd.",
      position: "Accounts Officer",
      location: "Dhaka",
      startDate: "2024-02",
      endDate: "",
      current: true,
      bullets: [
        "Close monthly accounts for 2 factories within 5 working days",
        "Prepare VAT returns and reconcile 4 bank accounts",
        "Moved supplier payments to a weekly schedule, ending late fees",
      ],
    },
    {
      id: "sample-exp-2",
      company: "Sample Traders",
      position: "Junior Accountant",
      location: "Gazipur",
      startDate: "2023-01",
      endDate: "2024-01",
      current: false,
      bullets: ["Recorded about 40 daily sales entries in Tally", "Checked stock against invoices every week"],
    },
  ],
  education: [
    { id: "sample-edu-1", level: "honours", degree: "BBA", field: "Accounting", institution: "Example University", startDate: "", endDate: "", passingYear: "2022", gpa: "3.52", gpaScale: "4.00" },
    { id: "sample-edu-2", level: "hsc", degree: "HSC", field: "Business Studies", institution: "Example College", board: "Dhaka", startDate: "", endDate: "", passingYear: "2018", gpa: "4.83", gpaScale: "5.00" },
    { id: "sample-edu-3", level: "ssc", degree: "SSC", field: "Business Studies", institution: "Example High School", board: "Dhaka", startDate: "", endDate: "", passingYear: "2016", gpa: "4.94", gpaScale: "5.00" },
  ],
  trainings: [{ id: "sample-tr-1", title: "Computerised Accounting", institute: "Example Training Centre", duration: "3 months", year: "2023", description: "" }],
  skills: ["Tally", "MS Excel", "VAT & Tax", "Bank reconciliation", "Payroll"],
  languages: [
    { id: "sample-l-1", name: "Bangla", proficiency: "native" },
    { id: "sample-l-2", name: "English", proficiency: "fluent" },
  ],
  personalDetails: { nationality: "Bangladeshi" },
};

const BN: Partial<ResumeContent> = {
  personalInfo: {
    fullName: "নুসরাত জাহান",
    jobTitle: "হিসাবরক্ষণ কর্মকর্তা",
    email: "nusrat@example.com",
    phone: "০১XXX-XXXXXX",
    location: "মিরপুর, ঢাকা",
    summary: "",
  },
  careerObjective:
    "মাসিক হিসাব সমাপনী, ভ্যাট রিটার্ন ও সরবরাহকারীর বিল পরিশোধে ৩ বছরের অভিজ্ঞতা আছে। এমন একটি প্রতিষ্ঠানে কাজ করতে চাই, যেখানে যত্ন নিয়ে করা কাজের মূল্য আছে।",
  experience: [
    {
      id: "sample-exp-1",
      company: "উদাহরণ টেক্সটাইলস লি.",
      position: "হিসাবরক্ষণ কর্মকর্তা",
      location: "ঢাকা",
      startDate: "2024-02",
      endDate: "",
      current: true,
      bullets: [
        "২টি কারখানার মাসিক হিসাব ৫ কর্মদিবসের মধ্যে সম্পন্ন করি",
        "ভ্যাট রিটার্ন তৈরি ও ৪টি ব্যাংক হিসাব মিলিয়ে দেখি",
        "সরবরাহকারীর বিল সাপ্তাহিক সূচিতে এনে বিলম্ব ফি বন্ধ করেছি",
      ],
    },
    {
      id: "sample-exp-2",
      company: "নমুনা ট্রেডার্স",
      position: "জুনিয়র হিসাবরক্ষক",
      location: "গাজীপুর",
      startDate: "2023-01",
      endDate: "2024-01",
      current: false,
      bullets: ["প্রতিদিন প্রায় ৪০টি বিক্রির হিসাব ট্যালিতে তুলেছি", "প্রতি সপ্তাহে চালানের সঙ্গে মজুত মিলিয়েছি"],
    },
  ],
  education: [
    { id: "sample-edu-1", level: "honours", degree: "বিবিএ", field: "হিসাববিজ্ঞান", institution: "উদাহরণ বিশ্ববিদ্যালয়", startDate: "", endDate: "", passingYear: "২০২২", gpa: "৩.৫২", gpaScale: "৪.০০" },
    { id: "sample-edu-2", level: "hsc", degree: "এইচএসসি", field: "ব্যবসায় শিক্ষা", institution: "উদাহরণ কলেজ", board: "ঢাকা", startDate: "", endDate: "", passingYear: "২০১৮", gpa: "৪.৮৩", gpaScale: "৫.০০" },
    { id: "sample-edu-3", level: "ssc", degree: "এসএসসি", field: "ব্যবসায় শিক্ষা", institution: "উদাহরণ উচ্চ বিদ্যালয়", board: "ঢাকা", startDate: "", endDate: "", passingYear: "২০১৬", gpa: "৪.৯৪", gpaScale: "৫.০০" },
  ],
  trainings: [{ id: "sample-tr-1", title: "কম্পিউটারাইজড অ্যাকাউন্টিং", institute: "উদাহরণ ট্রেনিং সেন্টার", duration: "৩ মাস", year: "২০২৩", description: "" }],
  skills: ["ট্যালি", "এমএস এক্সেল", "ভ্যাট ও কর", "ব্যাংক হিসাব মেলানো", "বেতন হিসাব"],
  languages: [
    { id: "sample-l-1", name: "বাংলা", proficiency: "native" },
    { id: "sample-l-2", name: "ইংরেজি", proficiency: "fluent" },
  ],
  personalDetails: { nationality: "বাংলাদেশী" },
};

const samples: Partial<Record<CvLang, ResumeContent>> = {};

/** The same object every time, so memoised previews don't redraw. */
export const sampleContent = (lang: CvLang): ResumeContent => (samples[lang] ??= normalizeContent(lang === "bn" ? BN : EN));
