import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/editor/fields";
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import { SEO } from "@/components/seo/SEO";
import api, { getErrorMessage } from "@/lib/api";
import { authLink, safeNext } from "@/lib/nextPath";
import { useLang } from "@/lib/useLang";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/toast";
import { localNumber, useStartTrial } from "@/lib/trial";
import { trackEvent, trackLead } from "@/lib/analytics";
import { completeRegistration } from "@/lib/metaPixel";
import { GoogleSignIn, type GoogleSignInResult } from "@/components/auth/GoogleSignIn";
import type { SubscriptionPlan } from "@/types";

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { lp } = useLang();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const startTrial = useStartTrial();
  // "Start free trial" on the pricing page links here with ?trial=1
  const wantsTrial = params.get("trial") === "1";
  // A pass they chose or a CV they started before signing up
  const next = safeNext(params.get("next"));
  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => (await api.get("/payments/plans")).data.data as SubscriptionPlan[],
    enabled: wantsTrial,
  });
  const trialDays = wantsTrial ? plans?.find((plan) => plan.slug === "premium")?.trialDays ?? 0 : 0;
  const days = localNumber(trialDays, i18n.language);
  const { setAuth } = useAuthStore();
  const toast = useToast();
  // Invite links are /register?ref=CODE
  const [form, setForm] = useState(() => ({ name: "", email: "", password: "", referralCode: (params.get("ref") ?? "").toUpperCase().slice(0, 32) }));
  const [loading, setLoading] = useState(false);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  /** After sign-up by either method: analytics, the free trial when asked for, then where they were going. */
  const welcomeNewUser = async (method: "email" | "google", createdMessage: string) => {
    trackEvent("sign_up", { method, referred: Boolean(form.referralCode), trial: trialDays > 0 });
    trackLead();
    completeRegistration();
    if (trialDays > 0) {
      // The account exists either way; a refused trial (e.g. email not verified yet) is only a notice
      try {
        await startTrial.mutateAsync();
        trackEvent("trial_start");
        toast.add(t("trial.started", { days }), "success");
      } catch (trialError) {
        toast.add(createdMessage, "success");
        toast.add(getErrorMessage(trialError, t("trial.failed")), "info");
      }
    } else {
      toast.add(createdMessage, "success");
    }
    navigate(next ?? "/dashboard", { replace: true });
  };

  const handleGoogle = async ({ user, accessToken, isNewUser }: GoogleSignInResult) => {
    setAuth(user, accessToken);
    if (isNewUser) return welcomeNewUser("google", t("auth.googleCreated"));
    // This Google account already has an account here, so it was a log-in
    toast.add(t("auth.welcome"), "success");
    navigate(next ?? (wantsTrial ? "/dashboard/billing" : "/dashboard"), { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("password", form.password);
      if (form.referralCode) {
        formData.append("referralCode", form.referralCode);
      }
      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      }

      const { data } = await api.post("/auth/register", formData);
      setAuth(data.data.user, data.data.accessToken);
      await welcomeNewUser("email", t("auth.created"));
    } catch (err: unknown) {
      toast.add(getErrorMessage(err, t("auth.registerFailed")), "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePictureChange = (file: File | null) => {
    setProfilePicture(file);
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <>
      <SEO
        title="Create your AI CV Builder BD account"
        description="Create a free AI CV Builder BD account to write your CV in English or Bangla and download it as a PDF."
        noIndex
      />
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <h1 className="text-2xl font-semibold leading-none tracking-tight">{t("auth.register")}</h1>
            <CardDescription>{t("auth.registerSubtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            {trialDays > 0 && (
              <p className="mb-4 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200">
                <Gift className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {t("trial.registerNote", { days })}
              </p>
            )}
            <div className="mb-4">
              <GoogleSignIn mode="signup" referralCode={form.referralCode} onSignedIn={handleGoogle} />
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-sm font-medium">{t("auth.photo")}</p>
                <div className="mt-2 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-dashed border-border bg-secondary">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-xs text-muted">{t("auth.noImage")}</span>
                    )}
                  </div>
                  <label className="inline-flex cursor-pointer items-center rounded-lg border border-border px-3 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-primary">
                    {t("auth.chooseImage")}
                    {/* Not <Input>: its full width would make the hidden field stretch the page sideways */}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handlePictureChange(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>
              <TextField label={t("auth.name")} value={form.name} onChange={(name) => setForm({ ...form, name })} required autoComplete="name" />
              <TextField label={t("auth.email")} type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} required autoComplete="email" inputMode="email" />
              <TextField
                label={t("auth.password")}
                hint={t("auth.passwordHint")}
                type="password"
                value={form.password}
                onChange={(password) => setForm({ ...form, password })}
                required
                minLength={8}
                autoComplete="new-password"
              />
              <TextField label={t("auth.referral")} value={form.referralCode} onChange={(referralCode) => setForm({ ...form, referralCode })} />
              <Button type="submit" className="w-full" variant="gradient" disabled={loading}>
                {loading ? t("common.loading") : t("nav.register")}
              </Button>
              <p className="text-xs text-muted">
                {t("auth.privacyNote")}{" "}
                <Trans
                  i18nKey="auth.termsNote"
                  components={{
                    terms: <Link to={lp("/terms")} target="_blank" className="text-primary underline underline-offset-2" />,
                    privacy: <Link to={lp("/privacy")} target="_blank" className="text-primary underline underline-offset-2" />,
                  }}
                />
              </p>
            </form>
            <p className="text-center text-sm mt-4">
              {t("auth.hasAccount")} {" "}
              {/* Logging in doesn't start a trial, so someone who wanted one lands on the page that offers it */}
              <Link to={authLink("/login", { next: next ?? (wantsTrial ? "/dashboard/billing" : undefined), trial: wantsTrial })} className="text-primary font-medium hover:underline">
                {t("nav.login")}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
