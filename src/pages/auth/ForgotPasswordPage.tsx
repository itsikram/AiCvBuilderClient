import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TextField } from "@/components/editor/fields";
import { SEO } from "@/components/seo/SEO";
import { WhatsAppLink } from "@/components/support/WhatsAppLink";
import api from "@/lib/api";
import { SUPPORT_EMAIL } from "@/lib/site";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const request = useMutation({ mutationFn: async () => api.post("/auth/forgot-password", { email }) });

  // Shown after either result: the email may fail to send, or be sent and never arrive
  const help = (
    <div className="space-y-2 text-sm">
      <p className="font-medium">{t("auth.forgot.otherWays")}</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          {t("auth.forgot.google")}{" "}
          <Link to="/login" className="text-primary underline underline-offset-2">
            {t("nav.login")}
          </Link>
        </li>
        <li>
          {t("auth.forgot.contact")}{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all text-primary underline underline-offset-2">
            {SUPPORT_EMAIL}
          </a>
        </li>
      </ul>
      <WhatsAppLink message={t("auth.forgot.whatsappMessage")} className="inline-flex min-h-11 items-center gap-1.5 text-primary underline underline-offset-2" />
    </div>
  );

  return (
    <>
      <SEO title="Reset your AI CV Builder BD password" description="Recover your AI CV Builder BD account and reset your password securely." noIndex />
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <h1 className="text-2xl font-semibold leading-none tracking-tight">{t("auth.forgot.title")}</h1>
          </CardHeader>
          <CardContent className="space-y-4">
            {request.isSuccess ? (
              <div role="status" className="space-y-4">
                <p className="text-sm">{t("auth.forgot.sent")}</p>
                {help}
              </div>
            ) : (
              <>
                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    request.mutate();
                  }}
                >
                  <TextField label={t("auth.email")} type="email" value={email} onChange={setEmail} required autoComplete="email" inputMode="email" />
                  <Button type="submit" variant="gradient" className="w-full" disabled={request.isPending}>
                    {request.isPending ? t("common.loading") : t("auth.forgot.send")}
                  </Button>
                </form>
                {request.isError && (
                  <div role="alert" className="space-y-3 rounded-lg border border-amber-400! bg-amber-50/60 p-4 dark:border-amber-800! dark:bg-amber-950/20">
                    <p className="text-sm font-medium">{t("auth.forgot.failed")}</p>
                    {help}
                  </div>
                )}
              </>
            )}
            <Link to="/login" className="inline-block text-sm text-primary hover:underline">
              {t("auth.forgot.back")}
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
