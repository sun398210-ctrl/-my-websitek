# PDF-Converter7 — Google AdSense Low Value Content Audit & 90-Day Organic Growth Strategy

**Website:** https://pdf-converter7.vercel.app/
**Audit Date:** 2026-12-29
**Backup Branch:** `backup-pre-adsense-audit-17d6c83` (commit `17d6c83`)
**Official References Consulted:**
- Google AdSense Eligibility Requirements: https://support.google.com/adsense/answer/9724
- Google AdSense `ads.txt` Guide: https://support.google.com/adsense/answer/12171612

---

## 1. Exact Diagnosis: Why AdSense Shows "Ads.txt status: Not found"

- `public/ads.txt` **already exists** in the repo and is correctly formatted:
  ```
  google.com, pub-5592778246694287, DIRECT, f08c47fec0942fa0
  ```
- Live check at `https://pdf-converter7.vercel.app/ads.txt`:
  - HTTP **`200 OK`**
  - `Content-Type: text/plain; charset=utf-8`
  - Exact 58-byte payload matching publisher ID `ca-pub-5592778246694287` in `src/lib/root-metadata.ts`, `src/lib/db/store.ts`, `PrivacyPolicyContent.tsx`, `cookie-policy/page.tsx`, and `disclaimer/page.tsx`.
  - Not blocked by `robots.txt` (`Allow: /`).
- **Actual Root Cause:** `https://vercel.app/ads.txt` returns `308 -> https://vercel.com`. Google AdSense crawlers check `ads.txt` at the **root domain**, and `vercel.app` is a shared public suffix that you do not own or control.
- **Required Owner Fix (Cannot Be Solved in Code Alone):**
  1. Register a custom root domain (e.g., `pdfconverter7.com`).
  2. Attach it to the Vercel project and set `301/308` redirect from `pdf-converter7.vercel.app` → `https://yourdomain.com`.
  3. Serve `public/ads.txt` at `https://yourdomain.com/ads.txt` and re-submit in Google AdSense.

---

## 2. Actual Reasons Likely Contributing to "Low Value Content"

| # | Root Cause | Severity | Actionable Fix |
| :--- | :--- | :---: | :--- |
| 1 | **Free `*.vercel.app` subdomain** (shared public suffix; Google Search snippet displays `Vercel` / `N` logo) | Critical | Move to a custom root domain before re-applying |
| 2 | **Competing ad script (`AdsterraAds.tsx` / `bauval.org`) active during AdSense review** | High | **Awaiting owner approval** to pause/remove Adsterra during review |
| 3 | **New site / low organic indexation & authority** (prior public web search returned no indexed results; verify real count in GSC) | High | Earn legitimate usage, submit custom-domain sitemap, build authority over 90 days |
| 4 | **Disclosure & quota UX contradictions** (`disclaimer/page.tsx` omitted Adsterra; `en.ts` footer said `Blog Hub (46 Guides)` when 51 exist; `PricingCards.tsx` / `Navbar` implied 50-file cap on unlimited local tools) | Medium | **FIXED in this pass** |
| 5 | **`AdSenseScript.tsx` used `strategy="lazyOnload"`** (delayed loader script past initial load) | Medium | **FIXED in this pass** (`afterInteractive`) |
| 6 | **Utility-first site pattern & 1,275 localized JSON posts (`400–500` words each)** — Google frequently expects substantial unique editorial depth across tool sites and scrutinizes translated scale | Medium | Keep valid translations intact; prioritize quality & GSC monitoring rather than creating more pages |
| 7 | **27 referenced PNG blog covers** (vs 25 WebP covers + 51 WebP visual guides) | Low | Optional future WebP migration (total cover folder is already modest at 2.62 MB) |

---

## 3. Complete Inventory & Audit Summary

- **Tools:** **46 / 46** canonical tools (`42` `browser-only` + `4` `hybrid-ai`), all referenced in `src/lib/pdf-engine/` / `tool-runner.ts`, `0` broken `relatedSlugs`, `0` forbidden overclaims, `46` unique SEO titles, `46 / 46` mapped to dedicated EN blog guides, `<12%` cross-tool 5-gram prose overlap.
- **English Blogs:** **51 / 51** published (`1,000–1,500` words each), `51` unique SEO titles, `0` missing images, `0` shared cover images, `0` broken internal links, `0` AI cliché flags, `0` missing external references, `5.04` avg internal links/post, `26` desk-authored + `25` authored by `Zaman` (`PDF Tools & Technology Writer`).
- **26 Languages:** **25** non-EN locales × **51** articles = **1,275** complete localized entries (`0` empty fields, `0` duplicate slugs/titles/H1s/descriptions within any locale, `0` missing `visualGuideAlt`, `8–9` native keywords per post, `27` reciprocal hreflang tags + `x-default`).
- **Static Trust & Policy Pages Audited:** Home, Tools, Blog, About, Contact, Privacy Policy, Terms, Cookie Policy, Disclaimer, Data Deletion, FAQ, Pricing, HTML Sitemap (`1,410` unique canonical XML sitemap URLs).

---

## 4. 90-Day Sustainable Organic Growth Strategy (Zero Spam / Zero Guarantees)

### Days 1–30 — Foundation, Domain & AdSense Readiness
1. Attach a **custom root domain** on Vercel; verify `https://yourdomain.com/ads.txt`, `robots.txt`, and `sitemap.xml` all return HTTP `200`.
2. Decide whether to **pause Adsterra (`bauval.org`)** until AdSense approves the site.
3. Update `SITE_URL` and canonical constants when migrating domains, verify 308 redirects from `.vercel.app`, and re-verify Google Search Console + Bing Webmaster Tools.
4. Set a monthly baseline snapshot inside GSC: **Total Indexed Pages**, **Impressions**, **Clicks**, **CTR**, and **Average Position** (broken out by US, UK, India, Pakistan, Canada, Australia, and top non-EN locales).
5. Ensure no duplicate or thin pages are published; keep existing 46 tools and 51 guides focused on real utility.

### Days 31–60 — CTR, Existing-Page Quality & High-Intent Long-Tail Optimization
1. Export GSC Performance → Queries. Focus on queries already ranking in **positions 8–25** with real impressions.
2. Improve **titles, meta descriptions, FAQs, and step clarity** strictly on existing tool/blog pages targeting:
   - Exact KB portal compression (`compress pdf to 100kb / 200kb / 500kb / 1mb`, SSC/UPSC/NADRA/FPSC/PPSC/NTS/IRCC)
   - Zero-upload privacy & zero-limit differentiators (`no watermark`, `no signup`, `without Adobe Acrobat`, `bank statement pdf to excel`, `fill W-9/HMRC/CRA locally`)
   - Underserved multilingual workflows (`Urdu / Arabic / Hindi OCR`, `RTL PDF translator`, native `unir PDF`, `juntar PDF`, `PDF zusammenfügen`, `دمج PDF`, `PDF 結合`, `PDF 합치기`)
3. Optionally replace the remaining 27 PNG blog covers with optimized WebP equivalents if LCP metrics warrant it.
4. Fix the 11 localized blog JSON files whose prose lacks a raw inline `/tool-slug` anchor (they already display the prominent CTA button) only when editing those files naturally.

### Days 61–90 — Returning Visitors, Legitimate Authority & Monthly Reporting
1. Track returning visitor metrics and tool completion rates (`tool_run_success` vs failure rates) to identify real UX drop-offs (e.g., mobile upload friction, large-file RAM warnings, OCR language selection clarity).
2. Share genuinely useful browser-privacy PDF utilities naturally with relevant communities (student study guides, freelancer checklists, privacy/open-web tool directories, university resource lists) — **never** buy links, spam forums, or generate fake traffic.
3. Publish a **Monthly GSC & AdSense Review Log**:
   - Indexed vs Excluded URLs (watch `Crawled - currently not indexed` and `Discovered - currently not indexed`)
   - Top 20 queries by clicks and impressions
   - Pages with high impressions + low CTR (`<2%`) → rewrite snippet to match exact searcher intent
   - Multi-post clusters (`pdf-to-word` x3, `jpg-to-pdf` x3, `edit-pdf` x2) → verify zero real cannibalization before making any structural change
   - AdSense policy & RPM review (only once approved on custom domain)
