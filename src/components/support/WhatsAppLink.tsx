import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MessageCircle } from "lucide-react";
import { usePublicConfig } from "@/lib/publicConfig";
import { cn } from "@/lib/utils";

interface WhatsAppLinkProps {
  /** Text WhatsApp opens with. It goes into the link's address, so never put an email, phone number or transaction ID in it. */
  message?: string;
  className?: string;
  /** Link text; "Chat on WhatsApp" when left out */
  children?: ReactNode;
}

/**
 * Opens a WhatsApp chat with support (number in Admin -> Settings -> WhatsApp support number). It
 * shows nothing while no number is set, and nothing in the static page: settings load in the browser.
 */
export function WhatsAppLink({ message, className, children }: WhatsAppLinkProps) {
  const { t } = useTranslation();
  const { supportWhatsapp } = usePublicConfig();
  if (!supportWhatsapp) return null;

  return (
    <a
      href={`https://wa.me/${supportWhatsapp}?text=${encodeURIComponent(message ?? t("support.whatsappMessage"))}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-blue-400",
        className
      )}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children ?? t("support.whatsapp")}</span>
    </a>
  );
}
