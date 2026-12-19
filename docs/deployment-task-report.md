# گزارش یکپارچه‌سازی و دیپلوی

## Changed files

- `docs/deployment.md`
- `next-sitemap.config.cjs`
- `src/Footer/Component.tsx`
- `src/Header/Component.tsx`
- `src/Header/Nav/index.tsx`
- `src/app/(frontend)/[slug]/page.tsx`
- `src/app/(frontend)/contact/page.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/posts/[slug]/page.tsx`
- `src/app/(frontend)/posts/page.tsx`
- `src/app/(frontend)/posts/page/[pageNumber]/page.tsx`
- `src/app/(frontend)/products/[category]/[slug]/page.tsx`
- `src/app/(frontend)/products/[category]/page.tsx`
- `src/app/(frontend)/products/page.tsx`
- `src/app/(frontend)/projects/[slug]/page.tsx`
- `src/app/(frontend)/projects/page.tsx`
- `src/app/(frontend)/search/page.tsx`
- `src/app/(frontend)/site.css`
- `src/app/robots.ts`
- `src/components/Card/index.tsx`
- `src/components/Link/index.tsx`
- `src/components/Logo/Logo.tsx`
- `src/components/PageRange/index.tsx`
- `src/components/site/Glass.tsx`
- `src/heros/PostHero/index.tsx`
- `src/lib/i18n/dictionaries/en.json`
- `src/lib/i18n/dictionaries/fa.json`
- `src/lib/queries/content.ts`
- `src/lib/site.ts`
- `src/utilities/generateMeta.ts`
- `docs/deployment-task-report.md`

## Validation

- git fetch --all --prune: موفق؛ main تا ce06acb دریافت شد.
- GitHub issues API: فهرست خالی؛ gh نصب نیست.
- pnpm lint / pnpm tsc --noEmit: launcher با pnpm محیط ناسازگار و متوقف شد.
- node node_modules/eslint/bin/eslint.js .: موفق.
- node node_modules/typescript/bin/tsc --noEmit: موفق پس از تطبیق کوئری‌ها.
- node node_modules/vitest/vitest.mjs run --config vitest.config.mts: ۳۱ موفق، ۱۸ skipped، ۵ suite ناموفق؛ PostgreSQL در 127.0.0.1:55437 در دسترس نبود.
- Playwright با CLI مستقیم: راه‌اندازی fixture به دلیل قطع PostgreSQL شکست خورد؛ آزمون مرورگر و 360px انجام نشد.
- git diff --cached --check: موفق.

## Dependencies

None.

## Remaining issues

- صحت کامل backend، build تولید، E2E و mobile هنوز تأیید نشده‌اند.
- PostgreSQL و ابزار Docker در محیط فعلی آماده نیستند.
- مقاله‌ها به GitHub ارسال نشده‌اند؛ بسته shared-content موجود حاوی draft و history است و بدون بازبینی نباید عمومی شود.
- SMTP، Dockerfile تولید، baseline snapshot توسعه و اجرای نهایی روی سرور باقی است.
- طراحی کیان مبناست؛ تست‌های ظاهری قدیمی نیازمند تطبیق و اجرا با دیتابیس فعال هستند.
