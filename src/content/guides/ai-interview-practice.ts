import type { GuideBody } from "./types";

// The pack price and size come from Admin -> Products (ai-pack-viva). Update this page when it changes.
const body: GuideBody = {
  en: {
    lead:
      "AI interview practice gives you the questions you are most likely to be asked for one job, with model answers built from your own CV, and then marks the answers you write. In AI CV Builder BD you choose the interview type, including a viva board for government, bank and BCS jobs, type your answer the way you would say it, and get a score out of 10, what worked, how to improve it and the follow-up question an interviewer would ask next.",
    sections: [
      {
        heading: "What you get from the AI interview coach",
        bullets: [
          "A set of likely questions for the exact job title or circular you enter.",
          "Why interviewers ask each question, with tips on what a good answer covers.",
          "A model answer for each question. The AI is told to use only the facts in your CV.",
          "Feedback on your own answer: a score out of 10, what worked and how to improve.",
          "A stronger version of your answer to compare with, plus the likely follow-up question.",
          "\"Before the interview\" tips for that job, in English or Bangla.",
        ],
      },
      {
        heading: "Interview types you can practise",
        bullets: [
          "Mixed: the blend of personal, role and situation questions most private-sector interviews use.",
          "Behavioural (STAR): \"Tell us about a time when…\" questions answered with situation, task, action and result.",
          "Technical or role-specific: questions on the tools, subjects and duties in the job post.",
          "HR round: salary expectation, notice period, why you are leaving and why this company.",
          "Viva board: the formal board style of government, bank and BCS vivas, where answers are short and precise.",
        ],
      },
      {
        heading: "How to do a mock interview with AI",
        steps: [
          { name: "Choose the job", text: "Enter the job title you are interviewing for, or paste the full circular so the questions match its requirements." },
          { name: "Select your CV", text: "Pick the CV you applied with. The model answers then use your real degree, employers and projects instead of general advice." },
          { name: "Pick the interview type", text: "Choose mixed, behavioural, technical, HR or viva board, and how many questions you want." },
          { name: "Answer in your own words", text: "Type each answer the way you would say it in the room. Do this before you open the model answer." },
          { name: "Read the feedback and try again", text: "Check your score, fix the weak points and answer once more. Then practise the follow-up question." },
        ],
      },
      {
        heading: "Example of answer feedback",
        example: {
          title: "Sample (fictional candidate)",
          lines: [
            "Question: Why should we hire you for this Junior Officer post?",
            "",
            "Your answer: I am hard-working and a quick learner. I will give my best.",
            "",
            "Score: 4/10",
            "What worked: Polite and confident tone.",
            "How to improve: Give one piece of evidence. Mention your internship in",
            "accounts payable and the Tally work from your CV, then link it to this post.",
            "Likely follow-up: What did you find most difficult during your internship?",
          ],
        },
        paragraphs: [
          "Most weak answers fail in the same way: a claim with no evidence. The coach pushes you to add the example, which is also what a real board will ask for.",
        ],
      },
      {
        heading: "Viva preparation for government, bank and BCS jobs",
        paragraphs: [
          "A viva board is different from a private-sector interview. Board members ask short, direct questions about your subject, your district, your thesis or project, current affairs and why you want the service. They expect short, correct answers and an honest \"Sorry sir, I don't know\" when you do not know.",
          "The viva board mode practises that style on the topics your CV opens up, because boards usually start from what you wrote: your subject, university, home district and previous job. It does not replace reading the newspaper and your own subject, and no tool can predict the exact questions a board will ask.",
        ],
      },
      {
        heading: "Price: free to try, a pack for serious practice",
        paragraphs: [
          "The interview coach works on every plan. Each set of questions and each piece of feedback uses one AI request, and the Free plan includes a small number of AI requests each month, enough to try it before an interview.",
          "For a full week of practice before a viva or final interview, the Viva & interview practice pack adds 50 AI requests for 30 days for ৳149 (price as of December 2026, paid once from a mobile wallet such as bKash). Premium includes a larger monthly AI allowance together with the ATS checker and cover letters.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is AI interview practice free?",
        a: "You can try it on the Free plan, which includes a few AI requests each month. Each question set and each answer check uses one request. For more practice, buy the Viva & interview practice pack or use Premium.",
      },
      {
        q: "Can I practise for a BCS, bank or government viva?",
        a: "Yes. Choose the viva board interview type. The coach asks short, formal questions based on your CV and the post, and marks your answers. Combine it with your own reading on current affairs and your subject.",
      },
      {
        q: "Can I practise in Bangla?",
        a: "Yes. Use the app in Bangla to get the questions, model answers and feedback in Bangla, or in English for English-medium interviews.",
      },
      {
        q: "Is it a voice or video interview?",
        a: "No. You type your answers and read the feedback. That is deliberate: writing an answer first makes it clearer, and you can then say it aloud to a friend or a mirror.",
      },
      {
        q: "Does the AI know what my interviewer will ask?",
        a: "No tool can know that. The coach predicts likely questions from the job post and your CV, which covers the common ones well, such as \"Tell us about yourself\" and questions on your experience.",
      },
      {
        q: "How much is the Viva & interview practice pack?",
        a: "As of December 2026 it costs ৳149 for 50 extra AI requests that you can use within 30 days. It is a one-time payment and does not need Premium.",
      },
    ],
    cta: {
      title: "Practise before the real interview",
      text: "Create a free account, enter the job you are interviewing for and answer your first question.",
      button: "Start interview practice",
    },
    app: {
      name: "AI Interview Coach – AI CV Builder BD",
      features: [
        "Likely interview questions for a job title or circular",
        "Model answers built from your CV",
        "Score out of 10 and feedback on your answers",
        "Viva board mode for government, bank and BCS jobs",
        "Behavioural, technical and HR rounds",
        "English and Bangla",
      ],
      offers: [{ name: "Viva & interview practice pack (50 AI requests, 30 days)", price: 149 }],
    },
  },
  bn: {
    lead:
      "এআই ইন্টারভিউ প্র্যাকটিসে নির্দিষ্ট একটি চাকরির জন্য সবচেয়ে সম্ভাব্য প্রশ্নগুলো পাবেন, সাথে আপনার নিজের সিভি থেকে তৈরি নমুনা উত্তর, আর আপনার লেখা উত্তরের মূল্যায়ন। এআই সিভি বিল্ডার বিডিতে ইন্টারভিউয়ের ধরন বেছে নিন, যার মধ্যে সরকারি, ব্যাংক ও বিসিএস চাকরির ভাইভা বোর্ডও আছে, যেভাবে মুখে বলতেন সেভাবে উত্তর লিখুন, আর ১০-এর মধ্যে স্কোর, কোনটি ভালো হয়েছে, কীভাবে আরও ভালো করবেন এবং এরপর কোন প্রশ্ন আসতে পারে তা দেখুন।",
    sections: [
      {
        heading: "এআই ইন্টারভিউ কোচ থেকে যা পাবেন",
        bullets: [
          "আপনার দেওয়া পদের নাম বা বিজ্ঞপ্তি অনুযায়ী সম্ভাব্য প্রশ্নের সেট।",
          "প্রতিটি প্রশ্ন কেন করা হয়, আর ভালো উত্তরে কী থাকা উচিত তার টিপস।",
          "প্রতিটি প্রশ্নের নমুনা উত্তর। এতে শুধু আপনার সিভির তথ্য ব্যবহার করতে এআই-কে বলা আছে।",
          "আপনার নিজের উত্তরের মূল্যায়ন: ১০-এর মধ্যে স্কোর, কী ভালো হয়েছে ও কীভাবে উন্নতি করবেন।",
          "তুলনা করার জন্য আপনার উত্তরের আরও শক্তিশালী রূপ, সাথে সম্ভাব্য পরের প্রশ্ন।",
          "ওই চাকরির জন্য \"ইন্টারভিউয়ের আগে\" করণীয়, বাংলা বা ইংরেজিতে।",
        ],
      },
      {
        heading: "যে ধরনের ইন্টারভিউ প্র্যাকটিস করা যায়",
        bullets: [
          "মিশ্র: ব্যক্তিগত, পদভিত্তিক ও পরিস্থিতিভিত্তিক প্রশ্নের মিশ্রণ, যা বেশিরভাগ বেসরকারি ইন্টারভিউতে হয়।",
          "আচরণগত (STAR): \"এমন একটি ঘটনার কথা বলুন যখন…\" ধরনের প্রশ্ন, যার উত্তর পরিস্থিতি, দায়িত্ব, পদক্ষেপ ও ফলাফল দিয়ে সাজাতে হয়।",
          "টেকনিক্যাল বা পদভিত্তিক: বিজ্ঞপ্তিতে থাকা টুল, বিষয় ও দায়িত্ব নিয়ে প্রশ্ন।",
          "এইচআর রাউন্ড: প্রত্যাশিত বেতন, নোটিশ পিরিয়ড, আগের চাকরি কেন ছাড়ছেন, এই প্রতিষ্ঠান কেন।",
          "ভাইভা বোর্ড: সরকারি, ব্যাংক ও বিসিএস ভাইভার আনুষ্ঠানিক ধরন, যেখানে উত্তর ছোট ও নির্ভুল হতে হয়।",
        ],
      },
      {
        heading: "এআই দিয়ে কীভাবে মক ইন্টারভিউ দেবেন",
        steps: [
          { name: "চাকরি ঠিক করুন", text: "যে পদের ইন্টারভিউ দেবেন তার নাম লিখুন, অথবা পুরো বিজ্ঞপ্তি পেস্ট করুন, যাতে প্রশ্নগুলো তার শর্তের সাথে মেলে।" },
          { name: "সিভি বেছে নিন", text: "যে সিভি দিয়ে আবেদন করেছেন সেটি বেছে নিন। তখন নমুনা উত্তরে সাধারণ পরামর্শের বদলে আপনার আসল ডিগ্রি, প্রতিষ্ঠান ও প্রজেক্ট আসবে।" },
          { name: "ইন্টারভিউয়ের ধরন বাছুন", text: "মিশ্র, আচরণগত, টেকনিক্যাল, এইচআর বা ভাইভা বোর্ড বেছে নিন এবং কয়টি প্রশ্ন চান তা ঠিক করুন।" },
          { name: "নিজের ভাষায় উত্তর দিন", text: "ইন্টারভিউ কক্ষে যেভাবে বলতেন সেভাবে প্রতিটি উত্তর লিখুন। নমুনা উত্তর খোলার আগেই এটি করুন।" },
          { name: "মূল্যায়ন পড়ে আবার চেষ্টা করুন", text: "স্কোর দেখুন, দুর্বল জায়গা ঠিক করে আবার উত্তর দিন। এরপর পরের প্রশ্নটিও প্র্যাকটিস করুন।" },
        ],
      },
      {
        heading: "উত্তরের মূল্যায়নের নমুনা",
        example: {
          title: "নমুনা (কাল্পনিক প্রার্থী)",
          lines: [
            "প্রশ্ন: জুনিয়র অফিসার পদে আমরা আপনাকে কেন নেব?",
            "",
            "আপনার উত্তর: আমি পরিশ্রমী এবং দ্রুত শিখতে পারি। আমি আমার সেরাটা দেব।",
            "",
            "স্কোর: ৪/১০",
            "যা ভালো হয়েছে: ভদ্র ও আত্মবিশ্বাসী ভঙ্গি।",
            "কীভাবে উন্নতি করবেন: একটি প্রমাণ দিন। সিভিতে থাকা অ্যাকাউন্টস পেয়েবলের",
            "ইন্টার্নশিপ ও Tally-র কাজের কথা বলুন, তারপর তা এই পদের সাথে মেলান।",
            "সম্ভাব্য পরের প্রশ্ন: ইন্টার্নশিপে কোন কাজটি সবচেয়ে কঠিন লেগেছিল?",
          ],
        },
        paragraphs: [
          "বেশিরভাগ দুর্বল উত্তরের সমস্যা একই: দাবি আছে, প্রমাণ নেই। কোচ আপনাকে উদাহরণ যোগ করতে বলে, আর আসল বোর্ডও ঠিক সেটাই জানতে চায়।",
        ],
      },
      {
        heading: "সরকারি, ব্যাংক ও বিসিএস চাকরির ভাইভা প্রস্তুতি",
        paragraphs: [
          "ভাইভা বোর্ড বেসরকারি ইন্টারভিউ থেকে আলাদা। বোর্ডের সদস্যরা আপনার বিষয়, জেলা, থিসিস বা প্রজেক্ট, সাম্প্রতিক ঘটনা এবং কেন এই চাকরি চান তা নিয়ে ছোট ও সরাসরি প্রশ্ন করেন। তাঁরা ছোট, সঠিক উত্তর আশা করেন, আর না জানলে সৎভাবে \"দুঃখিত স্যার, জানা নেই\" বলাই ভালো।",
          "ভাইভা বোর্ড মোডে সেই ধরনটিই প্র্যাকটিস হয়, আপনার সিভি থেকে যেসব প্রসঙ্গ ওঠে তা নিয়ে, কারণ বোর্ড সাধারণত আপনার লেখা তথ্য থেকেই শুরু করে: বিষয়, বিশ্ববিদ্যালয়, নিজ জেলা ও আগের চাকরি। এটি পত্রিকা ও নিজের বিষয় পড়ার বিকল্প নয়, আর কোনো টুলই বলতে পারে না বোর্ড ঠিক কোন প্রশ্ন করবে।",
        ],
      },
      {
        heading: "মূল্য: ফ্রিতে চেষ্টা করুন, বেশি প্র্যাকটিসের জন্য প্যাক",
        paragraphs: [
          "ইন্টারভিউ কোচ সব প্ল্যানেই কাজ করে। প্রতিটি প্রশ্নের সেট ও প্রতিটি মূল্যায়নে একটি করে এআই রিকোয়েস্ট লাগে, আর ফ্রি প্ল্যানে প্রতি মাসে অল্প কিছু এআই রিকোয়েস্ট থাকে, যা ইন্টারভিউয়ের আগে চেষ্টা করে দেখার জন্য যথেষ্ট।",
          "ভাইভা বা চূড়ান্ত ইন্টারভিউয়ের আগে পুরো এক সপ্তাহ প্র্যাকটিসের জন্য \"ভাইভা ও ইন্টারভিউ প্র্যাকটিস প্যাক\" ১৪৯ টাকায় ৩০ দিনের জন্য ৫০টি এআই রিকোয়েস্ট যোগ করে (ডিসেম্বর ২০২৬-এর মূল্য, বিকাশের মতো মোবাইল ওয়ালেট থেকে একবারই পেমেন্ট)। প্রিমিয়ামে মাসে আরও বেশি এআই রিকোয়েস্ট, সাথে ATS চেকার ও কভার লেটার থাকে।",
        ],
      },
    ],
    faqs: [
      {
        q: "এআই ইন্টারভিউ প্র্যাকটিস কি ফ্রি?",
        a: "ফ্রি প্ল্যানে চেষ্টা করে দেখতে পারেন, সেখানে প্রতি মাসে কয়েকটি এআই রিকোয়েস্ট থাকে। প্রতিটি প্রশ্নের সেট ও প্রতিটি উত্তর যাচাইয়ে একটি করে রিকোয়েস্ট লাগে। বেশি প্র্যাকটিসের জন্য ভাইভা ও ইন্টারভিউ প্র্যাকটিস প্যাক কিনুন অথবা প্রিমিয়াম ব্যবহার করুন।",
      },
      {
        q: "বিসিএস, ব্যাংক বা সরকারি চাকরির ভাইভার জন্য প্র্যাকটিস করা যাবে?",
        a: "হ্যাঁ। ইন্টারভিউয়ের ধরন হিসেবে \"ভাইভা বোর্ড\" বেছে নিন। কোচ আপনার সিভি ও পদ অনুযায়ী ছোট, আনুষ্ঠানিক প্রশ্ন করে এবং উত্তর মূল্যায়ন করে। সাথে সাম্প্রতিক ঘটনা ও নিজের বিষয় নিজে পড়ুন।",
      },
      {
        q: "বাংলায় প্র্যাকটিস করা যায় কি?",
        a: "হ্যাঁ। অ্যাপ বাংলায় ব্যবহার করলে প্রশ্ন, নমুনা উত্তর ও মূল্যায়ন বাংলায় পাবেন, আর ইংরেজি মাধ্যমের ইন্টারভিউয়ের জন্য ইংরেজিতে।",
      },
      {
        q: "এটি কি ভয়েস বা ভিডিও ইন্টারভিউ?",
        a: "না। আপনি উত্তর টাইপ করেন এবং মূল্যায়ন পড়েন। এটি ইচ্ছাকৃত: আগে লিখলে উত্তর পরিষ্কার হয়, তারপর বন্ধু বা আয়নার সামনে জোরে বলে অনুশীলন করতে পারেন।",
      },
      {
        q: "ইন্টারভিউতে কী প্রশ্ন আসবে তা কি এআই জানে?",
        a: "কোনো টুলই তা জানতে পারে না। কোচ বিজ্ঞপ্তি ও আপনার সিভি থেকে সম্ভাব্য প্রশ্ন অনুমান করে, যাতে প্রচলিত প্রশ্নগুলো ভালোভাবেই আসে, যেমন \"নিজের সম্পর্কে বলুন\" এবং আপনার অভিজ্ঞতা নিয়ে প্রশ্ন।",
      },
      {
        q: "ভাইভা ও ইন্টারভিউ প্র্যাকটিস প্যাকের দাম কত?",
        a: "ডিসেম্বর ২০২৬ অনুযায়ী ১৪৯ টাকায় ৫০টি অতিরিক্ত এআই রিকোয়েস্ট, যা ৩০ দিনের মধ্যে ব্যবহার করা যায়। এটি এককালীন পেমেন্ট, প্রিমিয়াম লাগে না।",
      },
    ],
    cta: {
      title: "আসল ইন্টারভিউয়ের আগে প্র্যাকটিস করুন",
      text: "ফ্রি অ্যাকাউন্ট খুলুন, যে পদের ইন্টারভিউ দেবেন তা লিখুন এবং প্রথম প্রশ্নের উত্তর দিন।",
      button: "ইন্টারভিউ প্র্যাকটিস শুরু করুন",
    },
    app: {
      name: "এআই ইন্টারভিউ কোচ – এআই সিভি বিল্ডার বিডি",
      features: [
        "পদের নাম বা বিজ্ঞপ্তি অনুযায়ী সম্ভাব্য ইন্টারভিউ প্রশ্ন",
        "সিভি থেকে তৈরি নমুনা উত্তর",
        "১০-এর মধ্যে স্কোর ও উত্তরের মূল্যায়ন",
        "সরকারি, ব্যাংক ও বিসিএস চাকরির জন্য ভাইভা বোর্ড মোড",
        "আচরণগত, টেকনিক্যাল ও এইচআর রাউন্ড",
        "বাংলা ও ইংরেজি",
      ],
      offers: [{ name: "ভাইভা ও ইন্টারভিউ প্র্যাকটিস প্যাক (৫০টি এআই রিকোয়েস্ট, ৩০ দিন)", price: 149 }],
    },
  },
};

export default body;
