# SEO launch checklist: aicvbuilderbd.online

Work through this after the site is live on `https://aicvbuilderbd.online` (see `DEPLOY_GODADDY.md`).
Items marked **(you)** need your Google/Microsoft account; nothing here can be automated from the repo.

## 0. Pre-flight (5 minutes)

- [ ] `https://aicvbuilderbd.online/` loads, and `http://`, `http://www.` and `https://www.` each 301 to it.
      Test with `curl -I http://www.aicvbuilderbd.online/`; the response must be `301` with a `Location:` header pointing at the https apex.
- [ ] `https://aicvbuilderbd.online/robots.txt` lists the sitemap and blocks `/dashboard`, `/admin` and `/r/`.
- [ ] `https://aicvbuilderbd.online/sitemap.xml` lists about 68 page URLs (English and Bangla pages, plus login and register) plus published blog posts and job circulars.
- [ ] A random URL such as `/this-does-not-exist` returns **HTTP 404**, not 200, and so do made-up posts and circulars:
      `/blog/this-does-not-exist` and `/jobs/this-does-not-exist` (`server.js` checks the slug with the API).
- [ ] View the source of `/bn/cv-format-bangladesh`: it should have Bangla text inside `<div id="root">`, `<html lang="bn-BD">`,
      a canonical link, and three `hreflang` links (en, bn, x-default).
- [ ] `https://aicvbuilderbd.online/feed.xml` and `/bn/feed.xml` list the guides and published articles (RSS).
- [ ] `https://aicvbuilderbd.online/index.html` and `/about/index.html` 301 to `/` and `/about`, and a second
      `curl -I` with the first response's `ETag` in `If-None-Match` returns **304**.
- [ ] Validate structured data: run the home page and one guide through https://validator.schema.org/ and
      https://search.google.com/test/rich-results. Expect Organization, WebSite, WebApplication, FAQPage,
      BreadcrumbList, Article and HowTo with no errors. Google currently shows FAQ and HowTo rich results only for
      a few site types, so the markup is still valid even if no rich result appears.

## 1. Google Search Console: domain property via DNS TXT (you)

1. Open https://search.google.com/search-console and choose **Add property → Domain**, then enter `aicvbuilderbd.online`.
2. Google shows a TXT record like `google-site-verification=abc123…`. Copy it.
3. In GoDaddy, go to **My Products → Domains → aicvbuilderbd.online → DNS → Add New Record**, then set:
   - Type `TXT`, Name `@`, Value the string you copied, TTL `1 hour`.
4. Wait 5–60 minutes, then click **Verify**. A domain property covers http/https and www/apex together.
5. **Sitemaps → Add a new sitemap**: enter `sitemap.xml` and submit. Within a few days the status should read "Success" with 48+ URLs discovered.
6. **URL Inspection**: inspect `https://aicvbuilderbd.online/` and `https://aicvbuilderbd.online/bn`, then click **Request indexing** for each.
   Repeat for the most important guides (cv-format-bangladesh, cv-format-pdf-download, fresher-cv-format and their `/bn` twins),
   then the 2026-11 additions: bank-job-cv, abroad-job-cv and ats-friendly-cv, and best-free-cv-maker (plus `/bn/best-free-cv-maker`), then the free tools: `/jobs`, `/photo-signature-resizer` and
   `/marriage-biodata-maker` and their `/bn` twins, then the 2026-12 guides: job-application-letter, skills-for-cv, garments-job-cv and reference-in-cv (plus their `/bn` twins).
7. **See it in the admin panel (Admin → SEO & keywords).** In Google Cloud Console, enable the *Google Search Console API*,
   create a service account (no roles) and download a JSON key. In Search Console → Settings → Users and permissions, add
   the service account's email as a **Restricted** user. Paste the whole JSON file into Admin → Settings → Google Search
   Console. The page then shows clicks, positions and quick wins for every search, and the positions of your tracked keywords.
8. **Settings → International targeting** is retired. Language targeting comes from the hreflang tags, which are already in place.
9. After 2–4 weeks, check **Pages** (indexing errors), **Core Web Vitals** and **Performance → Queries**, filtered to country = Bangladesh.
10. **Status on 2026-12-23.** The verified property is the URL-prefix one, `https://aicvbuilderbd.online/` (the
    domain property is not verified for the owner's Google account). Pages: 1 indexed, 59 not indexed
    ("Discovered" 30, "Crawled – currently not indexed" 28, one `www` duplicate of `/contact`). The pages pass the
    live URL test, so the cause is a new domain with almost no inbound links, not a fault in the pages. After each
    deploy that adds pages: resubmit `sitemap.xml`, then request indexing for the new URLs (about 10 a day). The
    2026-12 buy-intent pages to request: cv-maker-without-watermark, cv-writing-service-bangladesh,
    ai-cover-letter-generator, ai-interview-practice, cv-screening-for-employers, plus `/pricing`.
11. The social links saved in Admin → Page Content (Facebook, LinkedIn, Twitter) are published in the
    Organization structured data as `sameAs`. Create those profiles, or remove the links that do not exist.

## 2. Bing Webmaster Tools (you)

1. Go to https://www.bing.com/webmasters and choose **Import from Google Search Console**. This copies the
   verification and sitemap in one step.
2. Bing also feeds DuckDuckGo and several Android assistants, so it is worth the two minutes.

## 3. Google Business Profile (you, optional)

Only create one if you have a real business address or service area in Bangladesh you're willing to show.
1. Go to https://business.google.com and add the business **AI CV Builder BD**.
2. Choose the category **Software company** or **Career guidance service**, and set the service area to **Bangladesh**
   (you can hide the street address).
3. Add the website, the support email, the logo (`public/icon-512.png`) and the cover image (`public/og-image.jpg`).
4. Verify (by postcard, phone or video, depending on what Google offers).

## 4. Google Analytics 4 (consent-friendly)

1. **(you)** At https://analytics.google.com, go to **Admin → Create property → Web stream** for `https://aicvbuilderbd.online`.
   Copy the measurement ID (`G-XXXXXXXXXX`).
2. Put it in `.env.production` as `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`, then rebuild (`npm run build`).
   A measurement ID is public by design; it is not a secret.
3. Behaviour: GA4 does **not** load until the visitor clicks **Accept** in the cookie banner (`ConsentBanner.tsx`). The choice is saved
   in `localStorage`. Page views are sent on every client-side route change, and IP anonymisation is on.
4. In GA4, mark `sign_up` and `file_download` as key events once you add them. Link GA4 to Search Console
   (**Admin → Product links**).

## 5. Content and internal links (ongoing)

- [ ] Every new blog post: one primary keyword from `SEO_KEYWORDS.md`, a title of 60 characters or fewer, a meta description of 155 or fewer,
      and links to the builder and to 2–3 guides. Write Bangla posts with the language set to `bn`, so they're served at `/bn/blog/…`.
- [ ] Update the guide dates (`src/content/guides/meta.ts → updated`) when you make meaningful edits. Leave `published`
      as it is: it is the date the guide first went online.
- [ ] After publishing a blog post or editing **Admin → Page Content**, rebuild the site: GitHub → Actions → *Deploy to
      GoDaddy* → **Run workflow** (or push to `main`). Until then, Google indexes the old text, new posts aren't in the sitemap,
      and visitors see the page switch from the old text to the new one as it loads.
- [ ] Add the site's real social profiles (Facebook first) under Admin → Page Content → home → social links. They appear in the
      footer and in the Organization structured data (`sameAs`), which helps Google link the brand to those profiles.
- [ ] Watch Search Console for queries with many impressions but low CTR, and rewrite those titles and descriptions.

## 6. Backlink ideas for the Bangladesh market

Earn links by being useful; don't buy them.

- **University career offices** (DU, BUET, NSU, BRAC, AIUB, DIU, SUST, CU, RU, JU, KU and more) maintain "career resources" pages,
  and several already link to CV guides. Email them the Bangla and English CV-format guides as a free resource for students.
- **Student clubs and career fairs**: offer a free "CV clinic" session at a university career club and ask to be listed as a resource.
- **Bangla career journalism**: Jago News (jago-jobs), Jugantor (job-seek), Daily Star Bangla (youth/career) and Prothom Alo
  run CV-advice articles. Pitch an original data piece, for example "What 500 anonymised fresher CVs got wrong", built from
  aggregated, consented, anonymised data only.
- **Facebook groups** (job circular, BCS prep and fresher groups): share specific guides when they answer a question in the thread. No spam.
- **YouTube and TikTok career creators in Bangladesh**: give them the builder to demo; creators usually link in descriptions.
- **Bangladesh startup and tool directories**: Future Startup, BASIS member listings, Product Hunt (with a Bangla-first angle),
  AlternativeTo (as an alternative to Canva, Zety and Kickresume for BD users).
- **Q&A**: answer CV questions on Quora (English and Bangla spaces) and Reddit r/bangladesh, linking only where it helps.
- **Free tools**: a printable "CV checklist" PDF and a GPA-to-CGPA explainer page attract natural links from teachers and coaching centres.

## 7. Lighthouse scores (mobile, landing page)

Measured on 2026-10-21 with Lighthouse 12.8.2 (mobile preset, simulated slow 4G and 4x CPU
slowdown) against the production build served locally (`vite preview`). Median of 5 runs.

| Page | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | 65 | 100 | 96 | 100 | 2.4 s | 4.0 s | 0.66 s | 0 |
| `/bn/` | 74 | 100 | 96 | 100 | 2.4 s | 4.1 s | 0.36 s | 0.003 |

Before the performance pass the same page scored 64 / 96 / 96 / 100 (TBT 1.5 s, two contrast failures).

Notes and caveats:

- **Performance is below the 90 target.** Individual runs on the test machine ranged from 52 to 77
  with no code change, and the first layout alone took about 200–340 ms unthrottled on that Windows
  machine, which Lighthouse multiplies by 4. Re-measure the live site with PageSpeed Insights
  (https://pagespeed.web.dev/), which runs on Google's servers, and record the numbers below.
- Best Practices loses 4 points only for console errors caused by testing from `localhost` against the
  production API (CORS). They go away on the real domain.
- Done so far: hydration in a transition (TBT 1.5 s to about 0.5 s), one translation chunk per language
  (main JS 177 to 155 kB gzipped), dark mode applied by CSS (no full repaint after JS loads), no
  progress-bar animation on first load, per-language font preloads, dark-mode contrast fixes and a valid
  web manifest.
- 2026-12-27: script files load at low priority on prerendered pages, sample CV pictures come in 360, 480 and 680 px
  copies, and the guides' picture is no longer lazy-loaded. Median of 5 loads in Chromium with the network slowed to
  1.6 Mbit/s, 150 ms and the CPU 4x: LCP 1.55 s to 1.25 s on `/`, 2.47 s to 1.33 s on `/cv-format-bangladesh`. Lighthouse's
  simulated score barely changed for the pictures alone; check PageSpeed Insights after the deploy.
- Next steps if PageSpeed Insights is still below 90: render the landing page without hydrating the whole
  app shell (islands), replace `axios` with `fetch`, and preload only the fonts above the fold.

| Page | Performance | Accessibility | Best Practices | SEO | Date |
|---|---|---|---|---|---|
| `/` on PageSpeed Insights (mobile) | _fill in after launch_ | | | | |
| `/bn/` on PageSpeed Insights (mobile) | _fill in after launch_ | | | | |
