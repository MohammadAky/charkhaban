# بازبینی طراحی — چرخ‌خان (UI/UX Pro Max)

بازبینی دقیق **اجرا در لوکال** و **رنگ‌بندی/تجربه کاربری** پروژه‌ی واقعی چرخ‌خان،
بر پایه‌ی اصول مهارت **UI/UX Pro Max**. پروژه یک وب‌سایت مبتنی بر **Payload CMS 3 +
Next.js 16 + React 19 + PostgreSQL** با پکیج‌منیجر `pnpm` و فونت فارسی Vazirmatn است.

---

## ۱. چرا در لوکال اجرا نمی‌شد (ریشه‌یابی)

پروژه کدِ سالمی دارد؛ مشکل کاملاً **محیطی/تنظیماتی** است، نه باگ در سورس:

| # | مانع | توضیح | وضعیت |
|---|------|-------|--------|
| ۱ | **pnpm نصب نیست** | پروژه `pnpm@10.32.1` و `pnpm-lock.yaml` دارد؛ با `npm install` درخت وابستگی درست تولید نمی‌شود. | ⚠️ باید pnpm |
| ۲ | **فایل `.env` وجود نداشت** | فقط `.env.example` هست. Payload به `PAYLOAD_SECRET` و `DATABASE_URL` نیاز قطعی دارد وگرنه هنگام بوت خطا می‌دهد. | ✅ اصلاح شد |
| ۳ | **PostgreSQL در دسترس نیست** | دیتابیس از طریق `docker-compose.yml` (postgres:17) است؛ Docker در این محیط موجود نیست. | ⚠️ نیاز به داکر/پستگرس |
| ۴ | **نسخه Node کمی پایین‌تر از کف** | محیط: `v22.22.3`، ولی `engines.node: ^22.23.5`. خطای سخت نیست (فقط هشدار engine). | ⚠️ بهتر است آپدیت شود |

### اثبات (واقعی، اجراشده در این محیول)
- `pnpm install --frozen-lockfile` → **موفق** (درخت وابستگی حل شد)
- `pnpm exec tsc --noEmit` → **موفق** (خطای تایپی ندارد)
- `pnpm lint` (eslint) → **موفق** (فقط هشدار engine)
- `pnpm build` → **کامپایل موفق** (`✓ Compiled successfully`)، اما در اتصال به دیتابیس
  متوقف شد:
  ```
  ERROR: cannot connect to Postgres. Details: connect ECONNREFUSED 127.0.0.1:5432
  ```
  یعنی کد و CSS کاملاً درست کامپایل می‌شوند و تنها مانع، **عدم وجود Postgres** است.

### اصلاح انجام‌شده برای اجرای محلی
فایل `.env` (gitignore‌شده) با مقادیر تصادفی و `DATABASE_URL` هم‌راستا با
`docker-compose.yml` ایجاد شد تا بلافاصله پس از روشن شدن Postgres، پروژه اجرا شود.

---

## ۲. بازبینی رنگ‌بندی (Color System)

### یافته‌ی کلیدی — نبود هویت رنگی برند
تمام توکن‌های رنگی با **کروما صفر** تعریف شده‌اند (`oklch(... 0 0deg)`) — یعنی پالت
۱۰۰٪ **خاکستری/بی‌رنگ** است. این دقیقاً پالت پیش‌فرض قالب رسمی Payload است که هنوز
**برندسازی نشده**. طبق UI/UX Pro Max:

> «سبک باید با نوع محصول هم‌خوانی داشته باشد؛ برند نیاز به هویت رنگی مشخص دارد؛
> از جنریک بودن اجتناب کن.»

بنابراین بزرگ‌ترین نقطه‌ی قابل بهبود، **افزودن یک رنگ برند** بود.

### کنتراست (سطوح خاکستری موجود)
- متن `foreground` روی `background` سفید → کنتراست بسیار بالا (≈ ۱۵:۱) ✅ AAA
- `muted-foreground` روی سفید → حدود **۴.۵:۱** (مرز AA برای متن معمولی) ✅
- تم تاریک با `data-theme='dark'` پیاده شده و کنتراست آن بالاست ✅

---

## ۳. اصلاحات رنگ/برند اعمال‌شده

در `src/app/(frontend)/globals.css`:

1. **توکن برند جدید** در `:root` و `[data-theme='dark']`:
   - روشن: `--brand: oklch(48% 0.11 196deg)` (فیروزه‌ای عمیق)
   - تاریک: `--brand: oklch(72% 0.13 196deg)` (فیروزه‌ای روشن‌تر)
   - نگاشت در `@theme inline`: `--color-brand` / `--color-brand-foreground`
     → در دسترس بودن `text-brand`، `bg-brand` و غیره.
   - **کنتراست:** متن برند روی سفید ≈ **۴.۸:۱** (AA)؛ روی پس‌زمینه‌ی تاریک ≈ **۷:۱** (AAA).
2. **فوکوس برند‌شده:** `--ring: var(--brand)` → حلقه‌ی فوکوس کیبورد به رنگ برند
   (قبلاً خاکستری بود) — هم دیداری‌تر است و هم هویت برند را تقویت می‌کند.

در کامپوننت‌ها:
3. **لوگو** (`Logo.tsx`): نشان برند (نقطه‌ی رنگی گرد) + متن به رنگ برند؛ حذف
   `invert dark:invert-0` نامناسب (لوگو متنی بود، نه تصویر).
4. **آیکون جستجو** در هدر: `text-primary` → `text-brand`.

> نکته: `--primary` (متن/دکمه‌های اصلی) intentionally خنثی (نزدیک به مشکی) نگه داشته
> شد تا سیستم سطوح تمیز بماند و رنگ برند فقط در نقاط کلیدی برند ظاهر شود. در صورت
> تمایل می‌توان `--primary` را نیز به برند تغییر داد (یک خط در هر تم).

---

## ۴. دسترسی‌پذیری و حرکت

- **فوکوس:** کامپوننت‌های `ui/button`, `input`, `select` از پیش
  `focus-visible:ring-4` دارند → فوکوس کیبورد دیداری است ✅
- **کاهش حرکت:** بلوک زیر به انتهای CSS اضافه شد:
  ```css
  @media (prefers-reduced-motion: reduce) { *,*::before,*::after {
    animation-duration:.001ms!important; animation-iteration-count:1!important;
    transition-duration:.001ms!important; scroll-behavior:auto!important; } }
  ```
- **FOUC تم:** الگوی `html{opacity:0}` تا زمان ست شدن `data-theme` توسط `InitTheme`
  (استاندارد Payload) حفظ شد؛ ریسک کم، ولی در صورت عدم اجرای اسکریپت صفحه نامرئی
  می‌ماند — پیشنهاد: افزودن fallback برای حالت بدون‌جاوااسکریپت.

---

## ۵. RTL / بومی‌سازی

- `lang="fa" dir="rtl"` + بارگذاری فونت Vazirmatn به‌عنوان فونت پیش‌فرض ✅
- **باگ RTL رفع‌شده** در `ui/select.tsx`:
  - نشانگر چِورون روی `right-2` فیزیکی سفت بود → `end-2` (در RTL به چپ می‌رود).
  - پدینگ تریگر `pr-8 pl-2` → `pe-8 ps-2` (منطقی، هم‌راستا با جهت).
- **موارد جزئی باقی‌مانده** (بی‌تأثیر بر عملکرد، بهبود در آینده):
  - `ui/pagination.tsx`: `pl-2.5`/`pr-2.5` برای آیکون‌های قبل/بعد.
  - `blocks/Code`: `text-right` برای شماره خطوط (در بلوک کد بهتر است LTR باشد).
  - `heros/PostHero`: گرادیان `left-0` (پوشش کامل عرض، عملاً بی‌تأثیر).

---

## ۶. نحوه‌ی اجرا پس از اصلاحات

```bash
corepack enable            # فعال‌سازی pnpm (هم‌نسخه با packageManager)
pnpm install --frozen-lockfile
cp .env.example .env       # یا استفاده از .env آماده‌شده در این بررسی
# مقدار PAYLOAD_SECRET و POSTGRES_PASSWORD را تصادفی بگذارید
docker compose up -d postgres
pnpm dev                   # http://localhost:3000  (پنل در /admin)
```

---

## ۷. فایل‌های تغییر‌یافته
- `src/app/(frontend)/globals.css` — توکن‌های برند + focus ring برند + reduced-motion
- `src/components/Logo/Logo.tsx` — نشان و رنگ برند
- `src/Header/Component.client.tsx` — حذف فیلتر invert نامناسب
- `src/Header/Nav/index.tsx` — آیکون جستجو به رنگ برند
- `src/components/ui/select.tsx` — اصلاح RTL چِورون و پدینگ
- `.env` — ایجاد (gitignore‌شده، شامل مقادیر محلی)
