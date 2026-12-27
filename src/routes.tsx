import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { ProtectedRoute, PublicRoute } from "@/components/auth/ProtectedRoute";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ProgressBar, LoadingBar } from "@/components/ui/ProgressBar";
import i18n from "@/i18n";
import type { Lang } from "@/lib/i18nRouting";
import { GUIDES } from "@/content/guides";
import { lazyPage, registerRoutePreloads } from "@/lib/lazyPage";
import LandingPage from "@/pages/LandingPage";

// Everything except the landing page is split into its own chunk.
const AboutPage = lazyPage(() => import("@/pages/AboutPage"));
const PricingPage = lazyPage(() => import("@/pages/PricingPage"));
const TemplatesPage = lazyPage(() => import("@/pages/TemplatesPage"));
const BlogPage = lazyPage(() => import("@/pages/BlogPage"));
const BlogPostPage = lazyPage(() => import("@/pages/BlogPostPage"));
const ContactPage = lazyPage(() => import("@/pages/ContactPage"));
const GuidePage = lazyPage(() => import("@/pages/GuidePage"));
const NotFoundPage = lazyPage(() => import("@/pages/NotFoundPage"));
const JobsPage = lazyPage(() => import("@/pages/JobsPage"));
const JobPage = lazyPage(() => import("@/pages/JobPage"));
const PhotoResizerPage = lazyPage(() => import("@/pages/PhotoResizerPage"));
const TryCvPage = lazyPage(() => import("@/pages/TryCvPage"));
const CvCheckerPage = lazyPage(() => import("@/pages/CvCheckerPage"));
const BiodataMakerPage = lazyPage(() => import("@/pages/BiodataMakerPage"));
const LegalPage = lazyPage(() => import("@/pages/LegalPage"));
// Prerendered (English only) so search engines can index the sign-in and sign-up pages
const LoginPage = lazyPage(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazyPage(() => import("@/pages/auth/RegisterPage"));

// Public pages the prerenderer and hydration preload, keyed by path without /bn
registerRoutePreloads({
  pages: {
    "/about": AboutPage.preload,
    "/pricing": PricingPage.preload,
    "/templates": TemplatesPage.preload,
    "/blog": BlogPage.preload,
    "/contact": ContactPage.preload,
    "/jobs": JobsPage.preload,
    "/try": TryCvPage.preload,
    "/cv-checker": CvCheckerPage.preload,
    "/photo-signature-resizer": PhotoResizerPage.preload,
    "/marriage-biodata-maker": BiodataMakerPage.preload,
    "/privacy": LegalPage.preload,
    "/terms": LegalPage.preload,
    "/refund-policy": LegalPage.preload,
    "/login": LoginPage.preload,
    "/register": RegisterPage.preload,
  },
  guide: GuidePage.preload,
  blogPost: BlogPostPage.preload,
  jobPost: JobPage.preload,
  notFound: NotFoundPage.preload,
});
const PublicResumePage = lazy(() => import("@/pages/PublicResumePage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("@/pages/auth/VerifyEmailPage"));
const DashboardLayout = lazy(() => import("@/components/layout/DashboardLayout").then((m) => ({ default: m.DashboardLayout })));
const AdminLayout = lazy(() => import("@/components/layout/AdminLayout").then((m) => ({ default: m.AdminLayout })));
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const ResumesPage = lazy(() => import("@/pages/dashboard/ResumesPage"));
const ResumeBuilderPage = lazy(() => import("@/pages/dashboard/ResumeBuilderPage"));
const ATSCheckerPage = lazy(() => import("@/pages/dashboard/ATSCheckerPage"));
const CoverLetterPage = lazy(() => import("@/pages/dashboard/CoverLetterPage"));
const CareerCoachPage = lazy(() => import("@/pages/dashboard/CareerCoachPage"));
const InterviewCoachPage = lazy(() => import("@/pages/dashboard/InterviewCoachPage"));
const BillingPage = lazy(() => import("@/pages/dashboard/BillingPage"));
const SettingsPage = lazy(() => import("@/pages/dashboard/SettingsPage"));
const ShopPage = lazy(() => import("@/pages/dashboard/ShopPage"));
const OrdersPage = lazy(() => import("@/pages/dashboard/OrdersPage"));
const ReviewPage = lazy(() => import("@/pages/dashboard/ReviewPage"));
const AdminReviewsPage = lazy(() => import("@/pages/admin/ReviewsPage"));
const ScreeningPage = lazy(() => import("@/pages/dashboard/ScreeningPage"));
const AdminOrdersPage = lazy(() => import("@/pages/admin/OrdersPage"));
const AdminProductsPage = lazy(() => import("@/pages/admin/ProductsPage"));
const AdminAccessCodesPage = lazy(() => import("@/pages/admin/AccessCodesPage"));
const AdminJobCircularsPage = lazy(() => import("@/pages/admin/JobCircularsPage"));
const AdminContactMessagesPage = lazy(() => import("@/pages/admin/ContactMessagesPage"));
const OverviewPage = lazy(() => import("@/pages/admin/OverviewPage"));
const UsersPage = lazy(() => import("@/pages/admin/UsersPage"));
const AdminResumesPage = lazy(() => import("@/pages/admin/ResumesPage"));
const ActivityPage = lazy(() => import("@/pages/admin/ActivityPage"));
const AnalyticsPage = lazy(() => import("@/pages/admin/AnalyticsPage"));
const SeoPage = lazy(() => import("@/pages/admin/SeoPage"));
const PlansPage = lazy(() => import("@/pages/admin/PlansPage"));
const PageContentManagerPage = lazy(() => import("@/pages/admin/PageContentManagerPage"));
const MenuManagerPage = lazy(() => import("@/pages/admin/MenuManagerPage"));
const AdminPaymentsPage = lazy(() => import("@/pages/admin/PaymentsPage"));
const AdminSettingsPage = lazy(() => import("@/pages/admin/SettingsPage"));
const AdminTemplatesPage = lazy(() => import("@/pages/admin/TemplatesPage"));
const AdminBlogPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

const page = (node: ReactNode) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

/**
 * Keeps the UI language in step with the /bn prefix on public pages. It does not
 * persist the choice, so reading an English guide doesn't reset a Bangla user's app language.
 */
function LanguageScope({ lang }: { lang: Lang }) {
  useEffect(() => {
    if (i18n.language !== lang) i18n.changeLanguage(lang);
  }, [lang]);
  return <Outlet />;
}

function RouteLoader() {
  const { pathname } = useLocation();
  const firstLoad = useRef(true);
  useEffect(() => {
    // The first page is already on screen (prerendered or loading); show the bar only for navigation
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    LoadingBar.start();
    const timer = setTimeout(() => LoadingBar.done(), 300);
    window.scrollTo(0, 0);
    return () => clearTimeout(timer);
  }, [pathname]);
  return null;
}

function publicPages() {
  return (
    <>
      <Route index element={<LandingPage />} />
      <Route path="about" element={page(<AboutPage />)} />
      <Route path="pricing" element={page(<PricingPage />)} />
      <Route path="templates" element={page(<TemplatesPage />)} />
      <Route path="blog" element={page(<BlogPage />)} />
      <Route path="blog/:slug" element={page(<BlogPostPage />)} />
      <Route path="contact" element={page(<ContactPage />)} />
      <Route path="jobs" element={page(<JobsPage />)} />
      <Route path="jobs/:slug" element={page(<JobPage />)} />
      <Route path="try" element={page(<TryCvPage />)} />
      <Route path="cv-checker" element={page(<CvCheckerPage />)} />
      <Route path="photo-signature-resizer" element={page(<PhotoResizerPage />)} />
      <Route path="marriage-biodata-maker" element={page(<BiodataMakerPage />)} />
      <Route path="privacy" element={page(<LegalPage slug="privacy" />)} />
      <Route path="terms" element={page(<LegalPage slug="terms" />)} />
      <Route path="refund-policy" element={page(<LegalPage slug="refund-policy" />)} />
      {GUIDES.map((guide) => (
        <Route key={guide.slug} path={guide.slug} element={page(<GuidePage slug={guide.slug} />)} />
      ))}
    </>
  );
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <ProgressBar />
      <RouteLoader />
      <Routes>
        <Route element={<MainLayout />}>
          <Route element={<LanguageScope lang="en" />}>{publicPages()}</Route>
          <Route path="bn" element={<LanguageScope lang="bn" />}>
            {publicPages()}
            <Route path="*" element={page(<NotFoundPage />)} />
          </Route>

          <Route path="login" element={page(<PublicRoute><LoginPage /></PublicRoute>)} />
          <Route path="register" element={page(<PublicRoute><RegisterPage /></PublicRoute>)} />
          <Route path="forgot-password" element={page(<PublicRoute><ForgotPasswordPage /></PublicRoute>)} />
          <Route path="reset-password" element={page(<PublicRoute><ResetPasswordPage /></PublicRoute>)} />
          <Route path="verify-email" element={page(<VerifyEmailPage />)} />
          <Route path="*" element={page(<NotFoundPage />)} />
        </Route>

        <Route path="r/:slug" element={page(<PublicResumePage />)} />

        <Route path="dashboard" element={page(<ProtectedRoute><DashboardLayout /></ProtectedRoute>)}>
          <Route index element={page(<DashboardPage />)} />
          <Route path="resumes" element={page(<ResumesPage />)} />
          <Route path="resumes/new" element={page(<ResumeBuilderPage />)} />
          <Route path="resumes/:id" element={page(<ResumeBuilderPage />)} />
          <Route path="templates" element={page(<TemplatesPage />)} />
          <Route path="ats" element={page(<ATSCheckerPage />)} />
          <Route path="cover-letters" element={page(<CoverLetterPage />)} />
          <Route path="coach" element={page(<CareerCoachPage />)} />
          <Route path="interview" element={page(<InterviewCoachPage />)} />
          <Route path="billing" element={page(<BillingPage />)} />
          <Route path="settings" element={page(<SettingsPage />)} />
          <Route path="shop" element={page(<ShopPage />)} />
          <Route path="orders" element={page(<OrdersPage />)} />
          <Route path="screening" element={page(<ScreeningPage />)} />
          <Route path="review" element={page(<ReviewPage />)} />
        </Route>

        <Route path="admin" element={page(<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>)}>
          <Route index element={page(<OverviewPage />)} />
          <Route path="users" element={page(<UsersPage />)} />
          <Route path="resumes" element={page(<AdminResumesPage />)} />
          <Route path="activity" element={page(<ActivityPage />)} />
          <Route path="contact-messages" element={page(<AdminContactMessagesPage />)} />
          <Route path="reviews" element={page(<AdminReviewsPage />)} />
          <Route path="analytics" element={page(<AnalyticsPage />)} />
          <Route path="seo" element={page(<SeoPage />)} />
          <Route path="orders" element={page(<AdminOrdersPage />)} />
          <Route path="products" element={page(<AdminProductsPage />)} />
          <Route path="access-codes" element={page(<AdminAccessCodesPage />)} />
          <Route path="jobs" element={page(<AdminJobCircularsPage />)} />
          <Route path="payments" element={page(<AdminPaymentsPage />)} />
          {/* Linked from notification emails sent before the page covered every method */}
          <Route path="bkash-payments" element={<Navigate to="/admin/payments" replace />} />
          <Route path="plans" element={page(<PlansPage />)} />
          <Route path="content-manager" element={page(<PageContentManagerPage />)} />
          <Route path="menu-manager" element={page(<MenuManagerPage />)} />
          <Route path="blog" element={page(<AdminBlogPage />)} />
          <Route path="settings" element={page(<AdminSettingsPage />)} />
          <Route path="templates" element={page(<AdminTemplatesPage />)} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
