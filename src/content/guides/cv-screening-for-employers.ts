import type { GuideBody } from "./types";

// Prices and limits quoted here come from Admin -> Products (screening-25, screening-100) and
// RETENTION_DAYS in the server's screening controller. Update this page when either changes.
const body: GuideBody = {
  en: {
    lead:
      "AI CV screening compares every applicant's CV with one job description and gives each one a score, so an employer knows which CVs to read first. In AI CV Builder BD you paste the job description, upload the CVs you received as PDF or Word files, and get each candidate ranked with a match score out of 100, a short summary, what matches the job and what the CV does not show. You pay per CV: packs start at ৳499 for 25 CVs, with no subscription.",
    sections: [
      {
        heading: "What the CV screening tool gives you",
        bullets: [
          "A match score out of 100 for every CV, so the strongest applicants are at the top of the list.",
          "A two or three line summary of each candidate, written from the CV's own content.",
          "\"Matches\": the requirements from your job description that the CV clearly meets.",
          "\"Not shown\": requirements the CV does not mention, which are good questions for a phone call.",
          "Bulk upload: choose many PDF or Word files at once and they are scored one after another.",
          "One list per vacancy, so you can run separate screenings for each post you are hiring for.",
        ],
      },
      {
        heading: "How to screen CVs with AI",
        steps: [
          { name: "Create a free account", text: "Sign up with your email or Google account. No Premium plan is needed for CV screening." },
          { name: "Buy a screening pack", text: "Open Extras in your dashboard and choose 25 or 100 CVs. Pay from a mobile wallet such as bKash. Each CV you score uses one credit." },
          { name: "Start a screening", text: "Enter the job title and paste the full job description or circular, including the required education, experience and skills." },
          { name: "Upload the CVs", text: "Select the PDF or Word files you received by email, from your job post or from a recruitment agency. You can pick several at once." },
          { name: "Shortlist and read", text: "Open the ranked list, read the summary and gaps for the top candidates, then read their full CVs before you call anyone." },
        ],
      },
      {
        heading: "Price: pay per CV, no subscription",
        paragraphs: [
          "CV screening is sold as one-time packs, so a small company that hires twice a year does not pay a monthly software fee. Prices as of December 2026 are below; the Extras page in your dashboard always shows the current price.",
        ],
        bullets: [
          "25 CVs: ৳499, about ৳20 per CV.",
          "100 CVs: ৳1,499, about ৳15 per CV.",
          "Credits never expire, so unused ones stay for your next vacancy.",
          "If a file can't be read, for example a scanned photo of a CV, the credit is given back automatically.",
          "Pay from a mobile wallet such as bKash.",
        ],
      },
      {
        heading: "Who uses AI CV screening in Bangladesh",
        bullets: [
          "Small and medium businesses that post a job on Facebook or a job portal and receive 200 CVs by email.",
          "HR teams in garments, retail, banks and NGOs who must shortlist quickly for a walk-in or written test.",
          "Recruitment and manpower agencies sorting candidates for several clients at once.",
          "Schools, colleges and coaching centres hiring teachers for many subjects in one round.",
          "Startups with no HR department, where the founder reads every CV at night.",
        ],
      },
      {
        heading: "Example of a screening result",
        example: {
          title: "Sample (fictional candidate)",
          lines: [
            "Accounts Executive · 1 of 42 CVs",
            "",
            "Match score: 82%",
            "Summary: BBA in Accounting with 3 years in accounts payable at a trading",
            "company. Works daily in Tally and Excel and prepares monthly VAT returns.",
            "",
            "Matches: BBA (Accounting) · 3 years of experience · Tally ERP · VAT and TDS",
            "Not shown: ERP experience other than Tally · audit support",
          ],
        },
        paragraphs: [
          "\"Not shown\" does not mean the candidate lacks the skill. It means the CV does not say so, which is exactly what a short phone screening should check.",
        ],
      },
      {
        heading: "Fair and private by design",
        bullets: [
          "The AI is instructed to ignore name, gender, age, religion and other details that are unrelated to the job.",
          "We keep only the candidate's name, the file name, the scores and the notes. The uploaded CV files are not stored after scoring.",
          "Every screening is deleted automatically after 30 days, and you can delete it earlier yourself.",
          "Scores are a starting point, not a hiring decision. A person should read the CVs that are shortlisted, and ideally a few that are not.",
        ],
      },
      {
        heading: "What AI screening cannot do",
        paragraphs: [
          "No screening tool can verify that a CV is true, judge attitude or replace an interview. It reads what candidates wrote and compares it with what you asked for. A strong candidate with a badly written CV can score low, so use the score to decide who to read first, not who to reject without reading.",
          "The quality of the result depends on your job description. \"Need a smart, hard-working person\" gives the AI nothing to compare. List the degree, years of experience, tools and duties you really need, and the ranking becomes much more useful.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is AI CV screening?",
        a: "It is software that reads each applicant's CV and compares it with your job description. AI CV Builder BD gives every CV a match score out of 100, a short summary, the requirements it meets and the ones it does not show, and ranks all candidates from best match down.",
      },
      {
        q: "How much does CV screening cost in Bangladesh?",
        a: "As of December 2026, a pack of 25 CVs costs ৳499 and a pack of 100 CVs costs ৳1,499 in AI CV Builder BD. It is a one-time payment from a mobile wallet such as bKash, with no monthly fee, and credits never expire.",
      },
      {
        q: "Which file types can I upload?",
        a: "PDF and Word files. The tool reads the text inside the file, so a scanned photo of a CV can't be scored; when that happens the credit is returned to you.",
      },
      {
        q: "Can it read CVs written in Bangla?",
        a: "Yes, when the Bangla is typed in Unicode. CVs typed in old Bijoy-style fonts or saved as an image may not be readable, and those credits are returned.",
      },
      {
        q: "Do I need a Premium plan?",
        a: "No. Screening packs are separate from Premium. Any account can buy a pack and start screening.",
      },
      {
        q: "Do you keep my candidates' CVs?",
        a: "No. Only each candidate's name, file name, score and notes are kept, and each screening is deleted automatically after 30 days. You can delete it sooner from the screening page.",
      },
      {
        q: "Should I reject candidates only by their score?",
        a: "No. Use the score to decide the reading order. Always read the CVs you shortlist, and check a few lower-scored ones too, because a good candidate can have a weak CV.",
      },
    ],
    cta: {
      title: "Shortlist your applicants with AI",
      text: "Create a free account, buy a screening pack from ৳499 and rank your candidates against the job.",
      button: "Start screening CVs",
    },
    app: {
      name: "AI CV Screening for Employers – AI CV Builder BD",
      features: [
        "Match score out of 100 for each candidate CV",
        "Candidates ranked against one job description",
        "Summary, matched requirements and gaps per CV",
        "Bulk upload of PDF and Word CVs",
        "Instructed to ignore name, gender, age and religion",
        "CV files not stored; screenings deleted after 30 days",
        "One-time packs paid from a mobile wallet such as bKash",
      ],
      offers: [
        { name: "CV screening: 25 CVs", price: 499 },
        { name: "CV screening: 100 CVs", price: 1499 },
      ],
    },
  },
  bn: {
    lead:
      "এআই সিভি স্ক্রিনিং প্রত্যেক প্রার্থীর সিভি একটি চাকরির বিবরণের সাথে মিলিয়ে স্কোর দেয়, ফলে কোন সিভিগুলো আগে পড়বেন তা নিয়োগদাতা সহজেই ঠিক করতে পারেন। এআই সিভি বিল্ডার বিডিতে চাকরির বিবরণ পেস্ট করুন, পাওয়া সিভিগুলো পিডিএফ বা Word ফাইল হিসেবে আপলোড করুন, আর প্রতিটি প্রার্থীর জন্য ১০০-এর মধ্যে ম্যাচ স্কোর, সংক্ষিপ্ত সারাংশ, চাকরির সাথে কী মিলছে ও সিভিতে কী উল্লেখ নেই তা দেখুন। খরচ সিভি অনুযায়ী: ২৫টি সিভির প্যাক ৪৯৯ টাকা থেকে, কোনো সাবস্ক্রিপশন নেই।",
    sections: [
      {
        heading: "সিভি স্ক্রিনিং টুলে যা পাবেন",
        bullets: [
          "প্রতিটি সিভির জন্য ১০০-এর মধ্যে ম্যাচ স্কোর, ফলে সবচেয়ে যোগ্য আবেদনকারীরা তালিকার ওপরে থাকেন।",
          "সিভির তথ্য থেকে লেখা প্রতিটি প্রার্থীর দুই-তিন লাইনের সারাংশ।",
          "\"মিলেছে\": চাকরির বিবরণের যেসব শর্ত সিভিতে স্পষ্টভাবে আছে।",
          "\"দেখানো হয়নি\": যেসব শর্ত সিভিতে লেখা নেই। ফোনে কথা বলার সময় এগুলোই জিজ্ঞেস করার মতো প্রশ্ন।",
          "একসাথে অনেক পিডিএফ বা Word ফাইল বেছে নিয়ে আপলোড করা যায়, সেগুলো একে একে স্কোর হয়।",
          "প্রতিটি পদের জন্য আলাদা তালিকা, তাই একাধিক পদের নিয়োগ আলাদা করে চালানো যায়।",
        ],
      },
      {
        heading: "এআই দিয়ে কীভাবে সিভি বাছাই করবেন",
        steps: [
          { name: "ফ্রি অ্যাকাউন্ট খুলুন", text: "ইমেইল বা গুগল অ্যাকাউন্ট দিয়ে সাইন আপ করুন। সিভি স্ক্রিনিংয়ের জন্য প্রিমিয়াম প্ল্যান লাগে না।" },
          { name: "স্ক্রিনিং প্যাক কিনুন", text: "ড্যাশবোর্ডের \"এক্সট্রা\" থেকে ২৫ বা ১০০টি সিভির প্যাক বেছে নিন। বিকাশের মতো মোবাইল ওয়ালেট থেকে পেমেন্ট করুন। প্রতিটি সিভি স্কোর করতে একটি ক্রেডিট লাগে।" },
          { name: "স্ক্রিনিং শুরু করুন", text: "পদের নাম লিখুন এবং শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও দক্ষতাসহ পুরো চাকরির বিবরণ বা বিজ্ঞপ্তি পেস্ট করুন।" },
          { name: "সিভি আপলোড করুন", text: "ইমেইলে, চাকরির পোস্টে বা রিক্রুটমেন্ট এজেন্সির কাছ থেকে পাওয়া পিডিএফ বা Word ফাইলগুলো বেছে নিন। একসাথে কয়েকটি বেছে নেওয়া যায়।" },
          { name: "শর্টলিস্ট করে পড়ুন", text: "র‍্যাঙ্ক করা তালিকা খুলুন, ওপরের দিকের প্রার্থীদের সারাংশ ও ঘাটতি দেখুন, তারপর কাউকে ডাকার আগে তাঁদের পুরো সিভি পড়ুন।" },
        ],
      },
      {
        heading: "মূল্য: সিভি অনুযায়ী খরচ, সাবস্ক্রিপশন নেই",
        paragraphs: [
          "সিভি স্ক্রিনিং এককালীন প্যাক হিসেবে বিক্রি হয়, তাই যে ছোট প্রতিষ্ঠান বছরে দুইবার নিয়োগ দেয় তাদের মাসিক সফটওয়্যার ফি দিতে হয় না। নিচের মূল্য ডিসেম্বর ২০২৬ অনুযায়ী; ড্যাশবোর্ডের \"এক্সট্রা\" পাতায় সব সময় বর্তমান মূল্য দেখা যায়।",
        ],
        bullets: [
          "২৫টি সিভি: ৪৯৯ টাকা, প্রতি সিভি প্রায় ২০ টাকা।",
          "১০০টি সিভি: ১,৪৯৯ টাকা, প্রতি সিভি প্রায় ১৫ টাকা।",
          "ক্রেডিটের মেয়াদ শেষ হয় না, তাই অব্যবহৃত ক্রেডিট পরের নিয়োগে কাজে লাগবে।",
          "কোনো ফাইল পড়া না গেলে, যেমন সিভির স্ক্যান করা ছবি, ক্রেডিট নিজে থেকেই ফেরত আসে।",
          "বিকাশের মতো মোবাইল ওয়ালেট থেকে পেমেন্ট করা যায়।",
        ],
      },
      {
        heading: "বাংলাদেশে কারা এআই সিভি স্ক্রিনিং ব্যবহার করেন",
        bullets: [
          "ছোট ও মাঝারি প্রতিষ্ঠান, যারা ফেসবুক বা জব পোর্টালে বিজ্ঞপ্তি দিয়ে ইমেইলে ২০০টি সিভি পায়।",
          "গার্মেন্টস, রিটেইল, ব্যাংক ও এনজিওর এইচআর টিম, যাদের লিখিত পরীক্ষা বা ওয়াক-ইনের আগে দ্রুত শর্টলিস্ট করতে হয়।",
          "রিক্রুটমেন্ট ও ম্যানপাওয়ার এজেন্সি, যারা একসাথে কয়েকটি ক্লায়েন্টের প্রার্থী বাছাই করে।",
          "স্কুল, কলেজ ও কোচিং সেন্টার, যেখানে এক দফায় অনেক বিষয়ের শিক্ষক নিয়োগ হয়।",
          "যেসব স্টার্টআপে এইচআর বিভাগ নেই, প্রতিষ্ঠাতাকেই রাতে বসে সব সিভি পড়তে হয়।",
        ],
      },
      {
        heading: "স্ক্রিনিংয়ের ফলাফলের নমুনা",
        example: {
          title: "নমুনা (কাল্পনিক প্রার্থী)",
          lines: [
            "অ্যাকাউন্টস এক্সিকিউটিভ · ৪২টি সিভির মধ্যে ১ নম্বর",
            "",
            "ম্যাচ স্কোর: ৮২%",
            "সারাংশ: অ্যাকাউন্টিংয়ে বিবিএ, একটি ট্রেডিং কোম্পানিতে অ্যাকাউন্টস পেয়েবলে",
            "৩ বছরের অভিজ্ঞতা। প্রতিদিন Tally ও Excel-এ কাজ করেন, মাসিক ভ্যাট রিটার্ন তৈরি করেন।",
            "",
            "মিলেছে: বিবিএ (অ্যাকাউন্টিং) · ৩ বছরের অভিজ্ঞতা · Tally ERP · ভ্যাট ও টিডিএস",
            "দেখানো হয়নি: Tally ছাড়া অন্য ERP-এর অভিজ্ঞতা · অডিট সাপোর্ট",
          ],
        },
        paragraphs: [
          "\"দেখানো হয়নি\" মানে এই নয় যে প্রার্থীর দক্ষতাটি নেই। এর মানে সিভিতে তা লেখা নেই, আর ছোট একটি ফোন কলে ঠিক এটাই যাচাই করা উচিত।",
        ],
      },
      {
        heading: "ন্যায্যতা ও গোপনীয়তা",
        bullets: [
          "এআইকে নির্দেশ দেওয়া আছে যেন নাম, লিঙ্গ, বয়স, ধর্ম ও চাকরির সাথে সম্পর্কহীন অন্য তথ্য বিবেচনা না করে।",
          "আমরা শুধু প্রার্থীর নাম, ফাইলের নাম, স্কোর ও নোট রাখি। স্কোর করার পর আপলোড করা সিভি ফাইল সংরক্ষণ করা হয় না।",
          "প্রতিটি স্ক্রিনিং ৩০ দিন পর নিজে থেকেই মুছে যায়, চাইলে আপনি আগেও মুছে ফেলতে পারেন।",
          "স্কোর একটি সূচনা, নিয়োগের সিদ্ধান্ত নয়। শর্টলিস্ট হওয়া সিভিগুলো, এবং সম্ভব হলে বাদ পড়া কয়েকটিও, একজন মানুষের পড়া উচিত।",
        ],
      },
      {
        heading: "এআই স্ক্রিনিং যা পারে না",
        paragraphs: [
          "কোনো স্ক্রিনিং টুল সিভির তথ্য সত্যি কি না যাচাই করতে পারে না, মনোভাব বুঝতে পারে না, ইন্টারভিউয়ের বিকল্পও নয়। প্রার্থী যা লিখেছেন তা পড়ে আপনার চাওয়ার সাথে মেলায়। যোগ্য প্রার্থীর সিভি খারাপভাবে লেখা হলে স্কোর কম আসতে পারে, তাই স্কোর দিয়ে ঠিক করুন কার সিভি আগে পড়বেন, না পড়েই কাকে বাদ দেবেন তা নয়।",
          "ফলাফল কতটা ভালো হবে তা নির্ভর করে আপনার চাকরির বিবরণের ওপর। \"স্মার্ট ও পরিশ্রমী লোক চাই\" লিখলে এআইয়ের মেলানোর মতো কিছু থাকে না। সত্যিই যে ডিগ্রি, অভিজ্ঞতার বছর, টুল ও দায়িত্ব দরকার তা লিখুন, তাহলে র‍্যাঙ্কিং অনেক বেশি কাজে লাগবে।",
        ],
      },
    ],
    faqs: [
      {
        q: "এআই সিভি স্ক্রিনিং কী?",
        a: "এটি এমন সফটওয়্যার যা প্রতিটি আবেদনকারীর সিভি পড়ে আপনার চাকরির বিবরণের সাথে মেলায়। এআই সিভি বিল্ডার বিডি প্রতিটি সিভিকে ১০০-এর মধ্যে ম্যাচ স্কোর, সংক্ষিপ্ত সারাংশ, কোন শর্ত মিলছে ও কোনটি উল্লেখ নেই তা দেখায় এবং সব প্রার্থীকে সেরা মিল থেকে ক্রমানুসারে সাজায়।",
      },
      {
        q: "বাংলাদেশে সিভি স্ক্রিনিংয়ের খরচ কত?",
        a: "ডিসেম্বর ২০২৬ অনুযায়ী এআই সিভি বিল্ডার বিডিতে ২৫টি সিভির প্যাক ৪৯৯ টাকা এবং ১০০টি সিভির প্যাক ১,৪৯৯ টাকা। বিকাশের মতো মোবাইল ওয়ালেট থেকে এককালীন পেমেন্ট, কোনো মাসিক ফি নেই, আর ক্রেডিটের মেয়াদ শেষ হয় না।",
      },
      {
        q: "কোন ধরনের ফাইল আপলোড করা যায়?",
        a: "পিডিএফ ও Word ফাইল। টুলটি ফাইলের ভেতরের লেখা পড়ে, তাই সিভির স্ক্যান করা ছবি স্কোর করা যায় না; সে ক্ষেত্রে ক্রেডিট ফেরত দেওয়া হয়।",
      },
      {
        q: "বাংলায় লেখা সিভি কি পড়তে পারে?",
        a: "হ্যাঁ, যদি বাংলা ইউনিকোডে টাইপ করা থাকে। পুরোনো বিজয় ধাঁচের ফন্টে লেখা বা ছবি হিসেবে সেভ করা সিভি পড়া নাও যেতে পারে, তখন সেই ক্রেডিট ফেরত আসে।",
      },
      {
        q: "প্রিমিয়াম প্ল্যান কি লাগবে?",
        a: "না। স্ক্রিনিং প্যাক প্রিমিয়াম থেকে আলাদা। যেকোনো অ্যাকাউন্ট থেকে প্যাক কিনে স্ক্রিনিং শুরু করা যায়।",
      },
      {
        q: "আপনারা কি প্রার্থীদের সিভি রেখে দেন?",
        a: "না। শুধু প্রতিটি প্রার্থীর নাম, ফাইলের নাম, স্কোর ও নোট রাখা হয়, আর প্রতিটি স্ক্রিনিং ৩০ দিন পর নিজে থেকেই মুছে যায়। স্ক্রিনিং পাতা থেকে আপনি আগেও মুছে ফেলতে পারেন।",
      },
      {
        q: "শুধু স্কোর দেখেই কি প্রার্থী বাদ দেওয়া উচিত?",
        a: "না। স্কোর দিয়ে ঠিক করুন কোন সিভি আগে পড়বেন। শর্টলিস্ট করা সিভিগুলো অবশ্যই পড়ুন, কম স্কোরের কয়েকটিও দেখুন, কারণ ভালো প্রার্থীর সিভিও দুর্বল হতে পারে।",
      },
    ],
    cta: {
      title: "এআই দিয়ে আবেদনকারীদের শর্টলিস্ট করুন",
      text: "ফ্রি অ্যাকাউন্ট খুলুন, ৪৯৯ টাকা থেকে স্ক্রিনিং প্যাক কিনুন এবং চাকরির সাথে মিলিয়ে প্রার্থীদের র‍্যাঙ্ক করুন।",
      button: "সিভি স্ক্রিনিং শুরু করুন",
    },
    app: {
      name: "নিয়োগদাতাদের জন্য এআই সিভি স্ক্রিনিং – এআই সিভি বিল্ডার বিডি",
      features: [
        "প্রতিটি প্রার্থীর সিভির জন্য ১০০-এর মধ্যে ম্যাচ স্কোর",
        "একটি চাকরির বিবরণের সাথে মিলিয়ে প্রার্থীদের র‍্যাঙ্কিং",
        "প্রতিটি সিভির সারাংশ, মিল ও ঘাটতি",
        "একসাথে অনেক পিডিএফ ও Word সিভি আপলোড",
        "নাম, লিঙ্গ, বয়স ও ধর্ম বিবেচনা না করার নির্দেশ",
        "সিভি ফাইল সংরক্ষণ হয় না; ৩০ দিন পর স্ক্রিনিং মুছে যায়",
        "এককালীন প্যাক, পেমেন্ট বিকাশের মতো মোবাইল ওয়ালেট থেকে",
      ],
      offers: [
        { name: "সিভি স্ক্রিনিং: ২৫টি সিভি", price: 499 },
        { name: "সিভি স্ক্রিনিং: ১০০টি সিভি", price: 1499 },
      ],
    },
  },
};

export default body;
