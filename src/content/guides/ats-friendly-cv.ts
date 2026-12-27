import type { GuideBody } from "./types";

const body: GuideBody = {
  en: {
    lead:
      "An ATS (applicant tracking system) is software that stores, sorts and searches CVs. Multinationals, large local companies and job portals in Bangladesh often use one. To get through, use a single-column layout, standard headings such as Experience, Education and Skills, real text instead of images, and the exact job title and skills used in the circular, while keeping every claim true.",
    sections: [
      {
        heading: "How an ATS reads your CV",
        paragraphs: [
          "When you upload a CV, the system pulls the text into fields such as name, job titles, dates, education and skills. Recruiters then search and filter candidates by keywords, for example \"MS Excel\", \"VAT\" or \"Digital Marketing\".",
          "If the software can't read part of your CV, because it is inside an image, a text box, a complex table or the page header, that information may be missing or mixed up. A recruiter who searches for your skill will then never see your CV.",
        ],
      },
      {
        heading: "Formatting rules for an ATS-friendly CV",
        bullets: [
          "Use one column. Two-column designs can make the text come out in the wrong order.",
          "Use standard headings: Career Objective, Work Experience, Education, Skills, Training, Languages.",
          "Use a common font such as Arial or Calibri at 10–12 pt, and don't put words inside images, icons or charts.",
          "Put your name, phone and email in the main body, not in the page header or footer.",
          "Write dates the same way everywhere, for example Jan 2024 – Present.",
          "Upload a PDF or DOCX, whichever the portal asks for. Never upload a scanned image or a phone photo of your CV.",
        ],
      },
      {
        heading: "How to add the right keywords",
        steps: [
          { name: "Read the circular", text: "List the hard skills, tools, certificates and degree the job asks for, such as Tally ERP, AutoCAD, IELTS or an MBA in Finance." },
          { name: "Match the job title", text: "If the post is \"Executive – Accounts\", use that wording in your objective, and in your experience if it is true for you." },
          { name: "Use full forms and short forms", text: "Write both once, for example Search Engine Optimization (SEO) or Know Your Customer (KYC), because recruiters search both ways." },
          { name: "Put keywords in context", text: "Add each skill to an experience or project bullet that shows how you used it, not only to a long skills list." },
          { name: "Never stuff or hide keywords", text: "Don't repeat words unnaturally or hide them in white text. Recruiters read the CV too, and it looks dishonest." },
        ],
      },
      {
        heading: "Example: matching a circular",
        example: {
          title: "Circular → CV",
          lines: [
            "Circular: \"Requirements: Advanced MS Excel, VAT & tax knowledge, Tally ERP\"",
            "",
            "SKILLS",
            "Advanced MS Excel (pivot tables, VLOOKUP) · VAT and tax returns · Tally ERP",
            "",
            "EXPERIENCE",
            "• Prepared monthly VAT returns and reconciled 300+ invoices in Tally ERP.",
            "• Built an MS Excel pivot-table report that cut month-end closing time by 2 days.",
          ],
        },
        paragraphs: [
          "Each required skill appears once in the skills list and again in a real achievement. Only claim skills and numbers that are true.",
        ],
      },
      {
        heading: "Test your CV before you apply",
        paragraphs: [
          "Open your PDF, select all the text and paste it into a plain note. If sections are missing or the order is jumbled, an ATS will struggle too. If you wrote a Bangla CV in AI CV Builder BD, choose Print in the download window and save as PDF, because the normal download keeps Bangla text as a picture.",
          "The AI ATS checker in AI CV Builder BD, which is part of Premium, gives an AI estimate of how well the text of your CV works for an ATS. Paste the job post to see which keywords from the circular are missing.",
        ],
      },
    ],
    faqs: [
      { q: "What is an ATS-friendly CV?", a: "A CV that software can read correctly: one column, standard headings, real text instead of images, and the job title and skills from the circular. It is also easier for people to read." },
      { q: "Do companies in Bangladesh use ATS?", a: "Many multinationals, large local companies and online job portals use software to store and filter applications, while smaller companies often read CVs by hand. An ATS-friendly CV works in both cases." },
      { q: "Can an ATS read a CV with a photo?", a: "Yes. The software ignores the photo itself. What matters is that your text is real text, not part of an image. A photo is fine for most jobs in Bangladesh." },
      { q: "Is PDF or Word better for an ATS?", a: "Most modern systems read both text-based PDFs and Word files. Upload whichever the portal asks for, and never upload a scanned image." },
      { q: "Should my CV be in English for online applications?", a: "Yes, for most private companies and multinationals, because many systems and recruiters search in English. Use Bangla when the employer or circular asks for it." },
    ],
    cta: {
      title: "Start with an ATS template",
      text: "The Modern ATS template follows every rule on this page. Fill it in, check missing keywords against the circular, and download your CV.",
      button: "Create my ATS CV",
    },
  },
  bn: {
    lead:
      "ATS (অ্যাপ্লিক্যান্ট ট্র্যাকিং সিস্টেম) হলো এমন সফটওয়্যার, যা সিভি জমা রাখে, বাছাই করে ও খুঁজে বের করে। বাংলাদেশে বহুজাতিক কোম্পানি, বড় দেশি প্রতিষ্ঠান ও জব পোর্টাল প্রায়ই এটি ব্যবহার করে। বাছাইয়ে টিকতে এক কলামের ডিজাইন, Experience, Education, Skills-এর মতো প্রচলিত শিরোনাম, ছবির বদলে আসল লেখা, এবং বিজ্ঞপ্তিতে থাকা পদের নাম ও দক্ষতা হুবহু ব্যবহার করুন, তবে প্রতিটি তথ্য যেন সত্য হয়।",
    sections: [
      {
        heading: "ATS কীভাবে আপনার সিভি পড়ে",
        paragraphs: [
          "সিভি আপলোড করলে সিস্টেমটি লেখা থেকে নাম, পদবি, তারিখ, শিক্ষা ও দক্ষতার মতো তথ্য আলাদা ঘরে তুলে নেয়। এরপর রিক্রুটাররা \"MS Excel\", \"VAT\" বা \"Digital Marketing\"-এর মতো কিওয়ার্ড দিয়ে প্রার্থী খোঁজেন ও ফিল্টার করেন।",
          "সিভির কোনো অংশ ছবির ভেতরে, টেক্সট বক্সে, জটিল টেবিলে বা পেজ হেডারে থাকলে সফটওয়্যার তা পড়তে না পারায় তথ্য হারিয়ে যেতে বা এলোমেলো হতে পারে। তখন আপনার দক্ষতা দিয়ে খুঁজলেও রিক্রুটার আপনার সিভি দেখতে পান না।",
        ],
      },
      {
        heading: "ATS-বান্ধব সিভির ফরমেটিং নিয়ম",
        bullets: [
          "এক কলাম ব্যবহার করুন। দুই কলামের ডিজাইনে লেখা ভুল ক্রমে চলে যেতে পারে।",
          "প্রচলিত শিরোনাম দিন: Career Objective, Work Experience, Education, Skills, Training, Languages।",
          "Arial বা Calibri-এর মতো সাধারণ ফন্ট ১০–১২ পয়েন্টে ব্যবহার করুন, আর ছবি, আইকন বা চার্টের ভেতরে লেখা দেবেন না।",
          "নাম, ফোন ও ইমেইল মূল অংশে দিন, পেজ হেডার বা ফুটারে নয়।",
          "সব জায়গায় একইভাবে তারিখ লিখুন, যেমন Jan 2024 – Present।",
          "পোর্টাল যা চায় সেভাবে PDF বা DOCX আপলোড করুন। স্ক্যান করা ছবি বা মোবাইলে তোলা সিভির ছবি কখনো দেবেন না।",
        ],
      },
      {
        heading: "সঠিক কিওয়ার্ড যোগ করার নিয়ম",
        steps: [
          { name: "বিজ্ঞপ্তিটি পড়ুন", text: "চাকরিতে যেসব দক্ষতা, সফটওয়্যার, সনদ ও ডিগ্রি চাওয়া হয়েছে তার তালিকা করুন, যেমন Tally ERP, AutoCAD, IELTS বা ফিন্যান্সে MBA।" },
          { name: "পদের নাম মিলিয়ে লিখুন", text: "পদের নাম \"Executive – Accounts\" হলে অবজেক্টিভে সেই শব্দগুলোই লিখুন, আর অভিজ্ঞতায়ও লিখুন যদি তা আপনার ক্ষেত্রে সত্য হয়।" },
          { name: "পূর্ণরূপ ও সংক্ষিপ্ত রূপ দুটোই দিন", text: "একবার দুটোই লিখুন, যেমন Search Engine Optimization (SEO) বা Know Your Customer (KYC), কারণ রিক্রুটাররা দুইভাবেই খোঁজেন।" },
          { name: "কিওয়ার্ড প্রসঙ্গসহ লিখুন", text: "প্রতিটি দক্ষতা শুধু লম্বা তালিকায় নয়, অভিজ্ঞতা বা প্রজেক্টের এমন বুলেটে দিন যেখানে দেখা যায় আপনি সেটি কীভাবে কাজে লাগিয়েছেন।" },
          { name: "কিওয়ার্ড ঠাসবেন না বা লুকাবেন না", text: "অস্বাভাবিকভাবে শব্দ বারবার লিখবেন না বা সাদা রঙে লুকাবেন না। রিক্রুটাররা সিভি পড়েনও, এতে অসৎ দেখায়।" },
        ],
      },
      {
        heading: "নমুনা: বিজ্ঞপ্তির সাথে সিভি মেলানো",
        example: {
          title: "বিজ্ঞপ্তি → সিভি (চাকরির সিভি সাধারণত ইংরেজিতে)",
          lines: [
            "Circular: \"Requirements: Advanced MS Excel, VAT & tax knowledge, Tally ERP\"",
            "",
            "SKILLS",
            "Advanced MS Excel (pivot tables, VLOOKUP) · VAT and tax returns · Tally ERP",
            "",
            "EXPERIENCE",
            "• Prepared monthly VAT returns and reconciled 300+ invoices in Tally ERP.",
            "• Built an MS Excel pivot-table report that cut month-end closing time by 2 days.",
          ],
        },
        paragraphs: [
          "প্রতিটি প্রয়োজনীয় দক্ষতা একবার দক্ষতার তালিকায় এবং আবার একটি বাস্তব অর্জনে এসেছে। শুধু সত্য দক্ষতা ও সংখ্যাই লিখুন।",
        ],
      },
      {
        heading: "আবেদনের আগে সিভি যাচাই করুন",
        paragraphs: [
          "পিডিএফটি খুলে সব লেখা সিলেক্ট করে একটি সাধারণ নোটে পেস্ট করুন। কোনো অংশ না এলে বা ক্রম এলোমেলো হলে ATS-ও সমস্যায় পড়বে। এআই সিভি বিল্ডার বিডিতে বাংলা সিভি বানালে ডাউনলোডের জানালায় প্রিন্ট বেছে নিয়ে পিডিএফ হিসেবে সেভ করুন, কারণ সাধারণ ডাউনলোডে বাংলা লেখা ছবি হিসেবে থাকে।",
          "এআই সিভি বিল্ডার বিডির এআই ATS চেকার প্রিমিয়ামের অংশ। আপনার সিভির লেখা ATS-এর জন্য কতটা উপযোগী, এটি তার একটি অনুমান দেয়। চাকরির বিজ্ঞপ্তি পেস্ট করলে কোন কিওয়ার্ড বাদ পড়েছে তাও দেখতে পাবেন।",
        ],
      },
    ],
    faqs: [
      { q: "ATS ফ্রেন্ডলি সিভি কী?", a: "যে সিভি সফটওয়্যার ঠিকভাবে পড়তে পারে: এক কলাম, প্রচলিত শিরোনাম, ছবির বদলে আসল লেখা, আর বিজ্ঞপ্তির পদের নাম ও দক্ষতা। মানুষের পক্ষেও এটি পড়া সহজ।" },
      { q: "বাংলাদেশের কোম্পানি কি ATS ব্যবহার করে?", a: "অনেক বহুজাতিক কোম্পানি, বড় দেশি প্রতিষ্ঠান ও অনলাইন জব পোর্টাল আবেদন জমা রাখতে ও বাছাই করতে সফটওয়্যার ব্যবহার করে, আর ছোট প্রতিষ্ঠানগুলো প্রায়ই হাতে সিভি পড়ে। ATS-বান্ধব সিভি দুই ক্ষেত্রেই কাজ করে।" },
      { q: "ছবিসহ সিভি কি ATS পড়তে পারে?", a: "হ্যাঁ। সফটওয়্যার ছবিটি উপেক্ষা করে; জরুরি হলো আপনার লেখা যেন আসল লেখা হয়, ছবির অংশ নয়। বাংলাদেশের বেশিরভাগ চাকরিতে ছবি দেওয়া ঠিক আছে।" },
      { q: "ATS-এর জন্য PDF ভালো নাকি Word?", a: "আধুনিক বেশিরভাগ সিস্টেম লেখাভিত্তিক PDF ও Word দুটোই পড়তে পারে। পোর্টাল যেটা চায় সেটা আপলোড করুন, আর কখনো স্ক্যান করা ছবি দেবেন না।" },
      { q: "অনলাইন আবেদনের সিভি কি ইংরেজিতে হওয়া উচিত?", a: "বেশিরভাগ বেসরকারি ও বহুজাতিক কোম্পানির জন্য হ্যাঁ, কারণ অনেক সিস্টেম ও রিক্রুটার ইংরেজিতে খোঁজেন। নিয়োগকর্তা বা বিজ্ঞপ্তি চাইলে বাংলা ব্যবহার করুন।" },
    ],
    cta: {
      title: "ATS টেমপ্লেট দিয়ে শুরু করুন",
      text: "Modern ATS টেমপ্লেট এই পাতার প্রতিটি নিয়ম মেনে চলে। তথ্য দিন, বিজ্ঞপ্তির সাথে মিলিয়ে বাদ পড়া কিওয়ার্ড দেখে নিন, তারপর সিভি ডাউনলোড করুন।",
      button: "ATS সিভি বানান",
    },
  },
};

export default body;
