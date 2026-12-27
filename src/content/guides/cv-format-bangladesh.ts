import type { GuideBody } from "./types";

const body: GuideBody = {
  en: {
    lead:
      "The standard CV format in Bangladesh fits on 1–2 pages and follows this order: contact details and photo, career objective or summary, work experience, education (newest first, with GPA/CGPA), training and skills, languages, personal details, and references. If a job circular asks for its own format, use that one instead.",
    sections: [
      {
        heading: "The standard section order",
        paragraphs: [
          "Most private companies, NGOs and banks in Bangladesh read CVs from top to bottom in a few seconds. Put what proves you can do the job first, and personal details near the end.",
        ],
        steps: [
          { name: "Header", text: "Full name, mobile number, a professional email, district/city, and a LinkedIn link if you have one. A passport-size photo is common in Bangladesh, so add one unless the employer says not to." },
          { name: "Career objective or summary", text: "Two or three sentences about the role you want and what you bring. Freshers write an objective; experienced candidates write a summary of results." },
          { name: "Work experience", text: "Newest job first: designation, organisation, location, month and year, then 3–5 bullet points that start with an action verb and show results." },
          { name: "Educational qualification", text: "Newest first: Masters, Honours/Bachelor, HSC, SSC. Give the institution, board or university, passing year and GPA/CGPA with its scale, for example CGPA 3.45 out of 4.00." },
          { name: "Training and certifications", text: "Course name, institute, duration and year. Include relevant online certificates." },
          { name: "Skills and languages", text: "Job-related skills first (for example Tally, MS Excel, AutoCAD), then soft skills. Rate Bangla and English honestly." },
          { name: "Personal details", text: "Father's and mother's name, date of birth, nationality, religion, marital status, permanent address and NID are common in Bangladesh but optional. Only include what the employer needs." },
          { name: "References", text: "Two non-relative references with designation, organisation, phone and email, or write that references are available on request." },
        ],
      },
      {
        heading: "Which CV format is best in Bangladesh?",
        paragraphs: [
          "For almost every job in Bangladesh the best CV format is the reverse-chronological one: your newest job or degree first, older ones below it. Recruiters are used to it, and online application systems can read it. What changes from one applicant to the next is which section goes on top.",
        ],
        bullets: [
          "Fresh graduate: education first, then projects, internship, training and skills. One page.",
          "Experienced professional: a short summary and work experience first, education after it. Two pages at most.",
          "Government job: use the form or format given in the circular. If it also asks for a CV or biodata, keep the full personal details section.",
          "Bank, NGO and multinational jobs: the standard order above, in English, with results in numbers where you have true ones.",
          "Garments, driver, security and other skilled work: a one-page CV or biodata with experience, skills, training and personal details.",
          "Changing career: start with a skills section that matches the new role, then your work history.",
        ],
      },
      {
        heading: "Length, layout and file format",
        bullets: [
          "Freshers: 1 page. Experienced candidates: 2 pages at most, unless the job asks for a detailed CV.",
          "Use one clean font (Arial, Calibri or similar) at 10–12 pt, with clear headings and plenty of white space.",
          "Send a PDF named like Rahim_Uddin_CV.pdf so the layout does not break on the recruiter's computer.",
          "Avoid tables, text boxes and images of text in the main body. Online application systems (ATS) often cannot read them.",
          "Write dates the same way everywhere, for example Jan 2024 – Present.",
        ],
      },
      {
        heading: "Example: a fresher CV header and objective",
        example: {
          title: "Sample",
          lines: [
            "MD. RAHIM UDDIN",
            "Mirpur, Dhaka · 01XXXXXXXXX · rahim.uddin@email.com",
            "",
            "CAREER OBJECTIVE",
            "BBA (Accounting) graduate from the University of Dhaka seeking a Junior Accountant",
            "role. Skilled in Tally ERP and MS Excel, with 6 months of internship experience in",
            "accounts payable. Keen to support accurate monthly closing and VAT reporting.",
          ],
        },
        paragraphs: [
          "Notice that the objective names the target role, a real qualification and real skills. Avoid generic lines such as \"hard-working person looking for a challenging position\": they tell the recruiter nothing.",
        ],
      },
      {
        heading: "Standard CV, smart CV and biodata: what is the difference?",
        paragraphs: [
          "These three names are used loosely in Bangladesh, and a job circular will often use them for the same document. In practice they mean this:",
        ],
        bullets: [
          "Standard CV: the section order on this page, on 1–2 pages with plain headings. It is the safe choice for private companies, banks, NGOs and online applications.",
          "Smart CV: an everyday name for a modern, clean design, usually one page with a coloured header or a side column. It has the same sections as a standard CV. Use one only if it stays easy to read and the text can still be selected in the PDF. Skip skill bars and star ratings: they do not tell a recruiter what you can actually do.",
          "Biodata: a shorter, form-style page that leads with personal details. Some government, factory and local office jobs still ask for it.",
          "If the circular names one of these, send that one. If it only says \"CV\", send the standard format.",
        ],
      },
      {
        heading: "CV format checklist for 2026",
        paragraphs: [
          "The sections of a Bangladeshi CV have not changed, but many applications are now sent by email or through a job portal, and may first be opened on a phone. Before you send your CV, check these points:",
        ],
        bullets: [
          "The PDF is text-based: you can select and copy the words. A scan or a photo of a printed CV cannot be searched or read by an application system. In AI CV Builder BD, the downloaded PDF of an English CV has selectable text. For a Bangla CV, choose Print in the download window and save as PDF.",
          "The file is named with your own name, for example Rahim_Uddin_CV.pdf, and is small enough to email or upload. Many portals set a size limit.",
          "It reads well on a phone: one main column, 10–12 pt text and no pale grey print.",
          "Your mobile number and email are current, and the email address uses your name.",
          "The job title and skills use the same words as the circular you are applying to.",
          "Links open correctly: LinkedIn, and a portfolio or GitHub link for IT and design jobs.",
          "The newest items come first, and there are no unexplained gaps in the dates.",
          "The photo is recent and formal, on a plain background.",
        ],
      },
      {
        heading: "Mistakes that get CVs rejected",
        bullets: [
          "Spelling mistakes in your name, email or the company name.",
          "An unprofessional email address, or a phone number that is switched off.",
          "Copy-pasting the same CV for every job. Match your skills and objective to each circular.",
          "Listing duties instead of results. \"Handled customers\" is weaker than \"Resolved 40+ customer queries per day\". Only use numbers that are true.",
          "A CV longer than needed, with a full family history and unrelated hobbies.",
        ],
      },
    ],
    faqs: [
      { q: "What is the best CV format in Bangladesh?", a: "The reverse-chronological format: newest experience and education first, on 1–2 pages, saved as a text-based PDF. Freshers put education on top; experienced candidates put work experience on top. If the circular gives its own format, that one is always the best choice." },
      { q: "What is the correct CV format for a job in Bangladesh?", a: "Contact details and photo, career objective or summary, work experience, education with GPA/CGPA, training, skills, languages, personal details and references, in that order, on 1–2 pages. Follow the circular's format if it gives one." },
      { q: "Should I put a photo on my CV in Bangladesh?", a: "Yes, a recent passport-size photo with a plain background is common and usually expected for local jobs. Leave it out for international or remote roles that ask for photo-free CVs." },
      { q: "Do I need to add my father's name, religion or NID?", a: "They are common in Bangladeshi CVs but optional. Government jobs often require them in the application form itself. For private jobs, include only what the employer asks for." },
      { q: "Should education or experience come first?", a: "If you have relevant work experience, put experience first. Freshers should put education first, because it is their strongest section." },
      { q: "Can I write my CV in Bangla?", a: "Yes, if the employer accepts Bangla. Many government and local jobs do. Most private companies and multinationals expect English, so keep an English version ready too." },
      { q: "What is a smart CV format?", a: "\"Smart CV\" is an informal name for a modern, clean CV design, usually one page with a clear header. It has the same sections as a standard CV. Choose a design that stays easy to read and keeps the text selectable in the PDF." },
      { q: "Is the CV format different in 2026?", a: "The sections are the same. What matters more now is that the CV is a text-based PDF, reads well on a phone and uses the wording of the job circular, because many applications are submitted online." },
      { q: "Is a CV the same as a resume in Bangladesh?", a: "In Bangladeshi job circulars the two words usually mean the same document. Strictly, a resume is a 1–2 page summary, while a CV can be longer and more detailed, as in academic applications. Send whichever the circular asks for." },
    ],
    cta: {
      title: "Make your CV in this format",
      text: "AI CV Builder BD already uses this structure. Fill in the form in Bangla or English, let the AI polish your objective, and download a PDF.",
      button: "Create my CV free",
    },
  },
  bn: {
    lead:
      "বাংলাদেশে স্ট্যান্ডার্ড সিভি ফরমেট ১–২ পৃষ্ঠার হয় এবং এই ক্রমে সাজানো থাকে: যোগাযোগের তথ্য ও ছবি, ক্যারিয়ার অবজেক্টিভ বা সারসংক্ষেপ, কাজের অভিজ্ঞতা, শিক্ষাগত যোগ্যতা (সর্বশেষটি আগে, GPA/CGPA সহ), ট্রেনিং ও দক্ষতা, ভাষা, ব্যক্তিগত তথ্য এবং রেফারেন্স। চাকরির বিজ্ঞপ্তিতে নির্দিষ্ট ফরমেট চাওয়া থাকলে সেটিই অনুসরণ করুন।",
    sections: [
      {
        heading: "সিভির অংশগুলো কোন ক্রমে সাজাবেন",
        paragraphs: [
          "বেসরকারি প্রতিষ্ঠান, এনজিও বা ব্যাংকের নিয়োগকর্তারা একটি সিভি কয়েক সেকেন্ডে উপর থেকে নিচে দেখেন। তাই আপনি কাজটি পারবেন, তার প্রমাণ উপরে রাখুন। ব্যক্তিগত তথ্য রাখুন শেষের দিকে।",
        ],
        steps: [
          { name: "হেডার", text: "পুরো নাম, মোবাইল নম্বর, পেশাদার ইমেইল, জেলা/শহর এবং থাকলে লিংকডইন লিংক। বাংলাদেশে পাসপোর্ট সাইজের ছবি দেওয়া প্রচলিত; নিয়োগকর্তা নিষেধ না করলে ছবি দিন।" },
          { name: "ক্যারিয়ার অবজেক্টিভ বা সারসংক্ষেপ", text: "দুই-তিন বাক্যে লিখুন আপনি কোন পদ চান এবং কী অবদান রাখতে পারবেন। ফ্রেশাররা অবজেক্টিভ লিখবেন, অভিজ্ঞরা লিখবেন অর্জনের সারসংক্ষেপ।" },
          { name: "কাজের অভিজ্ঞতা", text: "সর্বশেষ চাকরি আগে: পদবি, প্রতিষ্ঠান, স্থান, মাস ও বছর। এরপর অ্যাকশন ভার্ব দিয়ে শুরু করা ৩–৫টি বুলেট, যেখানে কাজের ফলাফল দেখা যায়।" },
          { name: "শিক্ষাগত যোগ্যতা", text: "সর্বশেষটি আগে: মাস্টার্স, অনার্স/স্নাতক, এইচএসসি, এসএসসি। প্রতিষ্ঠান, বোর্ড বা বিশ্ববিদ্যালয়, পাসের সাল এবং স্কেলসহ GPA/CGPA লিখুন, যেমন CGPA 3.45 (৪.০০ এর মধ্যে)।" },
          { name: "ট্রেনিং ও সার্টিফিকেশন", text: "কোর্সের নাম, প্রতিষ্ঠান, মেয়াদ ও সাল। প্রাসঙ্গিক অনলাইন সার্টিফিকেটও যোগ করুন।" },
          { name: "দক্ষতা ও ভাষা", text: "আগে চাকরি-সংশ্লিষ্ট দক্ষতা (যেমন Tally, MS Excel, AutoCAD), পরে সফট স্কিল। বাংলা ও ইংরেজির দক্ষতা সৎভাবে লিখুন।" },
          { name: "ব্যক্তিগত তথ্য", text: "পিতা ও মাতার নাম, জন্ম তারিখ, জাতীয়তা, ধর্ম, বৈবাহিক অবস্থা, স্থায়ী ঠিকানা ও এনআইডি বাংলাদেশে প্রচলিত, তবে বাধ্যতামূলক নয়। নিয়োগকর্তার যা দরকার, শুধু সেটুকুই দিন।" },
          { name: "রেফারেন্স", text: "আত্মীয় নন এমন দুজন রেফারেন্স: পদবি, প্রতিষ্ঠান, ফোন ও ইমেইলসহ। অথবা লিখুন: চাহিদা অনুযায়ী রেফারেন্স দেওয়া হবে।" },
        ],
      },
      {
        heading: "বাংলাদেশে কোন সিভি ফরমেট সবচেয়ে ভালো?",
        paragraphs: [
          "বাংলাদেশের প্রায় সব চাকরির জন্য সবচেয়ে ভালো হলো রিভার্স-ক্রোনোলজিক্যাল ফরমেট: সর্বশেষ চাকরি বা ডিগ্রি সবার আগে, পুরোনোগুলো তার নিচে। নিয়োগকর্তারা এই ফরমেটে অভ্যস্ত, আর অনলাইন আবেদন সিস্টেমও এটি পড়তে পারে। আবেদনকারীভেদে শুধু বদলায় কোন অংশটি সবার উপরে থাকবে।",
        ],
        bullets: [
          "ফ্রেশ গ্র্যাজুয়েট: আগে শিক্ষাগত যোগ্যতা, তারপর প্রজেক্ট, ইন্টার্নশিপ, ট্রেনিং ও দক্ষতা। এক পৃষ্ঠা।",
          "অভিজ্ঞ পেশাজীবী: আগে ছোট সারসংক্ষেপ ও কাজের অভিজ্ঞতা, তারপর শিক্ষাগত যোগ্যতা। সর্বোচ্চ দুই পৃষ্ঠা।",
          "সরকারি চাকরি: বিজ্ঞপ্তিতে দেওয়া ফরম বা ফরমেট ব্যবহার করুন। সঙ্গে সিভি বা বায়োডাটা চাইলে ব্যক্তিগত তথ্যের পুরো অংশ রাখুন।",
          "ব্যাংক, এনজিও ও বহুজাতিক প্রতিষ্ঠান: উপরের স্ট্যান্ডার্ড ক্রম, ইংরেজিতে, আর সত্য সংখ্যা থাকলে ফলাফল সংখ্যায় লিখুন।",
          "গার্মেন্টস, ড্রাইভার, সিকিউরিটি ও অন্যান্য দক্ষতাভিত্তিক কাজ: অভিজ্ঞতা, দক্ষতা, ট্রেনিং ও ব্যক্তিগত তথ্যসহ এক পৃষ্ঠার সিভি বা বায়োডাটা।",
          "পেশা বদলাচ্ছেন: নতুন পদের সঙ্গে মেলে এমন দক্ষতার অংশ আগে দিন, তারপর কাজের ইতিহাস।",
        ],
      },
      {
        heading: "দৈর্ঘ্য, ডিজাইন ও ফাইল ফরমেট",
        bullets: [
          "ফ্রেশার: ১ পৃষ্ঠা। অভিজ্ঞ: সর্বোচ্চ ২ পৃষ্ঠা, যদি না বিস্তারিত সিভি চাওয়া হয়।",
          "একটি পরিষ্কার ফন্ট (Arial, Calibri বা এ ধরনের) ১০–১২ পয়েন্টে ব্যবহার করুন। শিরোনাম স্পষ্ট রাখুন, যথেষ্ট ফাঁকা জায়গা রাখুন।",
          "Rahim_Uddin_CV.pdf এর মতো নাম দিয়ে PDF পাঠান, যাতে নিয়োগকর্তার কম্পিউটারে ডিজাইন না ভাঙে।",
          "মূল অংশে টেবিল, টেক্সট বক্স বা ছবির ভেতরে লেখা এড়িয়ে চলুন। অনলাইন আবেদন সিস্টেম (ATS) প্রায়ই এগুলো পড়তে পারে না।",
          "সব জায়গায় তারিখ একইভাবে লিখুন, যেমন জানুয়ারি ২০২৪ – বর্তমান।",
        ],
      },
      {
        heading: "নমুনা: ফ্রেশারের সিভির হেডার ও অবজেক্টিভ",
        example: {
          title: "নমুনা",
          lines: [
            "মোঃ রহিম উদ্দিন",
            "মিরপুর, ঢাকা · ০১XXXXXXXXX · rahim.uddin@email.com",
            "",
            "ক্যারিয়ার অবজেক্টিভ",
            "ঢাকা বিশ্ববিদ্যালয় থেকে বিবিএ (অ্যাকাউন্টিং) সম্পন্ন করে জুনিয়র অ্যাকাউন্ট্যান্ট পদে",
            "কাজ করতে চাই। Tally ERP ও MS Excel-এ দক্ষ, অ্যাকাউন্টস পেয়েবলে ৬ মাসের ইন্টার্নশিপ",
            "অভিজ্ঞতা আছে। নির্ভুল মাসিক হিসাব ও ভ্যাট রিপোর্টিংয়ে অবদান রাখতে আগ্রহী।",
          ],
        },
        paragraphs: [
          "লক্ষ করুন, অবজেক্টিভে নির্দিষ্ট পদ, সত্যিকারের যোগ্যতা ও দক্ষতার কথা আছে। \"পরিশ্রমী, চ্যালেঞ্জিং পদ খুঁজছি\" ধরনের সাধারণ লাইন এড়িয়ে চলুন; এগুলো নিয়োগকর্তাকে কিছুই জানায় না।",
        ],
      },
      {
        heading: "স্ট্যান্ডার্ড সিভি, স্মার্ট সিভি ও বায়োডাটা: পার্থক্য কী?",
        paragraphs: [
          "বাংলাদেশে এই তিনটি নাম প্রায়ই একই অর্থে ব্যবহার হয়, চাকরির বিজ্ঞপ্তিতেও। বাস্তবে এগুলো বলতে যা বোঝায়:",
        ],
        bullets: [
          "স্ট্যান্ডার্ড সিভি: এই পাতায় দেখানো ক্রমে, ১–২ পৃষ্ঠায়, সাধারণ শিরোনামসহ। বেসরকারি প্রতিষ্ঠান, ব্যাংক, এনজিও ও অনলাইন আবেদনের জন্য এটিই নিরাপদ।",
          "স্মার্ট সিভি: আধুনিক, পরিচ্ছন্ন ডিজাইনের সিভির প্রচলিত নাম; সাধারণত এক পৃষ্ঠার, রঙিন হেডার বা পাশে একটি কলাম থাকে। অংশগুলো স্ট্যান্ডার্ড সিভির মতোই। সহজে পড়া গেলে এবং পিডিএফে লেখা সিলেক্ট করা গেলে তবেই ব্যবহার করুন। দক্ষতার জন্য বার বা স্টার রেটিং দেবেন না; এগুলো দেখে নিয়োগকর্তা বুঝতে পারেন না আপনি আসলে কী পারেন।",
          "বায়োডাটা: ছোট, ফরমের মতো এক পাতা, যেখানে ব্যক্তিগত তথ্য আগে থাকে। কিছু সরকারি, কারখানা ও স্থানীয় অফিসের চাকরিতে এখনো এটি চাওয়া হয়।",
          "বিজ্ঞপ্তিতে যেটির নাম আছে, সেটিই পাঠান। শুধু \"সিভি\" লেখা থাকলে স্ট্যান্ডার্ড ফরমেট পাঠান।",
        ],
      },
      {
        heading: "২০২৬ সালের সিভি ফরমেট চেকলিস্ট",
        paragraphs: [
          "বাংলাদেশি সিভির অংশগুলো বদলায়নি। তবে এখন অনেক আবেদন ইমেইলে বা জব পোর্টালে পাঠানো হয়, আর সিভি প্রথমে মোবাইলেই খোলা হতে পারে। তাই পাঠানোর আগে এগুলো মিলিয়ে নিন:",
        ],
        bullets: [
          "পিডিএফটি টেক্সট-ভিত্তিক, অর্থাৎ লেখা সিলেক্ট ও কপি করা যায়। স্ক্যান করা বা ছাপানো সিভির ছবি সার্চ করা যায় না, আবেদন সিস্টেমও পড়তে পারে না। এআই সিভি বিল্ডার বিডিতে ইংরেজি সিভির ডাউনলোড করা পিডিএফে লেখা সিলেক্ট করা যায়। বাংলা সিভির জন্য ডাউনলোডের জানালায় প্রিন্ট বেছে নিয়ে পিডিএফ হিসেবে সেভ করুন।",
          "ফাইলের নাম আপনার নামে, যেমন Rahim_Uddin_CV.pdf, আর ফাইল এত ছোট যে ইমেইল বা আপলোড করা যায়। অনেক পোর্টালে ফাইলের আকারের সীমা থাকে।",
          "মোবাইলে সহজে পড়া যায়: একটি মূল কলাম, ১০–১২ পয়েন্টের লেখা, হালকা ধূসর রঙের লেখা নয়।",
          "মোবাইল নম্বর ও ইমেইল সচল, আর ইমেইল ঠিকানায় আপনার নাম আছে।",
          "পদের নাম ও দক্ষতা সেই শব্দেই লেখা, যেভাবে বিজ্ঞপ্তিতে আছে।",
          "লিংকগুলো ঠিকমতো খোলে: লিংকডইন, আর আইটি ও ডিজাইনের চাকরিতে পোর্টফোলিও বা GitHub।",
          "সর্বশেষ তথ্য সবার আগে, আর তারিখে ব্যাখ্যাহীন ফাঁক নেই।",
          "ছবি সাম্প্রতিক ও ফরমাল, সাদামাটা ব্যাকগ্রাউন্ডে তোলা।",
        ],
      },
      {
        heading: "যে ভুলগুলোর কারণে সিভি বাদ পড়ে",
        bullets: [
          "নিজের নাম, ইমেইল বা প্রতিষ্ঠানের নামে বানান ভুল।",
          "অপেশাদার ইমেইল ঠিকানা বা বন্ধ থাকা ফোন নম্বর।",
          "সব চাকরিতে একই সিভি পাঠানো। প্রতিটি বিজ্ঞপ্তি অনুযায়ী দক্ষতা ও অবজেক্টিভ মিলিয়ে নিন।",
          "ফলাফলের বদলে শুধু দায়িত্বের তালিকা। \"গ্রাহক সামলেছি\" এর চেয়ে \"দৈনিক ৪০+ গ্রাহকের সমস্যা সমাধান করেছি\" অনেক শক্তিশালী। তবে শুধু সত্য সংখ্যা ব্যবহার করুন।",
          "অপ্রয়োজনীয় দীর্ঘ সিভি: পুরো পারিবারিক ইতিহাস ও অপ্রাসঙ্গিক শখ।",
        ],
      },
    ],
    faqs: [
      { q: "বাংলাদেশে সবচেয়ে ভালো সিভি ফরমেট কোনটি?", a: "রিভার্স-ক্রোনোলজিক্যাল ফরমেট: সর্বশেষ অভিজ্ঞতা ও শিক্ষা আগে, ১–২ পৃষ্ঠায়, টেক্সট-ভিত্তিক পিডিএফ হিসেবে। ফ্রেশাররা শিক্ষাগত যোগ্যতা উপরে দেবেন, অভিজ্ঞরা কাজের অভিজ্ঞতা। বিজ্ঞপ্তিতে নিজস্ব ফরমেট থাকলে সেটিই সবচেয়ে ভালো।" },
      { q: "বাংলাদেশে চাকরির জন্য সঠিক সিভি ফরমেট কোনটি?", a: "যোগাযোগের তথ্য ও ছবি, ক্যারিয়ার অবজেক্টিভ বা সারসংক্ষেপ, কাজের অভিজ্ঞতা, GPA/CGPA সহ শিক্ষাগত যোগ্যতা, ট্রেনিং, দক্ষতা, ভাষা, ব্যক্তিগত তথ্য ও রেফারেন্স, এই ক্রমে ১–২ পৃষ্ঠায়। বিজ্ঞপ্তিতে নির্দিষ্ট ফরমেট থাকলে সেটি মানুন।" },
      { q: "সিভিতে কি ছবি দিতে হবে?", a: "হ্যাঁ, দেশের চাকরির জন্য সাধারণ ব্যাকগ্রাউন্ডে সাম্প্রতিক পাসপোর্ট সাইজের ছবি দেওয়া প্রচলিত। আন্তর্জাতিক বা রিমোট চাকরিতে ছবি ছাড়া সিভি চাইলে ছবি দেবেন না।" },
      { q: "পিতার নাম, ধর্ম বা এনআইডি কি দিতে হয়?", a: "বাংলাদেশি সিভিতে এগুলো প্রচলিত, তবে বাধ্যতামূলক নয়। সরকারি চাকরিতে সাধারণত আবেদন ফরমেই এগুলো চাওয়া হয়। বেসরকারি চাকরিতে নিয়োগকর্তা যা চান, শুধু তা-ই দিন।" },
      { q: "আগে শিক্ষাগত যোগ্যতা নাকি অভিজ্ঞতা?", a: "প্রাসঙ্গিক কাজের অভিজ্ঞতা থাকলে অভিজ্ঞতা আগে দিন। ফ্রেশাররা শিক্ষাগত যোগ্যতা আগে দেবেন, কারণ সেটিই তাদের সবচেয়ে শক্তিশালী অংশ।" },
      { q: "বাংলায় কি সিভি লেখা যায়?", a: "হ্যাঁ, নিয়োগকর্তা বাংলা গ্রহণ করলে লেখা যায়, অনেক সরকারি ও দেশীয় চাকরিতে যায়। বেশিরভাগ বেসরকারি ও বহুজাতিক প্রতিষ্ঠান ইংরেজি চায়, তাই একটি ইংরেজি কপিও তৈরি রাখুন।" },
      { q: "স্মার্ট সিভি ফরমেট কী?", a: "\"স্মার্ট সিভি\" হলো আধুনিক, পরিচ্ছন্ন ডিজাইনের সিভির প্রচলিত নাম; সাধারণত এক পৃষ্ঠার এবং স্পষ্ট হেডারসহ। এর অংশগুলো স্ট্যান্ডার্ড সিভির মতোই। এমন ডিজাইন বেছে নিন যা সহজে পড়া যায় এবং পিডিএফে লেখা সিলেক্ট করা যায়।" },
      { q: "২০২৬ সালে কি সিভি ফরমেট বদলেছে?", a: "অংশগুলো একই আছে। এখন বেশি গুরুত্বপূর্ণ হলো সিভি যেন টেক্সট-ভিত্তিক পিডিএফ হয়, মোবাইলে সহজে পড়া যায় এবং বিজ্ঞপ্তির শব্দ ব্যবহার করে, কারণ অনেক আবেদন অনলাইনে জমা হয়।" },
      { q: "বাংলাদেশে সিভি আর রিজিউমি কি একই?", a: "বাংলাদেশের চাকরির বিজ্ঞপ্তিতে দুটি শব্দ সাধারণত একই ডকুমেন্ট বোঝায়। সঠিক অর্থে রিজিউমি ১–২ পৃষ্ঠার সারসংক্ষেপ, আর সিভি আরও দীর্ঘ ও বিস্তারিত হতে পারে, যেমন একাডেমিক আবেদনে। বিজ্ঞপ্তিতে যেটি চাওয়া হয়েছে, সেটিই পাঠান।" },
    ],
    cta: {
      title: "এই ফরমেটে নিজের সিভি তৈরি করুন",
      text: "এআই সিভি বিল্ডার বিডিতে এই কাঠামো আগে থেকেই সাজানো আছে। বাংলা বা ইংরেজিতে ফর্ম পূরণ করুন, এআই দিয়ে অবজেক্টিভ সুন্দর করুন, তারপর পিডিএফ ডাউনলোড করুন।",
      button: "ফ্রি সিভি তৈরি করুন",
    },
  },
};

export default body;
