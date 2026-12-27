import axios from "axios";
import type { QueryClient } from "@tanstack/react-query";
import { templateStyle } from "@/components/resume/templates";
import type { CvDoc } from "@/components/editor/useResumeDraft";
import i18n from "@/i18n";
import api from "@/lib/api";
import { clearDemoDraft, filledContent, hasTypedText, IMPORT_PATH, readDemoDraft, saveDemoDraft, type DemoDraft } from "@/lib/demoDraft";
import { fullSectionOrder, normalizeContent } from "@/lib/resume/model";
import type { Resume, ResumeContent, Template } from "@/types";

/** The design asked for, and the free one the CV got instead */
export interface TemplateSwap {
  wanted: string;
  used: string;
  reason: "premium" | "gone";
}

export type ImportOutcome =
  /** textPending: the CV exists but its text couldn't be sent; the editor offers to restore it */
  | { kind: "done"; id: string; swap?: TemplateSwap; textPending?: boolean }
  /** No draft here: never started, or another tab is saving it */
  | { kind: "empty" }
  | { kind: "limit" }
  | { kind: "failed" };

/** Router state that tells the editor what happened (ImportNotice) */
export interface ImportState {
  importNotice?: { swap?: TemplateSwap; textPending?: boolean };
}

const statusOf = (error: unknown) => (axios.isAxiosError(error) ? error.response?.status : undefined);

class CvLimitError extends Error {}

/**
 * Signing up opens this page at once, while the free trial that was asked for is still being started.
 * Waiting for it lets a Premium design through, and keeps the sign-up page's own redirect to this
 * page from arriving after the CV has opened.
 */
const trialSettled = (queryClient: QueryClient) =>
  new Promise<void>((resolve) => {
    if (!queryClient.isMutating()) return resolve();
    const finish = () => {
      clearTimeout(timer);
      unsubscribe();
      resolve();
    };
    const timer = setTimeout(finish, 30_000);
    const unsubscribe = queryClient.getMutationCache().subscribe(() => {
      if (!queryClient.isMutating()) finish();
    });
  });

/** A free design that looks like the one asked for. */
const freeInstead = (templates: Template[], slug: string): string => {
  const { layout } = templateStyle(slug);
  const free = templates.filter((template) => !template.isPremium && template.slug !== slug);
  const pick =
    free.find((template) => templateStyle(template.slug).layout === layout) ?? free.find((template) => template.slug === "modern-ats") ?? free[0];
  return pick?.slug ?? "modern-ats";
};

const createCv = async (draft: DemoDraft, templateId: string): Promise<Resume> => {
  const job = draft.content.personalInfo.jobTitle?.trim();
  const { data } = await api.post(
    "/resumes",
    {
      title: job ? i18n.t("tryCv.import.cvTitle", { job }) : i18n.t("editor.untitled"),
      templateId,
      format: templateStyle(templateId).layout === "bd" ? "bangladeshi" : "ats",
      language: draft.language,
    },
    { timeout: 45_000 }
  );
  return data.data as Resume;
};

/**
 * Makes the CV in the design the visitor picked, or in a free one when that isn't allowed. The API
 * answers 403 both for a Premium design and for too many CVs, and checks the number first, so a 403
 * for a free design can only mean there is no room.
 */
const createInAllowedDesign = async (draft: DemoDraft, queryClient: QueryClient): Promise<{ resume: Resume; swap?: TemplateSwap }> => {
  try {
    return { resume: await createCv(draft, draft.templateId) };
  } catch (error) {
    const status = statusOf(error);
    if (status !== 403 && status !== 404) throw error;
    const templates = await queryClient
      .fetchQuery({ queryKey: ["templates"], queryFn: async () => (await api.get("/templates")).data.data as Template[], staleTime: 5 * 60_000 })
      .catch((): Template[] => []);
    const isFree = templates.some((template) => template.slug === draft.templateId && !template.isPremium);
    if (status === 403 && isFree) throw new CvLimitError();
    const used = freeInstead(templates, draft.templateId);
    try {
      const resume = await createCv(draft, used);
      return { resume, swap: { wanted: draft.templateId, used, reason: status === 403 ? "premium" : "gone" } };
    } catch (second) {
      if (statusOf(second) === 403) throw new CvLimitError();
      throw second;
    }
  }
};

/** Sends the text, trying once more after a dropped connection or a server error. */
const sendText = async (id: string, content: ResumeContent) => {
  const send = () => api.patch(`/resumes/${id}`, { content }, { timeout: 45_000 });
  try {
    await send();
  } catch (error) {
    if ((statusOf(error) ?? 500) < 500) throw error;
    await send();
  }
};

/**
 * Leaves the text where the editor looks for unsaved changes (LocalDraft in useResumeDraft.ts), so it
 * offers to restore them. It only does that for text newer than the CV, and this device's clock may be
 * behind the server's.
 */
const leaveForEditor = (resume: Resume, content: ResumeContent): boolean => {
  const doc: CvDoc = {
    title: resume.title,
    content,
    sectionOrder: fullSectionOrder(resume.sectionOrder),
    theme: resume.theme ?? {},
    templateId: resume.templateId,
    language: resume.language === "bn" ? "bn" : "en",
  };
  try {
    const at = Math.max(Date.now(), Date.parse(resume.updatedAt) + 1);
    localStorage.setItem(`cv-draft:${resume._id}`, JSON.stringify({ snapshot: JSON.stringify(doc), at }));
    return true;
  } catch {
    return false;
  }
};

/**
 * Changes what a reload opens, unless the visitor has gone to another page meanwhile. The router isn't
 * told, so DraftImport stays on the screen until the text is sent.
 */
const moveAddress = (from: string, to: string) => {
  if (window.location.pathname === from) window.history.replaceState(window.history.state, "", to);
};

const run = async (queryClient: QueryClient): Promise<ImportOutcome> => {
  await trialSettled(queryClient);
  const draft = readDemoDraft();
  if (!draft) return { kind: "empty" };

  // Taken out of storage first, so a second tab can't make the same CV again
  clearDemoDraft();
  const putBack = () => {
    // Text typed on /try in another tab meanwhile is newer
    if (!readDemoDraft()) saveDemoDraft(draft);
  };
  // Closing or reloading the page now would lose the text
  let onLeave: () => void = putBack;
  const leaving = () => onLeave();
  window.addEventListener("pagehide", leaving);
  try {
    const { resume, swap } = await createInAllowedDesign(draft, queryClient);
    void queryClient.invalidateQueries({ queryKey: ["resumes"] });
    if (!hasTypedText(draft.content)) return { kind: "done", id: resume._id, swap };

    const content = filledContent(draft.content);
    const account = normalizeContent(resume.content).personalInfo;
    content.personalInfo = {
      ...content.personalInfo,
      fullName: content.personalInfo.fullName.trim() || account.fullName,
      email: content.personalInfo.email.trim() || account.email,
    };
    // The CV exists now: putting the draft back would make a second one. A reload opens this CV instead,
    // where the editor offers the text.
    onLeave = () => {
      if (!leaveForEditor(resume, content)) putBack();
    };
    const cvPath = `/dashboard/resumes/${resume._id}`;
    moveAddress("/dashboard/resumes/new", cvPath);
    try {
      await sendText(resume._id, content);
      return { kind: "done", id: resume._id, swap };
    } catch {
      if (leaveForEditor(resume, content)) return { kind: "done", id: resume._id, swap, textPending: true };
      putBack();
      moveAddress(cvPath, IMPORT_PATH);
      return { kind: "failed" };
    }
  } catch (error) {
    putBack();
    return { kind: error instanceof CvLimitError ? "limit" : "failed" };
  } finally {
    window.removeEventListener("pagehide", leaving);
  }
};

let running: Promise<ImportOutcome> | null = null;

/** Turns the /try draft into a CV. Calls made while one is running share it, so StrictMode can't make two CVs. */
export const importDemoDraft = (queryClient: QueryClient): Promise<ImportOutcome> =>
  (running ??= run(queryClient).finally(() => {
    running = null;
  }));
