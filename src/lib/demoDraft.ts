import type { Education, Experience, ResumeContent } from "@/types";
import { emptyContent, newEducation, newExperience, normalizeContent, type CvLang } from "@/lib/resume/model";

/**
 * The CV a visitor starts on /try before having an account. It stays in this browser (localStorage:
 * signing out clears sessionStorage) until they sign in and components/try/DraftImport.tsx turns it
 * into a real CV. Never send or track its text from the public page.
 */
export interface DemoDraft {
  content: ResumeContent;
  templateId: string;
  language: CvLang;
}

const STORAGE_KEY = "try-cv-draft";

/** Free, and what the dashboard's "new CV" form starts with too */
export const DEMO_TEMPLATE = "professional-bd";

/** Where signing in from /try leads: DraftImport saves the draft as a CV there. */
export const IMPORT_PATH = "/dashboard/resumes/new?draft=1";

/**
 * One empty education and one empty job, so the first fields are already open. The ids are fixed
 * because the form is prerendered. Languages and nationality start empty, unlike a new CV in the
 * dashboard: this form can't change them, so the preview shouldn't state them.
 */
export const emptyDemoDraft = (language: CvLang): DemoDraft => {
  const base = emptyContent(language);
  return {
    content: {
      ...base,
      personalInfo: { ...base.personalInfo, location: "" },
      personalDetails: {},
      languages: [],
      education: [{ ...newEducation(), id: "try-education" }],
      experience: [{ ...newExperience(), id: "try-job" }],
    },
    templateId: DEMO_TEMPLATE,
    language,
  };
};

const typed = (...values: Array<string | undefined>) => values.some((value) => value?.trim());
// The level and the result scale are chosen for the visitor, so they don't count as typed
const educationTyped = (e: Education) => typed(e.degree, e.field, e.institution, e.board, e.passingYear, e.gpa);
const jobTyped = (e: Experience) => typed(e.position, e.company, e.location, e.startDate, e.endDate, ...e.bullets);

/** Whether the visitor has written anything yet. */
export const hasTypedText = ({ personalInfo: p, careerObjective, skills, education, experience }: ResumeContent): boolean =>
  typed(p.fullName, p.jobTitle, p.phone, p.email, p.location, careerObjective, ...skills) ||
  education.some(educationTyped) ||
  experience.some(jobTyped);

const MAX_BULLETS = 20; // the API's limit for one job

/** Lines of the "what did you do" box, without empty ones. */
const tidyLines = (lines: string[]) => {
  const filled = lines.map((line) => line.trim()).filter(Boolean);
  if (!filled.length) return [""];
  return filled.length > MAX_BULLETS ? [...filled.slice(0, MAX_BULLETS - 1), filled.slice(MAX_BULLETS - 1).join(" ")] : filled;
};

/** The CV as it is shown and saved: entries the visitor hasn't written in are left out. */
export const filledContent = (content: ResumeContent): ResumeContent => ({
  ...content,
  education: content.education.filter(educationTyped),
  experience: content.experience.filter(jobTyped).map((job) => ({ ...job, bullets: tidyLines(job.bullets) })),
});

/** This tab's text while the browser refuses to store it, so changing the language or signing up here doesn't lose it */
let unsaved: DemoDraft | null = null;

export const readDemoDraft = (): DemoDraft | null => {
  // Newer than what storage may still hold
  if (unsaved) return unsaved;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<DemoDraft> | null;
    if (!saved?.content) return null;
    const templateId = String(saved.templateId ?? "");
    return {
      content: normalizeContent(saved.content),
      templateId: /^[a-z0-9-]{1,80}$/.test(templateId) ? templateId : DEMO_TEMPLATE,
      language: saved.language === "bn" ? "bn" : "en",
    };
  } catch {
    return null;
  }
};

/** False when the browser refuses to keep it (storage full or blocked). */
export const saveDemoDraft = (draft: DemoDraft): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    unsaved = null;
    return true;
  } catch {
    unsaved = draft;
    return false;
  }
};

export const clearDemoDraft = () => {
  unsaved = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable, so nothing was kept */
  }
};
