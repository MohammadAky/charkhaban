# گزارش آماده‌سازی VPS

## Changed files

- `.gitignore`: نادیده‌گرفتن رسانه چه به‌صورت پوشه و چه symlink.
- `README.md`: پیوند به مستندات استقرار.
- `src/cms/maintenance/content-backup.mjs`: کپی مستقل رسانه پایدار در بکاپ به‌جای نگهداری symlink.
- `ops/backup.sh`
- `ops/charkhaban.service`
- `ops/charkhaban-backup.service`
- `ops/charkhaban-backup.timer`
- `ops/charkhaban-maintenance.service`
- `ops/charkhaban-maintenance.timer`
- `ops/charkhaban-jobs.service`
- `ops/charkhaban-jobs.timer`
- `ops/run-jobs.mjs`
- `ops/nginx-https.conf.example`
- `ops/nginx-ir-redirect.conf.example`
- `ops/nginx-proxy.conf`
- `docs/server-deployment.md`: مسیرها، baseline، بازیابی، نگهداری و مراحل عمومی‌کردن.
- `docs/server-deployment-report.md`: این گزارش.

## Validation

- `pnpm install --frozen-lockfile` روی سرور: موفق با pnpm 10.32.1. نصب محلی نیز با همین نسخه و lockfile موجود انجام شد.
- `pnpm lint` روی سرور: صفر خطا؛ یک هشدار eslint-disable بلااستفاده در InitTheme موجود است.
- `pnpm tsc --noEmit` روی سرور و اجرای مستقیم tsc محلی: موفق.
- `pnpm generate:types` و `pnpm generate:importmap`: موفق؛ تغییر schema یا types ایجاد نشد.
- `pnpm test:int` روی PostgreSQL مجزا: هر ۵۰ تست در ۱۲ فایل موفق.
- تست هدفمند `content-backup.int.spec.ts` پس از اصلاح بکاپ: ۷ تست موفق.
- اجرای کامل Playwright با config موقت متصل به سرور و دیتابیس مستقل از طریق SSH: هر ۸۰ تست موفق، شامل فرم native/JavaScript، ورود ویراستار، 404، redirect، تصویرها و عرض‌های 320 تا 1440px. مرورگر Opera GX محلی استفاده شد؛ Node runner محلی 24.21.0 و Node وب‌سرور 24.24.0 بود. Node محلی پایین‌تر از engines پروژه است و بهتر است در محیط توسعه ارتقا یابد.
- اجرای migration روی دیتابیس خالی و مقایسه schema با snapshot: موفق؛ پذیرش baseline در سند عملیاتی توضیح داده شده است.
- `NODE_ENV=production pnpm build`: موفق با Turbopack و PostgreSQL واقعی؛ برنامه تحت systemd اجرا شد.
- smoke واقعی مرورگر با Opera GX در عرض 360px: خانه، محصول، دسته، فهرست محصولات، مقاله، فهرست مقالات، تماس و حریم خصوصی HTTP 200، H1، fa/rtl، بدون سرریز افقی و بدون pageerror داشتند. تصویرهای بررسی‌شده نیز بارگذاری شدند.
- `/api/health`: وضعیت 200؛ API کاربران و استعلام‌ها برای ناشناس 403؛ فرم نامعتبر 400.
- بکاپ تازه با media دارای symlink و restore روی مقصد خالی: checksum و شمار رکوردها تطبیق داشتند؛ خود پوشه media بکاپ symlink نبود.
- اجرای دستی سرویس‌های backup، maintenance و jobs: موفق؛ runner jobs پاسخ 200 داد. اجرای یک انتشار زمان‌بندی‌شده واقعی هنوز مستقلاً آزموده نشده است.
- `nginx -t`: موفق. بررسی systemd unitها انجام شد؛ پیام‌های deprecation مربوط به unitهای xfs خود سیستم‌عامل بودند.
- دانلود Chromium روی VPS و کامپیوتر با HTTP 403 محدودیت منطقه‌ای مواجه شد؛ بررسی مرورگر از Opera محلی و تونل SSH استفاده کرد.
- build اول نسخه تست به‌علت resolution وابستگی‌های اشتراکی خارج از root Turbopack کامل نشد. پوشه‌های موقت از محدوده TypeScript خارج و build مستقل با Webpack موفق شد؛ سرور تست فقط روی loopback اجرا شد. build تولید با Turbopack این مشکل را نداشت.
- `git diff --check`: موفق.

## Dependencies

None در package.json و lockfile این تسک. وابستگی‌های commit جدید کیان با frozen-lockfile نصب شدند. پیش‌نیازهای سیستم شامل Node، pnpm، PostgreSQL/client، Nginx، Certbot و کتابخانه‌های مرورگر نصب شدند.

## Remaining issues

- DNS هنوز به میزبان قدیمی اشاره می‌کند؛ HTTPS و دسترسی عمومی سایت فعال نشده‌اند. فعلاً از تونل localhost:3140 استفاده می‌شود.
- مالک حساب admin اولیه را ساخته است؛ اطلاعات ورود دریافت یا در مخزن ثبت نشده‌اند.
- HTTPS و redirect دامنه دوم .ir هنوز به DNS صحیح و صدور گواهی وابسته‌اند. نمونه تنظیمات آماده است ولی نصب فعال نشده است.
- در E2E هشدار deprecation مربوط به هم‌زمانی client.query از pg و در lint یک eslint-disable بلااستفاده دیده شد؛ تست‌ها با این هشدارها پاس شدند.
- SMTP واقعی، اعلان ایمیلی، انتقال خودکار بکاپ خارج سرور، هشدار خطا و retention باقی‌اند. یک کپی دستی خصوصی بکاپ خارج VPS روی کامپیوتر مالک نگهداری شد.
- پیش از عمومی‌کردن، HTTPS، www redirect و مسیرهای اصلی باید از شبکه عمومی دوباره تست شوند.
