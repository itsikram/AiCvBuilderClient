import type { GuideMeta, GuideSampleKey } from "./types";

/**
 * Real sample CVs (public/samples), rendered from fictional data; sizes match the files. `og` is the
 * same CV on a 1200x630 JPEG for link previews: Facebook and WhatsApp crop a tall picture badly.
 */
export const GUIDE_SAMPLES: Record<GuideSampleKey, { src: string; pdf: string; og: string; width: number; height: number }> = {
  experienced: { src: "/samples/experienced-cv-sample.webp", pdf: "/samples/experienced-cv-sample.pdf", og: "/samples/experienced-cv-og.jpg", width: 830, height: 886 },
  fresher: { src: "/samples/fresher-cv-sample.webp", pdf: "/samples/fresher-cv-sample.pdf", og: "/samples/fresher-cv-og.jpg", width: 830, height: 864 },
  government: { src: "/samples/government-cv-sample.webp", pdf: "/samples/government-cv-sample.pdf", og: "/samples/government-cv-og.jpg", width: 830, height: 972 },
  bank: { src: "/samples/bank-cv-sample.webp", pdf: "/samples/bank-cv-sample.pdf", og: "/samples/bank-cv-og.jpg", width: 830, height: 1019 },
};

/** Each sample picture also exists 360, 480 and 680 px wide, so phones don't download the full 830 px. */
export const sampleSrcSet = (src: string) =>
  [360, 480, 680].map((width) => `${src.replace(/\.webp$/, `-${width}.webp`)} ${width}w`).concat(`${src} 830w`).join(", ");

/** Lightweight guide metadata used by navigation, routes and the sitemap. Bodies load lazily. */
export const GUIDE_META: GuideMeta[] = [
  {
    "slug": "cv-format-bangladesh",
    "sample": "experienced",
    "published": "2026-10-19",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "best-free-cv-maker",
      "fresher-cv-format",
      "cv-format-pdf-download",
      "government-job-cv",
      "biodata-format",
      "garments-job-cv"
    ],
    "en": {
      "title": "CV Format BD 2026: Best CV Format for Jobs in Bangladesh",
      "description": "The best CV format for jobs in Bangladesh in 2026: standard section order, photo, personal details and length, with a sample and a free CV builder.",
      "h1": "Best CV Format for Jobs in Bangladesh (2026)",
      "label": "CV format BD"
    },
    "bn": {
      "title": "সিভি ফরমেট ২০২৬: বাংলাদেশে চাকরির সেরা সিভি ফরমেট",
      "description": "বাংলাদেশে চাকরির জন্য সেরা ও স্ট্যান্ডার্ড সিভি ফরমেট ২০২৬: কোন অংশ কোথায় বসবে, ছবি, ব্যক্তিগত তথ্য, দৈর্ঘ্য, নমুনা এবং ফ্রি সিভি মেকার।",
      "h1": "বাংলাদেশে চাকরির জন্য সিভি ফরমেট",
      "label": "সিভি ফরমেট"
    }
  },
  {
    "slug": "cv-format-pdf-download",
    "sample": "experienced",
    "published": "2026-11-05",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "best-free-cv-maker",
      "cv-format-bangladesh",
      "fresher-cv-format",
      "ats-friendly-cv",
      "cv-maker-without-watermark"
    ],
    "en": {
      "title": "CV Format PDF Download BD – Free CV Sample & Template",
      "description": "A free CV sample for Bangladesh you can copy, PDF vs Word for job applications, and how to fill a free template and download your CV as a PDF.",
      "h1": "CV Format PDF: Free CV Sample for Bangladesh",
      "label": "CV format PDF"
    },
    "bn": {
      "title": "সিভি ফরমেট pdf ডাউনলোড – ফ্রি সিভি নমুনা ও টেমপ্লেট",
      "description": "চাকরির জন্য সিভি ফরমেট pdf: কপি করার মতো সিভি নমুনা, Word নাকি PDF, আর ফ্রি টেমপ্লেটে তথ্য দিয়ে মোবাইলেই সিভি পিডিএফ ডাউনলোডের নিয়ম।",
      "h1": "সিভি ফরমেট pdf: চাকরির জন্য ফ্রি সিভি নমুনা",
      "label": "সিভি ফরমেট pdf"
    }
  },
  {
    "slug": "best-free-cv-maker",
    "sample": "fresher",
    "published": "2026-11-07",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "cv-format-pdf-download",
      "ats-friendly-cv",
      "fresher-cv-format",
      "cv-maker-without-watermark",
      "cv-writing-service-bangladesh"
    ],
    "en": {
      "title": "Best Free CV Builder BD (2026): Free CV Maker Bangladesh",
      "description": "How to pick the best free CV builder or CV maker for jobs in Bangladesh: BD format, Bangla, free PDF, ATS and mobile. A checklist, pros and cons and FAQs.",
      "h1": "Best Free CV Builder for Bangladesh: How to Choose",
      "label": "Best free CV builder"
    },
    "bn": {
      "title": "সেরা ফ্রি সিভি বিল্ডার ২০২৬ – কীভাবে বেছে নেবেন",
      "description": "বাংলাদেশে চাকরির জন্য সেরা ফ্রি সিভি মেকার কীভাবে চিনবেন: বাংলাদেশি ফরমেট, বাংলা ভাষা, ফ্রি পিডিএফ, ATS ও মোবাইল। চেকলিস্ট, সুবিধা-অসুবিধা ও প্রশ্নোত্তর।",
      "h1": "সেরা ফ্রি সিভি বিল্ডার ও সিভি মেকার: কীভাবে বেছে নেবেন",
      "label": "সেরা ফ্রি সিভি মেকার"
    }
  },
  {
    "slug": "fresher-cv-format",
    "sample": "fresher",
    "published": "2026-10-19",
    "updated": "2026-10-19",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "cv-writing-tips",
      "cover-letter-bangladesh",
      "cv-format-pdf-download",
      "career-objective-for-cv",
      "skills-for-cv"
    ],
    "en": {
      "title": "Fresher CV Format BD – CV for Your First Job (No Experience)",
      "description": "How to write a one-page fresher CV in Bangladesh with no work experience: what to put first, objective examples, projects, internships and skills.",
      "h1": "Fresher CV Format for Bangladesh",
      "label": "Fresher CV"
    },
    "bn": {
      "title": "ফ্রেশার সিভি ফরমেট – অভিজ্ঞতা ছাড়া প্রথম চাকরির সিভি",
      "description": "অভিজ্ঞতা ছাড়া প্রথম চাকরির জন্য এক পৃষ্ঠার সিভি কীভাবে লিখবেন: কী আগে দেবেন, অবজেক্টিভের উদাহরণ, প্রজেক্ট, ইন্টার্নশিপ ও দক্ষতা।",
      "h1": "ফ্রেশারদের জন্য সিভি ফরমেট",
      "label": "ফ্রেশার সিভি"
    }
  },
  {
    "slug": "biodata-format",
    "sample": "government",
    "published": "2026-10-19",
    "updated": "2026-10-19",
    "ctaHref": "/try",
    "tools": ["marriage-biodata-maker"],
    "related": [
      "government-job-cv",
      "cv-format-bangladesh",
      "fresher-cv-format",
      "reference-in-cv"
    ],
    "en": {
      "title": "Biodata Format for Job in Bangladesh – With Example",
      "description": "Biodata vs CV vs resume, and a simple job biodata format for Bangladesh: personal details, education table, experience, declaration and signature.",
      "h1": "Biodata Format for Jobs in Bangladesh",
      "label": "Biodata format"
    },
    "bn": {
      "title": "চাকরির বায়োডাটা ফরমেট – নমুনাসহ লেখার নিয়ম",
      "description": "বায়োডাটা, সিভি ও রেজিউমের পার্থক্য এবং চাকরির জন্য সহজ বায়োডাটা ফরমেট: ব্যক্তিগত তথ্য, শিক্ষাগত যোগ্যতার টেবিল, অভিজ্ঞতা ও স্বাক্ষর।",
      "h1": "চাকরির জন্য বায়োডাটা ফরমেট",
      "label": "বায়োডাটা ফরমেট"
    }
  },
  {
    "slug": "government-job-cv",
    "sample": "government",
    "published": "2026-10-19",
    "updated": "2026-10-19",
    "ctaHref": "/try",
    "tools": ["photo-signature-resizer"],
    "related": [
      "cv-format-bangladesh",
      "biodata-format",
      "cover-letter-bangladesh",
      "bank-job-cv",
      "teacher-job-cv",
      "job-application-letter",
      "ai-interview-practice"
    ],
    "en": {
      "title": "CV for Government Job in Bangladesh – Format & Checklist",
      "description": "What a CV for a Bangladesh government, bank or NGO job needs: circular formats, personal details, education order, and a checklist before you apply.",
      "h1": "CV for Government Jobs in Bangladesh",
      "label": "Government job CV"
    },
    "bn": {
      "title": "সরকারি চাকরির সিভি ফরমেট – প্রয়োজনীয় তথ্য ও চেকলিস্ট",
      "description": "সরকারি, ব্যাংক বা এনজিও চাকরির সিভিতে কী লাগে: বিজ্ঞপ্তির ফরমেট, ব্যক্তিগত তথ্য, শিক্ষাগত যোগ্যতার ক্রম এবং আবেদনের আগে চেকলিস্ট।",
      "h1": "সরকারি চাকরির জন্য সিভি",
      "label": "সরকারি চাকরির সিভি"
    }
  },
  {
    "slug": "ai-ats-checker",
    "published": "2026-11-12",
    "updated": "2026-12-27",
    "ctaHref": "/register?trial=1&next=%2Fdashboard%2Fats",
    "related": [
      "ats-friendly-cv",
      "cv-writing-tips",
      "bdjobs-cv-format",
      "best-free-cv-maker",
      "cv-screening-for-employers"
    ],
    "en": {
      "title": "AI ATS Checker – Check Your CV's ATS Score Online",
      "description": "Check your CV's ATS score with AI: missing keywords for a job circular, strengths, weaknesses and fixes. Upload a PDF or DOCX. Premium, with a free trial.",
      "h1": "AI ATS Checker: Check Your CV's ATS Score Online",
      "label": "AI ATS checker"
    },
    "bn": {
      "title": "এআই ATS চেকার – অনলাইনে সিভির ATS স্কোর চেক করুন",
      "description": "এআই দিয়ে সিভির ATS স্কোর চেক করুন। চাকরির বিজ্ঞপ্তি অনুযায়ী অনুপস্থিত কিওয়ার্ড, শক্তি, দুর্বলতা ও সমাধান দেখুন। পিডিএফ বা DOCX আপলোড করুন।",
      "h1": "এআই ATS চেকার: অনলাইনে সিভির ATS স্কোর দেখুন",
      "label": "এআই ATS চেকার"
    }
  },
  {
    "slug": "bank-job-cv",
    "sample": "bank",
    "published": "2026-11-05",
    "updated": "2026-11-05",
    "ctaHref": "/try",
    "tools": ["photo-signature-resizer"],
    "related": [
      "cv-format-bangladesh",
      "government-job-cv",
      "cover-letter-bangladesh",
      "job-interview-questions",
      "ai-interview-practice"
    ],
    "en": {
      "title": "CV Format for Bank Job in Bangladesh – With Sample",
      "description": "How to write a CV for a bank job in Bangladesh: MTO and officer posts, what private banks check, a sample objective, and how state-owned bank forms work.",
      "h1": "CV Format for Bank Jobs in Bangladesh",
      "label": "Bank job CV"
    },
    "bn": {
      "title": "ব্যাংক জবের সিভি ফরমেট – নমুনাসহ লেখার নিয়ম",
      "description": "ব্যাংকে চাকরির জন্য সিভি কীভাবে লিখবেন: এমটিও ও অফিসার পদে কী দেখা হয়, অবজেক্টিভের নমুনা, দক্ষতা, এবং সরকারি ব্যাংকের অনলাইন আবেদন।",
      "h1": "ব্যাংক জবের জন্য সিভি ফরমেট",
      "label": "ব্যাংক জবের সিভি"
    }
  },
  {
    "slug": "bdjobs-cv-format",
    "sample": "experienced",
    "published": "2026-10-19",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "cv-writing-tips",
      "cover-letter-bangladesh",
      "ats-friendly-cv"
    ],
    "en": {
      "title": "Bdjobs CV Format – Make a Strong CV for Online Applications",
      "description": "How to prepare a bdjobs-style CV for online job applications in Bangladesh: profile fields, keywords from the circular, PDF tips and common mistakes.",
      "h1": "Bdjobs-Style CV Format for Online Job Applications",
      "label": "Bdjobs CV format"
    },
    "bn": {
      "title": "বিডিজবস সিভি ফরমেট – অনলাইন আবেদনের জন্য ভালো সিভি",
      "description": "বিডিজবস ও অন্যান্য জব পোর্টালে আবেদনের জন্য সিভি কীভাবে সাজাবেন: প্রোফাইলের তথ্য, বিজ্ঞপ্তির কিওয়ার্ড, পিডিএফ টিপস ও সাধারণ ভুল।",
      "h1": "অনলাইন আবেদনের জন্য বিডিজবস ধাঁচের সিভি",
      "label": "বিডিজবস সিভি"
    }
  },
  {
    "slug": "cv-writing-tips",
    "sample": "experienced",
    "published": "2026-10-19",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "fresher-cv-format",
      "bdjobs-cv-format",
      "ats-friendly-cv",
      "career-objective-for-cv",
      "skills-for-cv",
      "cv-writing-service-bangladesh"
    ],
    "en": {
      "title": "How to Write a CV in Bangladesh – 9 Steps That Work",
      "description": "Step-by-step CV writing for Bangladeshi job seekers: a strong career objective, achievement bullets, ATS-friendly keywords, and a final checklist.",
      "h1": "How to Write a CV That Gets Interviews in Bangladesh",
      "label": "CV writing tips"
    },
    "bn": {
      "title": "জীবন বৃত্তান্ত লেখার নিয়ম – ৯ ধাপে ভালো সিভি লিখুন",
      "description": "ধাপে ধাপে সিভি লেখার নিয়ম: শক্তিশালী ক্যারিয়ার অবজেক্টিভ, অর্জনভিত্তিক বুলেট, ATS-বান্ধব কিওয়ার্ড এবং চূড়ান্ত চেকলিস্ট।",
      "h1": "জীবন বৃত্তান্ত (সিভি) লেখার নিয়ম",
      "label": "সিভি লেখার নিয়ম"
    }
  },
  {
    "slug": "ats-friendly-cv",
    "sample": "experienced",
    "published": "2026-11-05",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "ai-ats-checker",
      "cv-writing-tips",
      "bdjobs-cv-format",
      "cv-format-pdf-download",
      "skills-for-cv"
    ],
    "en": {
      "title": "ATS Friendly CV Format – Pass Online Job Screening",
      "description": "What an ATS-friendly CV is, why Bangladeshi employers and job portals use ATS, and how to format your CV and add keywords so it gets read.",
      "h1": "ATS-Friendly CV Format for Bangladesh",
      "label": "ATS-friendly CV"
    },
    "bn": {
      "title": "ATS ফ্রেন্ডলি সিভি ফরমেট – অনলাইন আবেদনে বাছাইয়ে টিকুন",
      "description": "ATS কী, বাংলাদেশের কোম্পানি ও জব পোর্টাল কেন এটি ব্যবহার করে, আর কোন ফরমেট ও কিওয়ার্ডে সিভি লিখলে সফটওয়্যার তা ঠিকভাবে পড়তে পারে।",
      "h1": "ATS-বান্ধব সিভি ফরমেট",
      "label": "ATS সিভি"
    }
  },
  {
    "slug": "cover-letter-bangladesh",
    "published": "2026-10-19",
    "updated": "2026-10-19",
    "ctaHref": "/register?trial=1&next=%2Fdashboard%2Fcover-letters",
    "related": [
      "cv-writing-tips",
      "bdjobs-cv-format",
      "cv-format-bangladesh",
      "abroad-job-cv",
      "ngo-job-cv",
      "job-application-letter",
      "ai-cover-letter-generator"
    ],
    "en": {
      "title": "Cover Letter for Job Application in Bangladesh + Sample",
      "description": "How to write a short cover letter for jobs in Bangladesh: structure, what to say in each paragraph, a sample letter and email tips.",
      "h1": "How to Write a Cover Letter for Jobs in Bangladesh",
      "label": "Cover letter"
    },
    "bn": {
      "title": "কভার লেটার লেখার নিয়ম – চাকরির আবেদনপত্রের নমুনা",
      "description": "চাকরির জন্য ছোট ও কার্যকর কভার লেটার কীভাবে লিখবেন: কাঠামো, প্রতিটি অনুচ্ছেদে কী লিখবেন, নমুনা চিঠি ও ইমেইলে পাঠানোর টিপস।",
      "h1": "চাকরির জন্য কভার লেটার লেখার নিয়ম",
      "label": "কভার লেটার"
    }
  },
  {
    "slug": "abroad-job-cv",
    "published": "2026-11-05",
    "updated": "2026-11-05",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "ats-friendly-cv",
      "cover-letter-bangladesh",
      "job-interview-questions"
    ],
    "en": {
      "title": "CV for Abroad Job from Bangladesh – Gulf, Malaysia, EU",
      "description": "How to write a CV for jobs abroad from Bangladesh: passport details, Gulf and Malaysia norms, Europass for Europe, and how to avoid fake agencies.",
      "h1": "CV for Abroad Jobs from Bangladesh",
      "label": "Abroad job CV"
    },
    "bn": {
      "title": "বিদেশে চাকরির সিভি ফরমেট – গালফ, মালয়েশিয়া ও ইউরোপ",
      "description": "বাংলাদেশ থেকে বিদেশে চাকরির সিভি কীভাবে লিখবেন: পাসপোর্টের তথ্য, মধ্যপ্রাচ্য ও মালয়েশিয়ার নিয়ম, ইউরোপের ইউরোপাস, আর প্রতারণা থেকে সাবধানতা।",
      "h1": "বিদেশে চাকরির জন্য সিভি",
      "label": "বিদেশে চাকরির সিভি"
    }
  },
  {
    "slug": "career-objective-for-cv",
    "sample": "fresher",
    "published": "2026-12-13",
    "updated": "2026-12-13",
    "ctaHref": "/try",
    "related": [
      "fresher-cv-format",
      "cv-writing-tips",
      "job-interview-questions",
      "cv-format-bangladesh",
      "skills-for-cv"
    ],
    "en": {
      "title": "Career Objective for CV: 12 Examples for Freshers (BD)",
      "description": "How to write a career objective for your CV in Bangladesh, with copy-ready examples for freshers and experienced candidates in accounts, bank and sales.",
      "h1": "Career Objective for CV: Examples for Bangladesh",
      "label": "Career objective"
    },
    "bn": {
      "title": "সিভির ক্যারিয়ার অবজেক্টিভ – ফ্রেশারদের নমুনাসহ",
      "description": "বাংলাদেশে সিভির ক্যারিয়ার অবজেক্টিভ লেখার নিয়ম, ফ্রেশার ও অভিজ্ঞদের জন্য অ্যাকাউন্টস, ব্যাংক, সেলস, শিক্ষকতা ও এনজিওর নমুনা।",
      "h1": "সিভির ক্যারিয়ার অবজেক্টিভ: নমুনাসহ লেখার নিয়ম",
      "label": "ক্যারিয়ার অবজেক্টিভ"
    }
  },
  {
    "slug": "ngo-job-cv",
    "sample": "experienced",
    "published": "2026-12-13",
    "updated": "2026-12-13",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "government-job-cv",
      "cover-letter-bangladesh",
      "career-objective-for-cv"
    ],
    "en": {
      "title": "CV for NGO Job in Bangladesh – Format & Examples",
      "description": "Write a CV for NGO jobs in Bangladesh: field experience, districts, donors, results, trainings like PSEA, and examples that turn duties into results.",
      "h1": "CV for NGO Jobs in Bangladesh",
      "label": "NGO job CV"
    },
    "bn": {
      "title": "এনজিও চাকরির সিভি ফরমেট – নমুনা ও টিপস",
      "description": "বাংলাদেশে এনজিওর চাকরির জন্য সিভি: মাঠের অভিজ্ঞতা, জেলা, দাতা সংস্থা, ফলাফল, PSEA ট্রেনিং এবং দায়িত্বকে ফলাফলে বদলানোর উদাহরণ।",
      "h1": "এনজিওর চাকরির জন্য সিভি",
      "label": "এনজিও চাকরির সিভি"
    }
  },
  {
    "slug": "job-interview-questions",
    "published": "2026-12-13",
    "updated": "2026-12-13",
    "ctaHref": "/try",
    "related": [
      "career-objective-for-cv",
      "bank-job-cv",
      "cv-writing-tips",
      "government-job-cv",
      "ai-interview-practice"
    ],
    "en": {
      "title": "Job Interview Questions in Bangladesh (With Answers)",
      "description": "10 common job interview and viva questions in Bangladesh with sample answers, salary tips and an interview-day checklist for private, bank and govt jobs.",
      "h1": "Common Job Interview Questions in Bangladesh",
      "label": "Interview questions"
    },
    "bn": {
      "title": "চাকরির ইন্টারভিউ প্রশ্ন ও উত্তর – বাংলাদেশ",
      "description": "বাংলাদেশে চাকরির ইন্টারভিউ ও ভাইভার ১০টি সাধারণ প্রশ্ন, নমুনা উত্তর, বেতন নিয়ে কৌশল এবং বেসরকারি, ব্যাংক ও সরকারি চাকরির চেকলিস্ট।",
      "h1": "চাকরির ইন্টারভিউয়ের সাধারণ প্রশ্ন ও উত্তর",
      "label": "ইন্টারভিউ প্রশ্ন"
    }
  },
  {
    "slug": "teacher-job-cv",
    "sample": "experienced",
    "published": "2026-12-13",
    "updated": "2026-12-13",
    "ctaHref": "/try",
    "related": [
      "government-job-cv",
      "cv-format-bangladesh",
      "career-objective-for-cv",
      "job-interview-questions"
    ],
    "en": {
      "title": "Teacher CV Format for Bangladesh (School & College)",
      "description": "Teacher CV format for Bangladesh: NTRCA and training, subjects and classes, results like pass rates, a demo class checklist and a free teacher CV builder.",
      "h1": "Teacher CV Format for Bangladesh",
      "label": "Teacher CV"
    },
    "bn": {
      "title": "শিক্ষকের সিভি ফরমেট – স্কুল, কলেজ ও এনটিআরসিএ",
      "description": "বাংলাদেশে শিক্ষকের সিভি ফরমেট: এনটিআরসিএ ও ট্রেনিং, বিষয় ও শ্রেণি, পাসের হারের মতো ফলাফল, ডেমো ক্লাস চেকলিস্ট এবং ফ্রি সিভি বিল্ডার।",
      "h1": "শিক্ষকের সিভি ফরমেট",
      "label": "শিক্ষকের সিভি"
    }
  },
  {
    "slug": "job-application-letter",
    "published": "2026-12-14",
    "updated": "2026-12-14",
    "ctaHref": "/try",
    "related": [
      "cover-letter-bangladesh",
      "government-job-cv",
      "cv-format-bangladesh",
      "reference-in-cv",
      "ai-cover-letter-generator"
    ],
    "en": {
      "title": "Job Application Letter Format in Bangladesh + Sample",
      "description": "How to write a job application letter in Bangladesh: To, subject, body, attachments and signature, with a copy-ready sample and govt application tips.",
      "h1": "Job Application Letter Format for Bangladesh",
      "label": "Application letter"
    },
    "bn": {
      "title": "চাকরির আবেদন পত্র লেখার নিয়ম – দরখাস্তের নমুনা",
      "description": "চাকরির দরখাস্ত লেখার নিয়ম: বরাবর, বিষয়, মূল অংশ, সংযুক্তি ও স্বাক্ষর, কপি করার মতো নমুনা এবং সরকারি চাকরির আবেদনের টিপস।",
      "h1": "চাকরির আবেদন পত্র (দরখাস্ত) লেখার নিয়ম",
      "label": "চাকরির আবেদন পত্র"
    }
  },
  {
    "slug": "skills-for-cv",
    "sample": "experienced",
    "published": "2026-12-14",
    "updated": "2026-12-14",
    "ctaHref": "/try",
    "related": [
      "cv-writing-tips",
      "ats-friendly-cv",
      "fresher-cv-format",
      "career-objective-for-cv"
    ],
    "en": {
      "title": "Skills for CV: Examples for Bangladesh Jobs (2026)",
      "description": "Which skills to put on your CV in Bangladesh: job, computer and soft skills, examples by job type, how many to list and where, plus mistakes to avoid.",
      "h1": "Skills for CV: Examples for Bangladesh Jobs",
      "label": "Skills for CV"
    },
    "bn": {
      "title": "সিভিতে দক্ষতা (Skills) কী লিখবেন – উদাহরণসহ",
      "description": "সিভিতে কোন দক্ষতা লিখবেন: পেশাগত, কম্পিউটার ও সফট স্কিল, চাকরির ধরন অনুযায়ী উদাহরণ, কয়টি ও কোথায় লিখবেন এবং যেসব ভুল এড়াবেন।",
      "h1": "সিভিতে দক্ষতা (Skills) লেখার নিয়ম ও উদাহরণ",
      "label": "সিভির দক্ষতা"
    }
  },
  {
    "slug": "garments-job-cv",
    "sample": "experienced",
    "published": "2026-12-14",
    "updated": "2026-12-14",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "skills-for-cv",
      "fresher-cv-format",
      "job-interview-questions"
    ],
    "en": {
      "title": "Garments Job CV Format BD – Merchandiser, IE & QC",
      "description": "CV format for garments (RMG) jobs in Bangladesh: merchandiser, IE, quality and commercial roles, buyers, numbers recruiters want and example lines.",
      "h1": "CV Format for Garments Jobs in Bangladesh",
      "label": "Garments job CV"
    },
    "bn": {
      "title": "গার্মেন্টস চাকরির সিভি ফরমেট – মার্চেন্ডাইজার ও কিউসি",
      "description": "গার্মেন্টস (আরএমজি) চাকরির সিভি ফরমেট: মার্চেন্ডাইজার, আইই, কোয়ালিটি ও কমার্শিয়াল পদ, বায়ার, নিয়োগকর্তারা যে সংখ্যা চান এবং উদাহরণ।",
      "h1": "গার্মেন্টসের চাকরির জন্য সিভি ফরমেট",
      "label": "গার্মেন্টস সিভি"
    }
  },
  {
    "slug": "reference-in-cv",
    "sample": "fresher",
    "published": "2026-12-14",
    "updated": "2026-12-14",
    "ctaHref": "/try",
    "related": [
      "cv-format-bangladesh",
      "fresher-cv-format",
      "biodata-format",
      "job-application-letter"
    ],
    "en": {
      "title": "How to Write References in a CV (Bangladesh) + Example",
      "description": "How to write references in a CV for Bangladesh jobs: how many, who to choose, what details to include, a sample and who not to use as a reference.",
      "h1": "How to Write References in a CV",
      "label": "CV references"
    },
    "bn": {
      "title": "সিভিতে রেফারেন্স লেখার নিয়ম – নমুনাসহ",
      "description": "সিভিতে রেফারেন্স কীভাবে লিখবেন: কয়টি দেবেন, কাকে বেছে নেবেন, কী তথ্য লাগবে, নমুনা এবং কাকে রেফারেন্স হিসেবে দেবেন না।",
      "h1": "সিভিতে রেফারেন্স লেখার নিয়ম",
      "label": "সিভির রেফারেন্স"
    }
  },
  {
    "slug": "cv-maker-without-watermark",
    "published": "2026-12-23",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "best-free-cv-maker",
      "cv-format-pdf-download",
      "cv-writing-service-bangladesh",
      "ats-friendly-cv"
    ],
    "en": {
      "title": "CV Maker Without Watermark – Clean CV PDF from ৳39",
      "description": "Make your CV free, then download it without a watermark: one clean PDF for ৳39, a Premium pass from ৳99, or a free Premium trial.",
      "h1": "CV Maker Without Watermark: How to Get a Clean CV PDF",
      "label": "CV without watermark"
    },
    "bn": {
      "title": "ওয়াটারমার্ক ছাড়া সিভি মেকার – ৩৯ টাকায় পরিষ্কার পিডিএফ",
      "description": "ফ্রিতে সিভি বানান, ওয়াটারমার্ক ছাড়া ডাউনলোড করুন: ৩৯ টাকায় একটি পরিষ্কার পিডিএফ, ৯৯ টাকা থেকে প্রিমিয়াম পাস, অথবা প্রিমিয়ামের ফ্রি ট্রায়াল।",
      "h1": "ওয়াটারমার্ক ছাড়া সিভি মেকার: পরিষ্কার সিভি পিডিএফ পাওয়ার উপায়",
      "label": "ওয়াটারমার্ক ছাড়া সিভি"
    }
  },
  {
    "slug": "cv-writing-service-bangladesh",
    "sample": "experienced",
    "published": "2026-12-23",
    "updated": "2026-12-27",
    "ctaHref": "/try",
    "related": [
      "best-free-cv-maker",
      "cv-maker-without-watermark",
      "ai-ats-checker",
      "cv-writing-tips",
      "cv-format-bangladesh"
    ],
    "en": {
      "title": "CV Writing Service in Bangladesh: Cost, Checks & AI Option",
      "description": "Thinking of paying for a CV writing service in Bangladesh? What it does, what to ask, warning signs, and how an AI CV builder does it from ৳39.",
      "h1": "CV Writing Service in Bangladesh: How to Choose, or Do It Yourself with AI",
      "label": "CV writing service"
    },
    "bn": {
      "title": "সিভি রাইটিং সার্ভিস বাংলাদেশ – খরচ, সতর্কতা ও এআই বিকল্প",
      "description": "টাকা দিয়ে সিভি লেখাবেন? সিভি রাইটিং সার্ভিস কী করে, কী জিজ্ঞেস করবেন, সতর্ক সংকেত, আর এআই সিভি বিল্ডারে ৩৯ টাকা থেকে নিজেই কীভাবে করবেন।",
      "h1": "সিভি রাইটিং সার্ভিস: কীভাবে বেছে নেবেন, নাকি এআই দিয়ে নিজেই করবেন",
      "label": "সিভি রাইটিং সার্ভিস"
    }
  },
  {
    "slug": "ai-cover-letter-generator",
    "published": "2026-12-23",
    "updated": "2026-12-27",
    "ctaHref": "/register?trial=1&next=%2Fdashboard%2Fcover-letters",
    "related": [
      "cover-letter-bangladesh",
      "job-application-letter",
      "ai-ats-checker",
      "cv-writing-tips"
    ],
    "en": {
      "title": "AI Cover Letter Generator – English & Bangla, From Your CV",
      "description": "Generate a cover letter with AI from your CV and the job circular, in English or Bangla. Edit, copy and print it. Part of Premium, with a free trial.",
      "h1": "AI Cover Letter Generator for Jobs in Bangladesh",
      "label": "AI cover letter generator"
    },
    "bn": {
      "title": "এআই কভার লেটার জেনারেটর – বাংলা ও ইংরেজিতে",
      "description": "সিভি ও চাকরির বিজ্ঞপ্তি থেকে এআই দিয়ে বাংলা বা ইংরেজিতে কভার লেটার তৈরি করুন। সম্পাদনা, কপি ও প্রিন্ট করুন। প্রিমিয়ামের অংশ, ফ্রি ট্রায়ালসহ।",
      "h1": "এআই কভার লেটার জেনারেটর",
      "label": "এআই কভার লেটার"
    }
  },
  {
    "slug": "ai-interview-practice",
    "published": "2026-12-23",
    "updated": "2026-12-27",
    "ctaHref": "/register?next=%2Fdashboard%2Finterview",
    "related": [
      "job-interview-questions",
      "bank-job-cv",
      "government-job-cv",
      "career-objective-for-cv"
    ],
    "en": {
      "title": "AI Mock Interview & Viva Practice for Jobs in Bangladesh",
      "description": "Practise job interview and viva questions with AI: likely questions for your post, model answers from your CV, and a score and feedback on your answers.",
      "h1": "AI Interview Practice: Mock Interview and Viva Preparation",
      "label": "AI interview practice"
    },
    "bn": {
      "title": "এআই মক ইন্টারভিউ ও ভাইভা প্র্যাকটিস – চাকরির প্রস্তুতি",
      "description": "এআই দিয়ে চাকরির ইন্টারভিউ ও ভাইভা প্র্যাকটিস করুন: পদ অনুযায়ী সম্ভাব্য প্রশ্ন, সিভি থেকে নমুনা উত্তর, আর আপনার উত্তরের স্কোর ও মূল্যায়ন।",
      "h1": "এআই ইন্টারভিউ প্র্যাকটিস: মক ইন্টারভিউ ও ভাইভা প্রস্তুতি",
      "label": "এআই ইন্টারভিউ প্র্যাকটিস"
    }
  },
  {
    "slug": "cv-screening-for-employers",
    "published": "2026-12-23",
    "updated": "2026-12-27",
    "ctaHref": "/register?next=%2Fdashboard%2Fscreening",
    "related": [
      "ai-ats-checker",
      "ats-friendly-cv",
      "job-interview-questions",
      "cv-format-bangladesh"
    ],
    "en": {
      "title": "AI CV Screening Tool for Employers in Bangladesh",
      "description": "Screen and rank candidate CVs against your job description with AI. Upload PDF or Word CVs in bulk and get a match score for each. Packs from ৳499.",
      "h1": "AI CV Screening for Employers in Bangladesh",
      "label": "CV screening for employers"
    },
    "bn": {
      "title": "নিয়োগদাতাদের জন্য এআই সিভি স্ক্রিনিং – দ্রুত সিভি বাছাই",
      "description": "এআই দিয়ে চাকরির বিবরণের সাথে মিলিয়ে প্রার্থীদের সিভি বাছাই ও র‍্যাঙ্ক করুন। একসাথে অনেক পিডিএফ বা Word সিভি আপলোড করুন। প্যাক ৪৯৯ টাকা থেকে।",
      "h1": "নিয়োগদাতাদের জন্য এআই সিভি স্ক্রিনিং",
      "label": "সিভি স্ক্রিনিং"
    }
  }
];
