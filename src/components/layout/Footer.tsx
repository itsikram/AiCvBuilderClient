import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GUIDES, getGuide } from "@/content/guides";
import { walletList } from "@/lib/productText";
import { usePublicConfig } from "@/lib/publicConfig";
import { SUPPORT_EMAIL, siteName } from "@/lib/site";
import { useLang } from "@/lib/useLang";
import { usePageContent } from "@/context/PageContentContext";
import { WhatsAppLink } from "@/components/support/WhatsAppLink";
import { Globe } from "lucide-react";

const socialIcons: Record<string, React.ElementType> = {
  facebook: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
  ),
  twitter: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
  ),
  linkedin: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
  ),
  instagram: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
  ),
  youtube: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>
  ),
};

// What the admin form fills in by itself. It names wallets that may not be open, so it doesn't count
// as the admin's own text.
const ADMIN_DEFAULT_PAYMENTS = "bKash, Nagad, Rocket";

export function Footer() {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const { headerFooterContent } = usePageContent();
  const { wallets } = usePublicConfig();

  const siteDescription = headerFooterContent.footerDescription || t("footer.description");
  const contactEmail = headerFooterContent.contactEmail || SUPPORT_EMAIL;
  const copyrightText = headerFooterContent.copyrightText || t("footer.copyright", { year: new Date().getFullYear(), name: siteName(lang) });
  const savedPayments = headerFooterContent.paymentMethods?.trim();
  // The open wallets come with the settings, after hydration. Until then, and in the static page, the
  // text names no fixed list. "" when no wallet is open.
  const openWallets = wallets?.length ? walletList(t, wallets) : "";
  const defaultPayments = wallets ? openWallets : t("footer.paymentsAny");
  const paymentMethods = savedPayments && savedPayments !== ADMIN_DEFAULT_PAYMENTS ? savedPayments : defaultPayments;

  const companyLinks = (headerFooterContent.footerLinks || [
    { label: t("nav.about"), href: "/about" },
    { label: t("nav.contact"), href: "/contact" },
    { label: t("nav.pricing"), href: "/pricing" },
  ]).map((link) => ({ ...link, href: lp(link.href) }));

  // Tool pages are named by their guide's own short label, so the footer needs no extra text
  const toolLinks = ["ai-cover-letter-generator", "ai-interview-practice", "cv-maker-without-watermark", "cv-screening-for-employers"].flatMap((slug) => {
    const guide = getGuide(slug);
    return guide ? [{ label: guide[lang].label, href: lp(`/${guide.slug}`) }] : [];
  });
  const productLinks = [
    { label: t("footer.createCv"), href: lp("/try") },
    { label: t("footer.cvChecker"), href: lp("/cv-checker") },
    { label: t("footer.atsChecker"), href: lp("/ai-ats-checker") },
    ...toolLinks,
    { label: t("nav.templates"), href: lp("/templates") },
    { label: t("nav.jobs"), href: lp("/jobs") },
    { label: t("footer.resizer"), href: lp("/photo-signature-resizer") },
    { label: t("footer.biodata"), href: lp("/marriage-biodata-maker") },
    { label: t("nav.guides"), href: lp("/blog") },
  ];
  const legalLinks = [
    { label: t("footer.privacy"), href: lp("/privacy") },
    { label: t("footer.terms"), href: lp("/terms") },
    { label: t("footer.refunds"), href: lp("/refund-policy") },
  ];

  const socialLinks = headerFooterContent.socialLinks || [];

  const getSocialIcon = (platform: string) => {
    const iconName = platform.toLowerCase().split(" ")[0] as keyof typeof socialIcons;
    return socialIcons[iconName] || Globe;
  };

  const column = (title: string, links: Array<{ label: string; href: string }>) => (
    <div>
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <ul className="space-y-2 text-sm text-muted">
        {links.map((link) => (
          <li key={link.href}>
            <Link to={link.href} className="transition-colors hover:text-primary">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="mt-auto border-t border-border bg-secondary/30">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            {headerFooterContent.footerLogo ? (
              <img src={headerFooterContent.footerLogo} alt={siteName(lang)} className="h-8 object-contain" width="120" height="32" />
            ) : (
              <span className="text-xl font-bold gradient-text">{siteName(lang)}</span>
            )}
            <p className="mt-2 max-w-sm text-sm text-muted">{siteDescription}</p>
            {/* WhatsApp loads after the page: the row is already as tall as the link, so nothing moves */}
            <p className="mt-1 flex min-h-11 flex-wrap items-center gap-x-4 text-sm">
              <a href={`mailto:${contactEmail}`} className="break-all text-muted transition-colors hover:text-primary">{contactEmail}</a>
              <WhatsAppLink className="font-normal text-muted transition-colors hover:text-primary hover:no-underline dark:text-muted dark:hover:text-primary">
                {t("support.whatsappShort")}
              </WhatsAppLink>
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-4 flex gap-3">
                {socialLinks.map((link) => {
                  const Icon = getSocialIcon(link.platform);
                  return (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-secondary p-2 transition-colors hover:bg-primary hover:text-primary-foreground"
                      aria-label={link.platform}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          {column(t("footer.guides"), GUIDES.slice(0, 6).map((guide) => ({ label: guide[lang].label, href: lp(`/${guide.slug}`) })))}
          {column(t("footer.product"), productLinks)}
          {column(t("footer.company"), companyLinks)}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-sm text-muted md:flex-row">
          {/* The year is the build's; a page built last December would otherwise fail hydration on
              1 January and React would rebuild the whole page. The next build updates it. */}
          <p suppressHydrationWarning>{copyrightText}</p>
          <nav aria-label={t("footer.legal")} className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {legalLinks.map((link) => (
              <Link key={link.href} to={link.href} className="transition-colors hover:text-primary">
                {link.label}
              </Link>
            ))}
          </nav>
          {paymentMethods && <p>{t("footer.payments")}: {paymentMethods}</p>}
        </div>
      </div>
    </footer>
  );
}
