# Task 7-a — Public Catalog Pages (9 modules)

Agent: catalog-pages agent (Task 7-a)
Date: 2026-02-14 (session)
Status: COMPLETE — all 9 files written, lint 0 errors, all routes verified in headless browser.

## Files written (replaced placeholders, export names/signatures kept)

1. `src/pages/services.tsx` — `ServicesPage`, `ServiceDetailPage({slug})`
   - List: PageHead + category chip filter (client-side) + card grid styled exactly like home service cards (16/9 image, category label, 2-line summary, Ruler/Clock3 chips).
   - Detail: Crumbs (خانه/خدمات/current) → 2-col `lg:grid-cols-[1fr_340px]`; main: h1, summary, cover Figure, intro paragraphs, brand-start-border blocks (مسئلهٔ مشتری / راهکار کارگاه / مراحل کار ordered list / تحویل‌دادنی‌ها / مناسب برای); sticky sidebar `lg:top-24`: SpecTable card (دسته/تلرانس/حداکثر ابعاد/متریال‌ها/زمان تحویل/حداقل سفارش با رقم فارسی) + LinkButton «درخواست این خدمت» → /request + «دستگاه‌های این مسیر» list (name+manufacturer+StatusChip machine) + related mini list.
2. `src/pages/projects.tsx` — `ProjectsPage`, `ProjectDetailPage({slug})`
   - List: 2-col large cards (cover, industry/material/tolerance chips, title, 3-line summary, footer: leadTime fa digits + service + publishedAt).
   - Detail: Crumbs + PageHead(kicker نمونه‌کارها) with chips row (industry/material/tolerance/leadTime/customerDisplayName/service-link), cover 16/8, 4-step numbered 01-04 problem→analysis→solution→result grid (gap-px border-box style, RichText), images gallery (Figure + captions), «نمونه‌کارهای دیگر» mini cards, CTA card «پروژهٔ مشابه دارید؟» → /request.
3. `src/pages/shop.tsx` — `ShopPage`, `ProductDetailPage({slug})`
   - List: filter-bar card (search Input + icon, submit-on-Enter; category chips; sort Select featured/price-asc/price-desc feeding useQuery key with `placeholderData: keepPreviousData` + opacity during placeholder); product grid sm:2/lg:4 (cover 5/4, category, title clamp-2, Money + «هر {unit}», stock chip logic per spec, DIGITAL → «فایل دیجیتال» chip); 8 skeleton cards while loading.
   - Detail: Crumbs; `lg:grid-cols-[1.1fr_1fr]` gallery (main Figure + clickable thumbnails, active border-brand) / info col (PRODUCT_KIND + category chips, h1, sku CodeChip, summary, price block with comparePrice strikethrough only when compare>price, stock/certificate/requiresTechnicalReview chips, DIGITAL → «بلافاصله بعد از پرداخت قابل دانلود است»); qty stepper (− / Persian-digit number / +, min 1, max=stock when tracked) + Button «افزودن به سبد خرید» → POST /api/cart/add → toast + `setCartCount(sum of cart.items.quantity)` (verified: header badge went to ۳); specs card (SpecTable: گرید/استاندارد/ابعاد/استحکام کششی/سختی/چگالی/وزن g/زمان تحویل روز کاری) + description RichText + specNotes panel; related row.
4. `src/pages/training.tsx` — `TrainingPage`, `CourseDetailPage({slug})`
   - List: md:3 cards (cover 16/9, kind/level chips + StatusChip course, title, clamp-2, meta جلسه/ساعت/شروع, price, remaining capacity).
   - Detail: 2-col; main: chips, h1, cover, description RichText, سرفصل ordered list + پیش‌نیاز + مخاطب blocks; sidebar: SpecTable (نوع/سطح/مدرس/تعداد جلسات/مدت/زمان‌بندی/محل/شروع), «ظرفیت باقیمانده» fa digits + shadcn Progress (wrapped in bordered div, rounded-[2px] to respect 4px radius), price, register Button (disabled unless status==="OPEN", label varies: ظرفیت تکمیل است / ثبت‌نام بسته است) opening Dialog form (name*, phone* with 09xxxxxxxxx + Persian-digit normalization, email, org, note) → POST /api/course-register → in-dialog success view with big CodeChip (verified: REG-1405-0004) + WAITLIST variant; toast on errors.
5. `src/pages/knowledge.tsx` — `KnowledgePage`, `ArticleDetailPage({slug})`
   - List: category chips + horizontal rows `md:grid-cols-[240px_1fr]` (cover 4/3, category + ARTICLE_KIND chip, title, excerpt clamp-2, meta author · date · دقیقه · بازدید all fa digits).
   - Detail: Crumbs, chips, h1 26/32px, subtitle, meta row, cover 16/8, RichText body, tags (split «،» with #), «نظرات فنی» comment cards (name bold + timeAgo + body + brand-start «پاسخ کارگاه» reply block) or muted empty text, more-articles band (surface-2 Section).
6. `src/pages/team.tsx` — `TeamPage`, `TeamDetailPage({slug})`
   - List: grouped sections in TEAM_GROUPS order [SCIENTIFIC, SUPERVISOR, TECHNICIAN, LAB] with count; md:2 cards (Monogram 56, name+position, degree clamp-2, specialty, first-3 skill chips + «و N مهارت دیگر», footer مقاله/پتنت fa digits when >0 + «جزئیات ←»).
   - Detail: header (Monogram 72, name, position, group, «آمادهٔ جلسهٔ فنی» chip), bio RichText, SpecTable (مدرک/تخصص/ایمیل/ORCID/مقالات/پتنت‌ها), skills chips (split \n), numbered certifications list, CTA LinkButton «رزرو جلسه با {نام}» → /contact?member={slug} (verified href) or «ارسال پیام» → /contact.
7. `src/pages/rnd.tsx` — `RndPage`
   - PageHead; Section پروژه‌های پژوهشی: md:2 cards (cover, RESEARCH_STAGE chip + TRL chip fa + CodeChip, summary, Progress in bordered div + «درصد پیشرفت» fa٪, dl rows محور/شروع/هدف/بودجهٔ برآوردی formatToman/شرکا).
   - Section آزمایش‌های ثبت‌شده: `.data-table` (آزمایش/فرضیه clamp-2/نتیجه/وضعیت chip with status-sq OUTCOME colors/مسئول/تاریخ) in `max-h-[420px] overflow-y-auto` bordered wrapper, sticky thead.
   - Section آزمایشگاه‌های اختصاصی: home-style lab cards + accreditation chip + certifications chips row.
   - Section درخواست حمایت پژوهشی: grantsCount fa in sub, explanation + 2-col form card (applicantName*/affiliation/email*/phone/title*/researchArea/abstract* /requiredSupport) → POST /api/grant-request → inline success panel «درخواست ثبت شد» + big CodeChip (verified: GRT-1405-0002) + «ثبت درخواست جدید» reset; toast errors.
8. `src/pages/about.tsx` — `AboutPage`
   - PageHead with legal name (from /api/site seller.name) + park address lead.
   - Section «همهٔ مراحل زیر یک سقف»: 2-col — Figure (workshop photo from /api/home machines[0].photo, caption «سالن ماشین‌کاری — نمای از کارگاه») + workshop-tone paragraphs + legal info strip (نام حقوقی/نشانی from /api/site).
   - Section دستگاه‌ها (/api/machines): home-style machine cards.
   - Section آزمایشگاه‌ها (/api/research labs): 3 lab cards + certifications cards (title+issuer+description).
   - Section تیم ما teaser: LinkButtons «معرفی تیم» /team + «درخواست ساخت قطعه» /request.
9. `src/pages/contact.tsx` — `ContactPage`
   - 2-col `lg:grid-cols-[1fr_340px]`; form card: kind Select (عمومی/سؤال فنی/رزرو بازدید کارگاه), fields name/email/phone/company/subject*/body*, VISIT → native `<input type="date">` preferredDate; reads `?member=` via useRoute → fetches /api/team (enabled only when param set) → «جلسه با عضو تیم» Select defaulting to that slug (options = isAvailableForMeeting + the queried member), sends teamMemberSlug.
   - Client validation: name/subject/body required + «برای پاسخ‌گویی، ایمیل یا شمارهٔ تماس لازم است.» (verified all four errors render); phone normalized from Persian digits.
   - Submit → POST /api/contact → toast + inline ok panel «پیام ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.» + form reset (verified).
   - Sidebar: «اطلاعات کارگاه» SpecTable card from /api/site (نشانی/تلفن/ایمیل/ساعت کاری) + note card «سریع‌تر جواب می‌گیرید» with LinkButton → /request.

## API shape verification (all matched the contract)
- All 15 endpoints curl-tested before coding; every field in the contract exists as documented. Extra fields present and used: product.comparePrice, machine.utilizationPercent/accuracy/axisCount/workEnvelope (about page), research.grantsCount, team member certifications/email/orcid.
- /api/products?sort=price-asc ordering verified in browser (۱٬۸۵۰٬۰۰۰ → ۳٬۲۰۰٬۰۰۰ → ۶٬۸۰۰٬۰۰۰).
- /api/cart/add returns { ok, cart: { items: [...] } }; header cart badge updated to sum of quantities (۳).
- /api/course-register returns { ok, code, status } — PENDING seen (REG-1405-0004); WAITLIST branch implemented per contract.
- /api/grant-request returns { ok, code } (GRT-1405-0002).
- /api/contact returns { ok, id }.

## Workarounds / local decisions (no shared file was modified)
- Breadcrumb (Crumbs), filter ChipButton, errMsg helper, and detail Block components are duplicated per page file since shared files are off-limits.
- StatusChip has no "outcome" kind, so rnd.tsx renders the OUTCOME chip locally with the same `chip` + `status-sq` classes and bg-ok/bg-warn/bg-err colors.
- shadcn Progress is rounded-full by default → passed `rounded-[2px]` to respect the 4px-radius rule, wrapped in a bordered div as instructed; RTL fill direction is the shadcn default.
- Quantity stepper shows the number as a Persian-digit span (not a Latin-digit `<input type=number>`) to honor the Persian-digits rule; +/- buttons control the value.
- Search input commits on Enter/submit (avoids refetch per keystroke); `placeholderData: keepPreviousData` + opacity for smooth filter transitions.
- email/ORCID in team SpecTable rely on Unicode bidi for pure-Latin strings (renders correctly, verified in browser).
- comparePrice shown struck-through only when comparePrice > price (seed has comparePrice < price, e.g. 50 vs 98000 — likely a per-gram unit artifact, so guarded).

## Verification
- `bun run lint`: 0 errors, 7 warnings — all pre-existing unused-eslint-disable warnings in `src/components/site/ui.tsx` + `src/pages/home.tsx` (not modified per constraints). Removed the same unused directives from my 9 files.
- `bunx tsc --noEmit`: 0 errors in my 9 files (repo has pre-existing errors elsewhere: checkout routes, seed, examples — out of scope).
- Headless browser (agent-browser): all 16 routes (list + detail × pages, /contact?member=) load with zero page errors, zero horizontal overflow (scrollWidth check on every route), filters/search/sort verified, cart add verified, course register dialog verified end-to-end, contact validation + submit verified, grant request verified.
- dev.log: clean — no compile errors for any of my files.

## Test data created in dev DB (by my browser tests)
- Course registration REG-1405-0004 (inconel-training, «تست کاربر», 09123456789).
- Contact message «پیام تست» from تست کاربر (member=ahmad-mohammadi).
- Grant request GRT-1405-0002 «طرح تست حمایت».
- Anonymous cart with 3× AL6061 tube.
Safe to delete from console if a clean demo DB is wanted.
