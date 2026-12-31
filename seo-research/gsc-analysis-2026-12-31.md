# Google Search Console Analysis & Targeted SEO Upgrades (2026-12-31)

- **Source File:** Uploaded Google Search Console export (`Web (text-based)`, `Last 3 months`, rows `2026-12-06` to `2026-12-29`)
- **Daily Totals (`Chart` sheet):** `22` Clicks | `276` Impressions | `7.97%` avg CTR
- **Recent Growth Trend:** Impressions rose from `1–6/day` (Dec 9–21) to `17–41/day` (Dec 22–29), peaking at `41` impressions on Dec 24.
- **Devices:** Mobile `12 clicks / 147 impr` (CTR `8.16%`, pos `15.97`) | Desktop `10 clicks / 126 impr` (CTR `7.94%`, pos `30.39`) | Tablet `0 / 3` (pos `5.00`).
- **Top Countries:** Pakistan (`19/35`, pos `2.34`), Japan (`0/47`, pos `45.19`), Malaysia (`0/27`, pos `6.48`), Brazil (`0/25`, pos `31.76`), United States (`0/16`, pos `39.06`), Turkey (`0/14`, pos `7.14`), Ukraine (`0/12`, pos `42.17`), India (`0/11`, pos `4.64`), Vietnam (`0/9`, pos `38.00`), Indonesia (`1/8`, pos `5.62`), Germany (`0/7`, pos `25.29`).

## Exact Ranking Clusters & Applied Upgrades

1. **Mobile PDF Creation (`how-to-make-pdf-from-mobile.json` — 11 locales upgraded)**
   - **Malaysia (`ms`):** `0 clicks / 27 impr`, pos `6.48` (`cara nak buat pdf di hp` 11 impr @ `6.45`, `cara edit pdf guna phone` 4 impr @ `8.50`) → Updated `seoTitle`, `seoDescription`, keywords, and added contextual link to `/edit-pdf`.
   - **Japan (`ja`):** `0 clicks / 25 impr`, pos `42.20` (`モバイルでpdfファイルを作成する方法` 11 impr, `android pdf 作成 方法` 10 impr, `pdf作り方 スマホ`) → Updated `seoTitle`, `seoDescription`, keywords, and Android/Samsung/iPhone note.
   - **Brazil (`pt`):** `0 clicks / 23 impr`, pos `33.87` (`como criar um arquivo pdf no celular` 8, `criar pdf no celular` 7, `como fazer pdf no celular` 5, `como fazer um arquivo pdf no celular` 1 @ `10.00`, `como fazer um pdf no iphone` 1) → Updated `seoTitle`, `seoDescription`, keywords, and body reinforcement.
   - **France (`fr`):** `1 click / 6 impr`, pos `19.33` (`comment créer un fichier pdf avec son téléphone` 1 click @ `1.00`, `crèer un pdf iphone` 1) → Sharpened `seoTitle`, `seoDescription`, and exact keywords.
   - **Russia (`ru`):** `0 / 11 impr` (`как создать pdf файл на телефоне`, `как на телефоне сделать пдф файл`, `формат pdf как сделать на телефоне`, `айфон`) → Added `Айфон (iPhone)` in `seoTitle`, `seoDescription`, keywords, and body.
   - **Turkey (`tr`):** `0 / 10 impr`, pos `7.70` (`telefondan pdf yapma`) → Added `Ücretsiz` CTR hook in `seoTitle`.
   - **Vietnam (`vi`):** `0 / 6 impr` (`cách tạo file pdf trên điện thoại samsung` 2 @ `21.50`, `iphone` 3 @ `74`) → Targeted both `Samsung` and `iPhone`.
   - **Greece (`el`):** `0 / 6 impr`, pos `6.83` (`πωσ μετατρεπω ενα αρχειο σε pdf στο κινητο` @ `8.00`) → Matched exact phrasing + `Δωρεάν`.
   - **Germany (`de`):** `0 / 5 impr` (`pdf auf handy erstellen` 2 @ `21`) → Added `Kostenlos` CTR hook.
   - **Spain (`es`):** `0 / 5 impr`, pos `6.40` → Added `gratis` CTR hook.
   - **Ukraine (`uk`):** Query `як зробити пдф файл на телефоні` (2 @ `28.50`) → Added Cyrillic `ПДФ` variant + `Безкоштовно`.

2. **Japanese Multiple JPEG/JPG → 1 PDF (`jpg-to-pdf-complete-guide.json` `[ja]`)**
   - `8 impr` across 6 exact queries (`複数jpeg 1つのpdf 結合`, `複数jpeg 1つのpdfに結合方法`, `jpg 1つのpdf 結合`, `複数の写真を1つのpdfに結合`, `複数のjpegを1つのpdfに結合`, `jpeg 2つを1つのpdfに結合`).
   - Updated `seoTitle`, `seoDescription`, keywords, and body sentence covering combining `2つ` or multiple JPEG/JPG photos into one PDF.

3. **Malay Edit PDF on Phone (`how-to-edit-pdf-online.json` `[ms]`)**
   - Query `cara edit pdf guna phone` (4 impr @ `8.50`). Updated `seoTitle`, `seoDescription`, keywords, and mobile touch tip.

4. **German Merge PDF (`how-to-merge-pdf-online-free.json` `[de]`)**
   - Queries `pdf zusammenfügen gratis online` (77), `mehrere pdf zusammenfügen` (100). Updated `seoTitle`, `seoDescription`, and exact keywords.

5. **Highlight PDF (`highlight-pdf-online-study-review-guide.json` `[ja]` & `[vi]`)**
   - `ja`: `pdf ハイライト オンライン 無料` (2 @ `70`) → Upgraded `seoTitle`, `seoDescription`, keywords.
   - `vi`: `bôi vàng trong pdf` (1 @ `52`) → Upgraded `seoTitle`, `seoDescription`, keywords, and study tip.

6. **Duplicate PDF Pages (`duplicate-pdf-pages-clone-template-guide.json` `[ja]`)**
   - Query `pdfページ複製方法` (2 @ `69`) → Upgraded `seoTitle`, `seoDescription`, keywords.

7. **PowerPoint to PDF (`powerpoint-to-pdf-convert-slides-guide.json` `[ja]`)**
   - Query `無料ppt pdf変換` (1 @ `77`) → Added `PPT` (alongside `PPTX`) in `seoTitle`, `seoDescription`, keywords.

8. **AI PDF Summarizer (`ai-pdf-summarizer-local-cloud-guide.json` `[pl]`)**
   - Queries `streszczenie pdf` (83), `streść pdf` (95) → Upgraded `seoTitle`, `seoDescription`, keywords.

9. **English Word/DOCX to PDF (`src/lib/tools-data/conversion.ts`)**
   - Legacy `/tools/word-to-pdf` earned `1 click / 10 impr` @ `16.70` (canonical `/word-to-pdf` @ `4.00`). Queries: `docx to pdf converter online` (`28`), `docx to pdf online` (`40`), `docx to pdf` (`44`).
   - Upgraded `seoTitle` to `DOCX & Word to PDF Converter Online Free — No Watermark`, `seoDescription`, `searchAliases`, and `keywords`. Zero internal links point to legacy `/tools/:slug` or `/privacy`; `308` permanent redirects remain active in `next.config.ts`.

10. **English Redact PDF (`src/lib/blog-articles-8.ts`)**
    - Query `can i black out an image in a pdf permanently` (`2 impr` @ `88.50`). Added direct FAQ and keyword.

## Honest Technical Note
- Query `digitaal meten pdf tekening` (`nl`, pos `82`) refers to scaled blueprint CAD measurement, which PDF-Converter7 does not offer; intentionally NOT targeted to avoid misleading users.
