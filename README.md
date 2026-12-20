# چرخابان

وب‌سایت فارسی چرخابان با Next.js App Router، Payload و PostgreSQL.

## اجرای محلی

1. Node مطابق engines در package.json و pnpm 10.32.1 را آماده کنید.
2. pnpm install --frozen-lockfile را اجرا کنید.
3. .env.example را به .env کپی کنید و رمز دیتابیس و PAYLOAD_SECRET و PREVIEW_SECRET را با مقادیر تصادفی تنظیم کنید.
4. DATABASE_URL را با نام کاربر، رمز و پورت PostgreSQL یکسان تنظیم کنید.
5. docker compose up -d postgres و سپس pnpm seed:company را اجرا کنید.
6. pnpm dev را اجرا کنید. صفحه اصلی روی / و پنل روی /admin قرار دارد.

seed:company مخصوص توسعه است. اطلاعات اولیه را ایجاد می‌کند و رکوردهای ویرایش‌شده موجود را جایگزین نمی‌کند.
اگر بسته محتوای فعلی را دریافت کرده‌اید، به‌جای seed از [راهنمای بازیابی](docs/backup-restore.md) استفاده کنید؛ این بسته شامل دیتابیس و فایل‌های رسانه‌ای است.
خانه از Site Settings مدیریت می‌شود. داده‌های محصولات، صفحات و مقالات از مجموعه‌های مربوط به خودشان می‌آیند.
فهرست محتوای سند Word و مسیر هر صفحه در docs/content-map.md ثبت شده است.

## بررسی‌ها

TEST_DATABASE_URL باید به یک دیتابیس جدا با نام منتهی به _test اشاره کند.

- pnpm lint
- pnpm tsc --noEmit
- pnpm generate:types
- pnpm generate:importmap
- pnpm test:int
- pnpm test:e2e
- pnpm build

برای تست مرورگر، Chromium را با pnpm exec playwright install chromium دریافت کنید.
می‌توان PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH را به فایل اجرایی مرورگر Chromium سازگار، مانند Opera GX، تنظیم کرد.
تست‌ها در پوشه .next-e2e با داده‌های اختصاصی ساخته و اجرا می‌شوند. سرور توسعه اصلی متوقف نمی‌شود.
متغیر NEXT_BUILD_DIR برای جداسازی خروجی build پیش‌نمایش قابل استفاده است.

## فرم‌ها

استعلام‌ها با اعتبارسنجی سرور، honeypot و محدودکننده اتمی در PostgreSQL ثبت می‌شوند.
اطلاعات ثبت‌شده فقط برای مدیر و ویراستار قابل خواندن است.
سرویس ارسال اعلان ایمیل هنوز تنظیم نشده است.
در اجرای مستقیم، سهمیه درخواست‌ها مشترک است. TRUST_PROXY را فقط پشت پراکسی کنترل‌شده‌ای فعال کنید که X-Forwarded-For را بازنویسی می‌کند.
برای داده‌های منقضی محدودکننده، پاک‌سازی دوره‌ای در برنامه عملیاتی سرور تعریف شود.

## پایگاه داده و انتشار

مهاجرت اولیه در src/cms/migrations ثبت شده و روی دیتابیس خالی مجزا آزمایش شده است.
پیش از انتشار، بکاپ بگیرید و pnpm payload migrate را روی محیط هدف اجرا کنید.
Schema push در production خاموش است.
بکاپ و بازیابی محلی با `pnpm cms:backup` و `pnpm cms:restore` قابل انجام است؛ جزئیات و محدودیت baseline در [راهنمای بازیابی](docs/backup-restore.md) آمده است. روی دیتابیس بازیابی‌شده migration اولیه را دوباره اجرا نکنید.
روی VPS اولیه، اجرای native با systemd، بکاپ روزانه و آزمون بازیابی راه‌اندازی شده‌اند؛ جزئیات و محدودیت‌ها در [وضعیت سرور](docs/server-deployment.md) ثبت شده است. Dockerfile تولید هنوز آماده نیست. HTTPS دامنه و SMTP واقعی باید پیش از تکمیل انتشار تنظیم و بررسی شوند.
کاتالوگ فعلی تا اصلاح بصری و تأیید انتشار دانلود عمومی ندارد. درخواست کاتالوگ از فرم قابل ثبت است.
محتوای انگلیسی به مرحله بعد موکول شده است.

## مستندات

- [راهنمای دیپلوی](docs/deployment.md) و [وضعیت سرور و سرویس‌های عملیاتی](docs/server-deployment.md)
- docs/domain.md تصمیم‌های دامنه و محصول
- docs/content-map.md سرفصل‌ها و مسیرهای ۳۲ محصول
- docs/site-checklist.md چک‌لیست تحویل فعلی
- docs/changes-site-release.txt فهرست فایل‌های این مرحله
