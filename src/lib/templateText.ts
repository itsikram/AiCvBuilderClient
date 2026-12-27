import type { Lang } from "@/lib/i18nRouting";
import type { Template } from "@/types";

/**
 * Template names, descriptions and categories in the page's language. The API stores English only,
 * so the Bangla text for the templates it seeds lives here, by slug. A template added later in
 * Admin shows its English text until it gets a line here.
 */
const BN: Record<string, [name: string, description: string]> = {
  "modern-ats": ["মডার্ন ATS", "এক কলামের পরিষ্কার লেআউট, ATS-বান্ধব"],
  "professional-bd": ["প্রফেশনাল বিডি", "দেশি প্রতিষ্ঠানে আবেদনের প্রচলিত সিভি ফরমেট"],
  "executive-pro": ["এক্সিকিউটিভ প্রো", "সিনিয়র পদের জন্য গোছানো, পরিমিত ডিজাইন"],
  "creative-portfolio": ["ক্রিয়েটিভ পোর্টফোলিও", "ডিজাইনার ও সৃজনশীল পেশার জন্য"],
  international: ["ইন্টারন্যাশনাল স্ট্যান্ডার্ড", "বিদেশি প্রতিষ্ঠান ও রিমোট চাকরির আবেদনের জন্য"],
  "minimalist-clean": ["মিনিমালিস্ট ক্লিন", "সাদামাটা, ছিমছাম ডিজাইন; টেক পেশায় ভালো মানায়"],
  "tech-professional": ["টেক প্রফেশনাল", "সফটওয়্যার ইঞ্জিনিয়ার ও আইটি পেশার জন্য"],
  "bd-government": ["সরকারি চাকরি", "সরকারি চাকরির আবেদনের প্রচলিত ফরমেট"],
  "bold-modern": ["বোল্ড মডার্ন", "নজরকাড়া ডিজাইন; মার্কেটিং ও সেলসের কাজের জন্য"],
  "academic-cv": ["একাডেমিক সিভি", "গবেষক, শিক্ষক ও একাডেমিক পদের জন্য"],
  "startup-ready": ["স্টার্টআপ রেডি", "স্টার্টআপে আবেদনের জন্য আধুনিক ডিজাইন"],
  "classic-professional": ["ক্লাসিক প্রফেশনাল", "চিরচেনা ডিজাইন, যেকোনো পেশায় মানায়"],
  "global-corporate": ["গ্লোবাল কর্পোরেট", "বহুজাতিক প্রতিষ্ঠানের জন্য গোছানো, সহজে পড়ার মতো লেআউট"],
  "finance-forward": ["ফাইন্যান্স ফরওয়ার্ড", "ফাইন্যান্স ও অ্যানালিস্ট পদের জন্য"],
  "consulting-elite": ["কনসালটিং এলিট", "কনসালটিং, স্ট্র্যাটেজি ও পরামর্শকের পদের জন্য"],
  "product-strategy": ["প্রোডাক্ট স্ট্র্যাটেজি", "প্রোডাক্ট ও স্ট্র্যাটেজির কাজের জন্য দুই কলামের লেআউট"],
  "data-analytics": ["ডেটা অ্যানালিটিক্স", "ডেটা ও অ্যানালিটিক্সের কাজের জন্য পরিষ্কার লেআউট"],
  "sales-growth": ["সেলস গ্রোথ", "সেলস ও অ্যাকাউন্ট ম্যানেজমেন্টের জন্য নজরকাড়া ডিজাইন"],
  "customer-success": ["কাস্টমার সাকসেস", "গ্রাহকসেবা ও কাস্টমার রিলেশনের কাজের জন্য"],
  "remote-global": ["রিমোট গ্লোবাল", "ঘরে বসে বিদেশি প্রতিষ্ঠানে কাজের আবেদনের জন্য"],
  "legal-counsel": ["লিগ্যাল কাউন্সেল", "আইনজীবী ও আইন পেশার জন্য আনুষ্ঠানিক ফরমেট"],
  "healthcare-operations": ["হেলথকেয়ার অপারেশনস", "স্বাস্থ্যসেবা ও হাসপাতাল ব্যবস্থাপনার কাজের জন্য"],
  "public-sector": ["পাবলিক সেক্টর", "সরকারি ও আধা সরকারি চাকরির জন্য আনুষ্ঠানিক ফরমেট"],
  "humanitarian-program": ["হিউম্যানিটারিয়ান প্রোগ্রাম", "এনজিও ও উন্নয়ন সংস্থার কাজের জন্য"],
  "communications-director": ["কমিউনিকেশনস ডিরেক্টর", "কমিউনিকেশন ও ব্র্যান্ডের কাজের জন্য নজরকাড়া ডিজাইন"],
  "engineering-architecture": ["ইঞ্জিনিয়ারিং ও আর্কিটেকচার", "প্রকৌশলী, স্থপতি ও কারিগরি পদের জন্য"],
  "cloud-platform": ["ক্লাউড প্ল্যাটফর্ম", "ক্লাউড, নেটওয়ার্ক ও আইটি অবকাঠামোর কাজের জন্য"],
  "venture-capital": ["ভেঞ্চার ক্যাপিটাল", "বিনিয়োগ ও ফাইন্যান্সের পদের জন্য জোরালো ডিজাইন"],
  "operations-precision": ["অপারেশনস প্রিসিশন", "অপারেশনস, লজিস্টিকস ও ডেলিভারির কাজের জন্য"],
  "nonprofit-impact": ["ননপ্রফিট ইমপ্যাক্ট", "অলাভজনক ও সামাজিক সংগঠনের কাজের জন্য"],
  "recruiter-friendly": ["রিক্রুটার ফ্রেন্ডলি", "নিয়োগকর্তা যেন দ্রুত চোখ বোলাতে পারেন, সেভাবে সাজানো"],
  "sustainability-lead": ["সাসটেইনেবিলিটি লিড", "পরিবেশ ও টেকসই উন্নয়নের কাজের জন্য"],
  "executive-elegance": ["এক্সিকিউটিভ এলিগ্যান্স", "মাঝখানে নাম, মার্জিত হরফ; শীর্ষ পদের জন্য"],
  "boardroom-classic": ["বোর্ডরুম ক্লাসিক", "পরিচালক, আইন ও বোর্ড পর্যায়ের পদের জন্য ক্লাসিক ফরমেট"],
  "career-timeline": ["ক্যারিয়ার টাইমলাইন", "বাঁ পাশে তারিখ; কবে কোথায় কাজ করেছেন, এক নজরে বোঝা যায়"],
  "project-manager": ["প্রজেক্ট ম্যানেজার", "প্রজেক্ট ও সময় তুলে ধরার টাইমলাইন লেআউট"],
  "management-consultant": ["ম্যানেজমেন্ট কনসালট্যান্ট", "কনসালটিং ও স্ট্র্যাটেজি পেশার জন্য টাইমলাইন লেআউট"],
  "swiss-professional": ["সুইস প্রফেশনাল", "বাঁ পাশে শিরোনাম, ডান পাশে বিস্তারিত"],
  "research-scholar": ["রিসার্চ স্কলার", "গবেষক, প্রভাষক ও একাডেমিক আবেদনের জন্য"],
  "design-lead": ["ডিজাইন লিড", "ডিজাইনার ও আর্ট ডিরেক্টরদের জন্য পরিপাটি লেআউট"],
  "corporate-blue": ["কর্পোরেট ব্লু", "নীল কর্পোরেট হেডার, ডান পাশে যোগাযোগের তথ্য"],
  "banking-finance": ["ব্যাংকিং ও ফাইন্যান্স", "ব্যাংক, অডিট ও ফাইন্যান্সের চাকরির জন্য আনুষ্ঠানিক ফরমেট"],
  "medical-professional": ["মেডিকেল প্রফেশনাল", "চিকিৎসক, নার্স ও স্বাস্থ্যকর্মীদের জন্য"],
  "software-engineer": ["সফটওয়্যার ইঞ্জিনিয়ার", "ডেভেলপার ও ইঞ্জিনিয়ারদের জন্য আধুনিক কর্পোরেট লেআউট"],
};

const CATEGORIES: Record<string, Record<Lang, string>> = {
  ats: { en: "ATS", bn: "ATS" },
  bangladeshi: { en: "Bangladeshi", bn: "বাংলাদেশি" },
  modern: { en: "Modern", bn: "আধুনিক" },
  creative: { en: "Creative", bn: "ক্রিয়েটিভ" },
};

export const categoryLabel = (category: string, lang: Lang): string => CATEGORIES[category]?.[lang] ?? category;

export const templateText = (template: Pick<Template, "slug" | "name" | "description" | "category">, lang: Lang) => {
  const [name, description] = (lang === "bn" && BN[template.slug]) || [template.name, template.description];
  return { name, description, category: categoryLabel(template.category, lang) };
};
