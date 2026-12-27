import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import api from "@/lib/api";
import { isSampleSocialLink, isStockText, type SocialLink } from "@/lib/cmsDefaults";
import { normalizeLanguage } from "@/lib/language";

export type PageId = "home" | "about" | "contact" | "pricing" | "templates" | "blog";

export interface PageContentData {
  _id: string;
  pageId: PageId;
  language: "en" | "bn";
  content: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HeaderFooterContent {
  siteTitle: string;
  siteDescription: string;
  footerDescription: string;
  contactEmail: string;
  contactPhone: string;
  supportHours: string;
  officeAddress: string;
  // Header navigation links
  navLinks: Array<{ label: string; href: string }>;
  // Footer content
  footerLinks: Array<{ label: string; href: string }>;
  socialLinks: SocialLink[];
  copyrightText: string;
  paymentMethods: string;
  // Logo and branding
  headerLogo: string;
  footerLogo: string;
  siteIcon: string;
}

interface PageContentContextType {
  pageContents: PageContentData[];
  isLoading: boolean;
  getPageContent: (pageId: PageId) => Record<string, unknown> | undefined;
  headerFooterContent: Partial<HeaderFooterContent>;
  refreshContent: () => void;
}

const PageContentContext = createContext<PageContentContextType | undefined>(undefined);

export function PageContentProvider({ children }: { children: ReactNode }) {
  const { data: pageContents, isLoading, refetch } = useQuery({
    queryKey: ["page-contents-all"],
    queryFn: async () => {
      const { data } = await api.get("/page-content");
      return data.data as PageContentData[];
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    // Prerendered pages embed this data (scripts/prerender.mjs), so they hydrate with the same
    // text the static HTML has. Check once in the background for edits made since the build.
    refetchOnMount: "always",
  });

  const { i18n } = useTranslation();
  const getCurrentLanguage = (): "en" | "bn" => normalizeLanguage(i18n.language);

  const getPageContent = (pageId: PageId, language = getCurrentLanguage()): Record<string, unknown> | undefined => {
    const content = pageContents?.find((c) => c.pageId === pageId && c.language === language && c.isActive)?.content;
    return content && Object.fromEntries(Object.entries(content).filter(([, value]) => !isStockText(value)));
  };

  // Extract header/footer content from page contents (using contact page for contact info)
  const headerFooterContent: Partial<HeaderFooterContent> = {};
  
  if (pageContents) {
    const contactContent = getPageContent("contact");
    // How to reach us can't depend on the language: what the Bangla entry leaves out comes from the
    // English one. The address is left alone, because it is written in the page's own language.
    const englishContact = getPageContent("contact", "en");
    const contactDetail = (key: "email" | "phone" | "supportHours") =>
      [contactContent?.[key], englishContact?.[key]].find((value): value is string => typeof value === "string" && value.trim() !== "");
    headerFooterContent.contactEmail = contactDetail("email");
    headerFooterContent.contactPhone = contactDetail("phone");
    headerFooterContent.supportHours = contactDetail("supportHours");
    if (typeof contactContent?.officeAddress === "string") {
      headerFooterContent.officeAddress = contactContent.officeAddress;
    }

    const homeContent = getPageContent("home");
    if (homeContent) {
      if (typeof homeContent.heroTitle === "string") {
        headerFooterContent.siteTitle = homeContent.heroTitle;
      }
      if (typeof homeContent.heroSubtitle === "string") {
        headerFooterContent.siteDescription = homeContent.heroSubtitle;
      }
      // Footer description from home page
      if (typeof homeContent.footerDescription === "string") {
        headerFooterContent.footerDescription = homeContent.footerDescription;
      }
      // Navigation links from home page
      if (Array.isArray(homeContent.navLinks)) {
        headerFooterContent.navLinks = homeContent.navLinks as Array<{ label: string; href: string }>;
      }
      // Footer links from home page
      if (Array.isArray(homeContent.footerLinks)) {
        headerFooterContent.footerLinks = homeContent.footerLinks as Array<{ label: string; href: string }>;
      }
      // Social links from home page: the footer's icons and the "sameAs" profiles given to Google
      if (Array.isArray(homeContent.socialLinks)) {
        headerFooterContent.socialLinks = (homeContent.socialLinks as SocialLink[]).filter(
          (link) => /^https?:\/\//i.test(link.url?.trim() ?? "") && !isSampleSocialLink(link)
        );
      }
      // Copyright text from home page
      if (typeof homeContent.copyrightText === "string") {
        headerFooterContent.copyrightText = homeContent.copyrightText;
      }
      // Logo and branding from home page
      if (typeof homeContent.headerLogo === "string") {
        headerFooterContent.headerLogo = homeContent.headerLogo;
      }
      if (typeof homeContent.footerLogo === "string") {
        headerFooterContent.footerLogo = homeContent.footerLogo;
      }
      if (typeof homeContent.siteIcon === "string") {
        headerFooterContent.siteIcon = homeContent.siteIcon;
      }
    }

    // Payment methods from pricing page
    const pricingContent = getPageContent("pricing");
    if (typeof pricingContent?.paymentMethods === "string") {
      headerFooterContent.paymentMethods = pricingContent.paymentMethods;
    }
  }

  return (
    <PageContentContext.Provider
      value={{
        pageContents: pageContents || [],
        isLoading,
        getPageContent,
        headerFooterContent,
        refreshContent: refetch,
      }}
    >
      {children}
    </PageContentContext.Provider>
  );
}

export function usePageContent() {
  const context = useContext(PageContentContext);
  if (context === undefined) {
    throw new Error("usePageContent must be used within a PageContentProvider");
  }
  return context;
}