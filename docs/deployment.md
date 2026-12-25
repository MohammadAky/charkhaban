# راهنمای استقرار چرخابان از صفر تا انتشار

این راهنما برای یک سرور Linux، PostgreSQL 17 و یک نمونه Next.js است. پنل در `/admin` قرار دارد. Docker compose فعلی فقط دیتابیس را اجرا می‌کند؛ Dockerfile تولید هنوز موجود نیست. این سند به معنی تأیید آمادگی انتشار نیست.

## ۰ تا ۱۰: نسخه و زیرساخت

- commit کد را مشخص کنید؛ تغییرات نهایی فرانت کیان باید همراه اصلاحات بک‌اند باشند.
- Node مطابق engines فایل package.json و pnpm 10.32.1 نصب کنید. PostgreSQL client 17 برای backup/restore لازم است.
- کاربر سیستم بدون root، SSH با کلید، firewall و فضای پایدار آماده کنید. فقط SSH و HTTP/HTTPS عمومی باشند؛ PostgreSQL و Next.js عمومی نباشند.
- مخزن را clone و commit تأییدشده را checkout کنید. `pnpm install --frozen-lockfile` اجرا شود.

## ۱۰ تا ۲۵: محیط

`.env.example` را به `.env` کپی و مجوز خواندن را محدود کنید. DATABASE_URL، PAYLOAD_SECRET، PREVIEW_SECRET و CRON_SECRET را با مقادیر خصوصی قوی تنظیم کنید. NEXT_PUBLIC_SERVER_URL باید دامنه نهایی با https باشد. secretها را در Git نگذارید؛ secret نصب موجود را بدون بررسی وابستگی داده‌ها عوض نکنید.

POSTGRES_PASSWORD و DATABASE_URL باید هماهنگ باشند. `docker compose up -d postgres` پایگاه محلی را با volume پایدار اجرا می‌کند. رمز حاوی کاراکتر ویژه در URL باید encode شود. دیتابیس تست مجزا با نام منتهی به `_test` و TEST_DATABASE_URL لازم است.

برای بازیابی رمز پنل و اعلان داخلی، `SMTP_HOST`، `SMTP_PORT`، `SMTP_USER`، `SMTP_PASSWORD` و `SMTP_FROM` را از سرویس ایمیل تنظیم کنید. اتصال روی پورت ۴۶۵ با TLS و روی سایر پورت‌ها با STARTTLS انجام می‌شود. `INQUIRY_NOTIFICATION_TO` نشانی صندوق داخلی مسئول استعلام‌هاست. اعلان فقط ثبت درخواست را خبر می‌دهد و اطلاعات کاربر در پنل باقی می‌ماند. اگر ارسال اعلان خطا بدهد، استعلام در پنل می‌ماند و خطا در گزارش سرور ثبت می‌شود. برای پوشش این حالت، مسئول استعلام‌ها باید پنل را هم بررسی کند. بازیابی رمز با ایمیل در تولید به SMTP نیاز دارد.

## ۲۵ تا ۴۰: انتخاب روش ورود داده

### پایگاه خالی

در محیط production، پیش از build فرمان `NODE_ENV=production pnpm payload migrate` اجرا شود. `pnpm seed:company` مخصوص توسعه است و نباید روی production اجرا شود. محتوا از پنل ایجاد یا با انتقال کنترل‌شده وارد شود.

### انتقال محتوای موجود

طبق [راهنمای بکاپ و بازیابی](backup-restore.md)، بسته را بیرون public استخراج کنید؛ checksum را بررسی و فقط در دیتابیس خالی و پوشه رسانه جدید بازیابی کنید:

```sh
pnpm cms:restore --bundle /srv/transfer/bundle --database-env RESTORE_DATABASE_URL --media-dir /srv/charkhaban/public/media
```

RESTORE_DATABASE_URL و DATABASE_URL باید مقصد موردنظر باشند. بازیابی dump شامل schema است؛ ابتدا migration اولیه اجرا نکنید. اگر snapshot سابقه schema push یا ردیف dev دارد، baseline باید روی staging با migrationهای commitشده تطبیق داده شود؛ تا رفع این موضوع upgrade خودکار مجاز نیست. snapshot با تاریخچه migration معتبر فقط migrationهای جدید را دریافت می‌کند.

بسته shared-content شامل پیش‌نویس و تاریخچه نیز هست؛ مناسب انتشار عمومی GitHub نیست. نسخه owner-private-full شامل داده خصوصی است. برای انتقال موقت از GitHub فقط export بررسی‌شده محتوای منتشرشده یا دارایی دسترسی‌محدود استفاده کنید. هیچ dump یا بسته موجود بدون بازبینی منتشر نشود. کد به‌تنهایی مقاله‌های دیتابیس را منتقل نمی‌کند.

## ۴۰ تا ۵۵: کنترل پیش از build

```sh
pnpm lint
pnpm tsc --noEmit
pnpm generate:types
pnpm generate:importmap
pnpm test:int
pnpm test:e2e
NODE_ENV=production pnpm build
```

آزمون‌ها باید به دیتابیس اختصاصی اشاره کنند. Chromium با `pnpm exec playwright install chromium` نصب شود. تغییر ناخواسته types/importmap بررسی شود. build به دیتابیس و محتوای آماده دسترسی می‌خواهد. هنگام build و اجرای نسخهٔ عمومی، مقدار `NEXT_PUBLIC_SERVER_URL=https://charkhaban.com` را تنظیم کنید.

## ۵۵ تا ۷۰: اجرای پایدار

برنامه را زیر systemd با کاربر محدود، WorkingDirectory مسیر clone، EnvironmentFile مسیر خصوصی `.env`، NODE_ENV=production و Restart=on-failure اجرا کنید. ExecStart از مسیر مطلق pnpm و آرگومان‌های `start --hostname 127.0.0.1 --port 3000` استفاده کند. PATH باید Node و pnpm را شامل شود. `public/media` و cache برنامه برای همان کاربر قابل نوشتن و روی فضای پایدار باشند. فعلاً یک نمونه برنامه اجرا شود؛ چند نمونه نیازمند هماهنگی cache هستند.

پیش از عمومی کردن سایت، از تونل SSH به `/admin` وارد شوید و اولین مدیر را بسازید؛ رمز پیش‌فرضی وجود ندارد. نقش‌ها و دسترسی نویسنده/ویراستار را بررسی کنید.

## ۷۰ تا ۸۰: پراکسی و HTTPS

Nginx یا پراکسی معادل، HTTPS و تمدید خودکار گواهی را فراهم کند. upstream فقط 127.0.0.1:3000 باشد؛ Host و X-Forwarded-Proto منتقل شوند. در حالت تک پراکسی X-Forwarded-For را با IP اتصال بازنویسی کنید؛ به هدر ارسالی کاربر اعتماد نکنید. فقط بعد از این تنظیم TRUST_PROXY=true شود. دسترسی مستقیم به اپ بسته باشد. برای admin/login محدودیت نرخ و در صورت امکان VPN/IP policy قرار دهید. سقف upload با Payload هماهنگ باشد. پاسخ admin، API و preview در پراکسی cache نشود.

## ۸۰ تا ۹۰: آزمون staging و DNS

- `/api/health` باید 200 و status=ok بدهد؛ با قطع دیتابیس 503 و بدون جزئیات خصوصی باشد.
- خانه فارسی، lang=fa، dir=rtl، H1، محصولات، مقاله، دسته، پروژه، 404 و redirect بررسی شوند.
- در عرض 360px منو، فرم و عدم سرریز افقی بررسی شود.
- ایجاد/ویرایش پیش‌نویس، preview، انتشار، تغییر slug، unpublish و حذف را همراه invalidation کش تست کنید.
- تصاویر و گالری، canonical، robots و هر سه sitemap بررسی شوند؛ draft/noIndex وارد sitemap نشوند.
- استعلام آزمایشی با و بدون JavaScript در پنل ثبت شود و دریافت اعلان در صندوق داخلی تأیید شود. اعتبارسنجی، سهمیه درخواست و دسترسی نقش‌ها به استعلام‌ها بررسی شوند.
- مسئول سایت متن حریم خصوصی، مسیر تماس برای درخواست دسترسی/اصلاح/حذف، مدت نگهداری استعلام و چرخه پاک‌سازی نسخه‌های پشتیبان را پیش از انتشار مشخص کند.
- تیم محتوا اطلاعات تماس، مشخصات فنی، حقوق انتشار تصاویر، پروژه‌ها و کاتالوگ را روی داده‌های واقعی تأیید کند.
- پس از موفقیت staging، DNS را تغییر و HTTPS و مسیرها را دوباره بررسی کنید.

## ۹۰ تا ۱۰۰: نگهداری و بازگشت

در پنجره توقف ویرایش و آپلود، `pnpm cms:backup --output /srv/backups/UNIQUE-TIMESTAMP` اجرا کنید. PostgreSQL و تمام رسانه‌ها با هم نگهداری شوند؛ نسخه خارج سرور و دسترسی محدود لازم است. بازیابی روی دیتابیس و media مجزا تمرین و شمار رکوردها و تصاویر بررسی شود. صرف داشتن فایل backup کافی نیست.

فرمان `pnpm maintenance:inquiry-limits` با NODE_ENV=production روزانه توسط systemd timer یا cron و محیط خصوصی اجرا شود؛ هر اجرا حداکثر ۱۰۰۰ رکورد منقضی را پاک می‌کند. برای انتشار زمان‌بندی‌شده Payload، اجرای jobs با CRON_SECRET طبق مستندات نسخه نصب‌شده تنظیم و عملاً تست شود.

برای ارتقا، commit و backup قبلی ثبت، staging تست، backup تازه گرفته، برنامه متوقف و migrationهای جدید اجرا و سپس build/start شود. migration اجراشده را ویرایش نکنید. rollback کد فقط با schema سازگار مجاز است؛ در تغییر ناسازگار، backup قبل ارتقا را در مقصد تازه بازیابی کنید و از دست رفتن نوشته‌های بعد backup را در تصمیم بازگشت لحاظ کنید. سلامت، خطاهای برنامه، فضای دیسک، انقضای TLS و موفقیت backup پایش شوند.

## منابع رسمی

- [Payload Deployment](https://payloadcms.com/docs/production/deployment)
- [Payload Migrations](https://payloadcms.com/docs/database/migrations)
- [Next.js Self Hosting](https://nextjs.org/docs/app/guides/self-hosting)
