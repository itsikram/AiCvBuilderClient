import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GUIDES } from "@/content/guides";
import { SEO } from "@/components/seo/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { articleLd, breadcrumbLd } from "@/lib/jsonld";
import { useLang } from "@/lib/useLang";
import type { BlogPost } from "@/types";
import NotFoundPage from "./NotFoundPage";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const { lang, lp } = useLang();

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ["blog", slug],
    queryFn: async () => {
      const { data } = await api.get(`/blogs/${slug}`);
      return data.data as BlogPost;
    },
    enabled: !!slug,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl space-y-4 px-4 py-14">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    );
  }
  if (isError || !post) return <NotFoundPage />;

  const path = lp(`/blog/${post.slug}`);
  const published = post.publishedAt || post.createdAt;
  const modified = post.updatedAt || published;

  return (
    <>
      <SEO
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt}
        type="article"
        alternates={false}
        canonicalPath={post.language === "bn" ? `/bn/blog/${post.slug}` : `/blog/${post.slug}`}
        publishedTime={published}
        modifiedTime={modified}
        image={post.coverImage}
        jsonLd={[
          articleLd({
            headline: post.title,
            description: post.metaDescription || post.excerpt,
            path,
            lang,
            datePublished: published ?? "",
            dateModified: modified ?? "",
            image: post.coverImage,
          }),
          breadcrumbLd([
            { name: t("nav.home"), path: lp("/") },
            { name: t("nav.guides"), path: lp("/blog") },
            { name: post.title, path },
          ]),
        ]}
      />
      <article className="py-10 md:py-14">
        <div className="container mx-auto max-w-3xl px-4">
          <Link to={lp("/blog")} className="mb-6 flex items-center gap-2 text-sm text-muted hover:text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("nav.guides")}
          </Link>
          <h1 className="mb-4 text-3xl font-bold md:text-4xl">{post.title}</h1>
          {published && (
            <time dateTime={published} className="text-sm text-muted">
              {new Date(published).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "long" })}
            </time>
          )}
          {post.coverImage && (
            <img
              src={post.coverImage}
              // Described for Google Images and screen readers; it is also the page's largest element
              alt={post.title}
              className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover"
              width="1200"
              height="675"
              fetchPriority="high"
              decoding="async"
            />
          )}
          <p className="mt-6 text-lg text-muted">{post.excerpt}</p>
          <div className="blog-content mt-8" dangerouslySetInnerHTML={{ __html: post.content || "" }} />

          {/* Posts are admin-written and often link nowhere; these give readers (and crawlers)
              a way on to the builder and the main guides. */}
          <section className="mt-12 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 p-6 text-white md:p-8">
            <h2 className="text-2xl font-semibold">{t("landing.finalTitle")}</h2>
            <p className="mt-2 text-white/90">{t("landing.finalText")}</p>
            <Button asChild className="mt-5 bg-white text-blue-700 hover:bg-white/90">
              <Link to="/register">{t("landing.heroCta")}</Link>
            </Button>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold">{t("guides.related")}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {GUIDES.slice(0, 5).map((guide) => (
                <li key={guide.slug}>
                  <Link to={lp(`/${guide.slug}`)} className="block rounded-xl border border-border p-4 transition-colors hover:border-primary">
                    <span className="font-medium">{guide[lang].h1}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to={lp("/templates")} className="block rounded-xl border border-border p-4 transition-colors hover:border-primary">
                  <span className="font-medium">{t("guides.browseTemplates")}</span>
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </article>
    </>
  );
}
