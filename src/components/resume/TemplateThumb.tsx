import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { ResumePreview } from "@/components/resume/ResumePreview";
import type { CvLang } from "@/lib/resume/model";
import { cn } from "@/lib/utils";
import type { ResumeContent } from "@/types";

interface Props {
  slug: string;
  content: ResumeContent;
  theme: Record<string, string>;
  sectionOrder: string[];
  language: CvLang;
  /** Whole A4 page by default; give another shape to show only the top of the page */
  className?: string;
  /** Shown until the page is drawn; pass null to let what lies behind the thumbnail show */
  placeholder?: ReactNode;
}

/**
 * The first page of a CV in a template, drawn only once the card scrolls near the screen. Browser
 * only (it measures itself), so prerendered pages add it after hydration. It is decoration: the card
 * around it must name the template. Search snippets shouldn't quote the CV inside it.
 */
export const TemplateThumb = memo(function TemplateThumb({
  slug,
  className,
  placeholder = <div className="h-full w-full animate-pulse bg-secondary" />,
  ...props
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  return (
    <div ref={ref} className={cn("pointer-events-none aspect-[210/297] w-full overflow-hidden bg-white", className)} aria-hidden inert data-nosnippet>
      {near ? (
        // Fades in, which also hides the first frame, drawn before the page is scaled to fit
        <div className="transition-opacity duration-300 starting:opacity-0">
          <ResumePreview templateId={slug} {...props} />
        </div>
      ) : (
        placeholder
      )}
    </div>
  );
});
