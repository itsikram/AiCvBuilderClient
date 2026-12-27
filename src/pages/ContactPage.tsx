import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/seo/SEO";
import { WhatsAppLink } from "@/components/support/WhatsAppLink";
import { useToast } from "@/components/ui/toast";
import { usePageContent } from "@/context/PageContentContext";
import api, { getErrorMessage } from "@/lib/api";
import { trackEvent, trackLead } from "@/lib/analytics";
import { toAsciiDigits } from "@/lib/phone";
import { usePublicConfig } from "@/lib/publicConfig";
import { SUPPORT_EMAIL } from "@/lib/site";
import { useLang } from "@/lib/useLang";
import { breadcrumbLd } from "@/lib/jsonld";

// What the admin form used to fill in by itself. Nobody chose these hours, so they are not shown.
const ADMIN_DEFAULT_HOURS = "Sunday - Friday: 9:00 AM - 6:00 PM";

export default function ContactPage() {
  const { t } = useTranslation();
  const { lp } = useLang();
  const toast = useToast();
  const { getPageContent, headerFooterContent } = usePageContent();
  const config = usePublicConfig();
  const contactContent = getPageContent("contact");
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const title = (contactContent?.title as string) || t("contact.title");
  // Email, phone and hours are the same in both languages (see PageContentContext)
  const email = headerFooterContent.contactEmail || SUPPORT_EMAIL;
  const phone = headerFooterContent.contactPhone;
  const officeAddress = (contactContent?.officeAddress as string) || t("contact.address");
  const savedHours = headerFooterContent.supportHours;
  // Admin -> Settings first: those hours are shown beside the WhatsApp button elsewhere on the site.
  // "" while no hours are set: then the page promises none.
  const supportHours =
    config.supportHours || (savedHours && savedHours.trim() !== ADMIN_DEFAULT_HOURS ? savedHours : "");
  const contactDescription = (contactContent?.contactDescription as string) || t("contact.intro");
  const helpItems = t("contact.helpItems", { returnObjects: true }) as string[];
  const payItems = t("contact.payItems", { returnObjects: true }) as string[];
  const linkClass = "text-primary underline underline-offset-2 dark:text-blue-400";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSent(false);
    try {
      await api.post("/contact", form);
      trackEvent("generate_lead", { form: "contact" });
      trackLead();
      setSent(true);
      setForm({ name: "", email: "", message: "", website: "" });
    } catch (error) {
      toast.add(getErrorMessage(error, t("contact.failed", { email })), "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SEO
        title={t("contact.seoTitle")}
        description={t("contact.seoDescription")}
        jsonLd={breadcrumbLd([{ name: t("nav.home"), path: lp("/") }, { name: t("nav.contact"), path: lp("/contact") }])}
      />
      <section className="py-10 md:py-14">
        <div className="container mx-auto max-w-4xl px-4">
          <h1 className="text-center text-3xl font-bold">{title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted">{contactDescription}</p>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border p-6">
              <h2 className="text-lg font-semibold">{t("contact.formTitle")}</h2>
              <div className="space-y-1.5">
                <Label htmlFor="contact-name">{t("contact.name")}</Label>
                <Input id="contact-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-email">{t("contact.email")}</Label>
                <Input id="contact-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={200} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-message">{t("contact.message")}</Label>
                <textarea
                  id="contact-message"
                  className="min-h-[140px] w-full rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  minLength={10}
                  maxLength={3000}
                />
              </div>
              {/* Honeypot: hidden from people, filled by bots */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
              <Button type="submit" variant="gradient" className="w-full" disabled={sending}>
                {sending ? t("common.sending") : t("contact.send")}
              </Button>
              {/* On the page, not in a toast: it says what happens next, so it has to stay readable */}
              <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{sent && t("contact.sent")}</p>
            </form>
            <ul className="space-y-4">
              <li className="flex items-start gap-4 rounded-2xl border border-border p-5">
                <Mail className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-medium">{t("contact.email")}</p>
                  <a href={`mailto:${email}`} className="break-all text-sm text-muted hover:text-primary">{email}</a>
                </div>
              </li>
              {phone && (
                <li className="flex items-start gap-4 rounded-2xl border border-border p-5">
                  <Phone className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{t("contact.phone")}</p>
                    <a href={`tel:${toAsciiDigits(phone).replace(/[^\d+]/g, "")}`} className="text-sm text-muted hover:text-primary">{phone}</a>
                  </div>
                </li>
              )}
              <li className="flex items-start gap-4 rounded-2xl border border-border p-5">
                <MapPin className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-medium">{t("contact.office")}</p>
                  <p className="text-sm text-muted">{officeAddress}</p>
                </div>
              </li>
              {/* These two come last: they can appear once the settings have loaded and must not push the others down */}
              {supportHours && (
                <li className="flex items-start gap-4 rounded-2xl border border-border p-5">
                  <Clock className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{t("contact.hoursTitle")}</p>
                    <p className="text-sm text-muted">{supportHours}</p>
                  </div>
                </li>
              )}
              {config.supportWhatsapp && (
                <li className="flex items-start gap-4 rounded-2xl border border-border p-5">
                  <MessageCircle className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{t("support.whatsappShort")}</p>
                    <WhatsAppLink />
                  </div>
                </li>
              )}
            </ul>
          </div>

          <section className="mt-10 rounded-2xl border border-border p-6" aria-labelledby="contact-pay">
            <h2 id="contact-pay" className="text-lg font-semibold">{t("contact.payTitle")}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {payItems.map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link to={lp("/refund-policy")} className={linkClass}>{t("footer.refunds")}</Link>
              {" · "}
              <Link to={lp("/privacy")} className={linkClass}>{t("footer.privacy")}</Link>
              {" · "}
              <Link to={lp("/pricing")} className={linkClass}>{t("nav.pricing")}</Link>
            </p>
          </section>

          <section className="mt-6 rounded-2xl border border-border p-6" aria-labelledby="contact-help">
            <h2 id="contact-help" className="text-lg font-semibold">{t("contact.helpTitle")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
              {helpItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">{t("contact.helpNote")}</p>
            <p className="mt-3 text-sm">
              <Link to={lp("/blog")} className={linkClass}>{t("nav.guides")}</Link>
              {" · "}
              <Link to={lp("/about")} className={linkClass}>{t("nav.about")}</Link>
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
