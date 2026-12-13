# بازیابی محتوای چرخابان روی سیستم دیگر یا سرور

این بسته شامل schema و داده‌های PostgreSQL، متن و نسخه‌های محتوا، تنظیمات و تمام فایل‌های آپلودی است. کد پروژه جداگانه از GitHub دریافت می‌شود. در `manifest.json` نسخه کد، نسخه بسته‌ها، شمار رکوردها، وضعیت migration و SHA-256 فایل‌ها ثبت شده است.

دو نوع بسته وجود دارد:

- `shared-content`: برای ارسال به همکار؛ حساب‌ها و نشست‌ها، استعلام‌ها و ارسال‌های فرم، محدودکننده‌ها، jobها، تنظیمات شخصی پنل و قفل‌های ویرایش حذف شده‌اند. مالکیت و رابطه نویسنده داخلی پاک می‌شود؛ محصولات، مقاله‌ها، صفحات، تنظیمات سایت و رسانه‌ها حفظ می‌شوند. پیش‌نویس‌ها و تاریخچه محتوای تحریریه داخل بسته هستند.
- `owner-private-full`: پشتیبان خصوصی کامل مالک؛ شامل حساب‌ها، hash رمز و داده‌های داخلی است. این نسخه را برای دوستتان نفرستید. secretها و فایل `.env` در هیچ بسته‌ای قرار ندارند؛ secretهای اصلی لازم برای فیلدهای رمزنگاری‌شده را جداگانه نگهداری کنید.

## پیش‌نیازها

Node مطابق `engines` در `package.json`، pnpm نسخه `10.32.1`، PostgreSQL نسخه `17` و ابزارهای `pg_dump` و `pg_restore` لازم‌اند. ابزارهای PostgreSQL باید روی PATH باشند یا پوشه bin آن‌ها در متغیر `PG_BIN` تنظیم شود. اگر از Docker استفاده می‌کنید، compose موجود فقط PostgreSQL را اجرا می‌کند؛ کلاینت‌ها باید در محیط اجرای فرمان‌های زیر نیز موجود باشند.

## مراحل برای دریافت‌کننده

1. مخزن `https://github.com/MohammadAky/charkhaban` و شاخه `arena/25cee4e9-charkhaban` را دریافت کنید. نسخه محتوا بر پایه commit ثبت‌شده در manifest است؛ آخرین نسخه همین شاخه ابزار backup را هم دارد و با همان schema سازگار است. سپس `pnpm install --frozen-lockfile` را اجرا کنید.
2. فایل `.tar.gz` را در یک پوشه خارج از `public` و `.git` استخراج کنید؛ مثلاً با `tar -xzf charkhaban-content-....tar.gz -C <destination>`. پوشه استخراج‌شده باید `database.dump`، `manifest.json`، `RESTORE.md` و `media/` داشته باشد. داده واقعی بسته نباید در Git ثبت شود.
3. از `.env.example` یک `.env` جدید بسازید. برای `PAYLOAD_SECRET`، `PREVIEW_SECRET` و `CRON_SECRET` مقدار تصادفی جدید و قوی تنظیم کنید. `.env` صاحب سایت را کپی نکنید. `NEXT_PUBLIC_SERVER_URL` برای اجرای محلی `http://localhost:3000` و در سرور دامنه واقعی است.
4. یک دیتابیس **خالی و مجزا** بسازید. `RESTORE_DATABASE_URL` و `DATABASE_URL` را در محیط محلی یا `.env` به همین دیتابیس مقصد تنظیم کنید. رمز در فرمان، چت یا مخزن نوشته نشود. نام متغیر به ابزار داده می‌شود و مقدار آن خوانده می‌شود.
   با Docker و volume تازه، پس از تنظیم `POSTGRES_PASSWORD` و اتصال مطابق `.env.example`، فرمان `docker compose up -d postgres` دیتابیس اولیه را می‌سازد. اگر volume قبلی دارید، یک دیتابیس جدید بسازید؛ داده موجود را حذف نکنید.
5. سرور برنامه در زمان بازیابی خاموش باشد. مسیر مقصد فایل‌های رسانه‌ای نباید وجود داشته باشد. در یک clone تازه معمولاً `public/media` هنوز وجود ندارد؛ اگر موجود است ابتدا آن را با نام دیگری نگه دارید. ابزار هیچ دیتابیس یا پوشه رسانه موجود را بازنویسی نمی‌کند.
6. از ریشه پروژه اجرا کنید؛ مسیرهای نمونه را با مسیر واقعی جایگزین کنید:

```text
pnpm cms:restore --bundle /absolute/extracted/bundle --database-env RESTORE_DATABASE_URL --media-dir /absolute/clone/public/media
```

روی ویندوز، مسیرها مثل `D:/Coding/charkhaban/public/media` هستند. مسیر دارای فاصله را داخل کوتیشن بگذارید. ابزار قبل از بازیابی، checksum تمام فایل‌ها و خالی بودن دیتابیس را بررسی می‌کند. بازیابی SQL در یک transaction انجام می‌شود و شمار رکوردهای مقصد با manifest مقایسه می‌شود.

7. دیتابیس و schema اکنون بازیابی شده‌اند؛ **`seed:company`، importer منابع و migration اولیه را دوباره اجرا نکنید.** تاریخچه migration فعلی داخل dump است. snapshot توسعه دارای ردیف `dev` است؛ برای upgradeهای بعدی باید baseline آن روی staging با migrationهای commitشده هم‌تراز شود. این بسته عمداً نام migration اجرا‌نشده را به سابقه اضافه نمی‌کند. راه‌اندازی فعلی با schema بازیابی‌شده به migrate اولیه نیاز ندارد.
8. برای آزمون مسیر production و جلوگیری از schema push، build و start را در محیط production اجرا کنید:

PowerShell:

```powershell
$env:NODE_ENV='production'
pnpm build
pnpm start
```

Linux/macOS:

```sh
NODE_ENV=production pnpm build
NODE_ENV=production pnpm start
```

9. `http://localhost:3000` و `/admin` را باز کنید. در بسته shared-content هیچ حسابی باقی نمانده؛ دریافت‌کننده باید اولین حساب را با ایمیل و رمز خودش ایجاد کند. اولین حساب در backend مدیر می‌شود. هیچ رمز مشترک یا پیش‌فرضی وجود ندارد. ایجاد حساب مدیر پیش از در دسترس عموم قرار دادن سرور انجام شود.

## گرفتن نسخه تازه توسط مالک

در زمان snapshot، ویرایش و آپلود محتوا را متوقف نگه دارید تا دیتابیس و فایل‌ها هم‌زمان سازگار باشند. ابزار تغییر فایل‌ها طی کپی را تشخیص می‌دهد، اما transaction بین PostgreSQL و filesystem وجود ندارد.

پشتیبان کامل در پوشه جدید:

```text
pnpm cms:backup --output backups/owner-private-NEW-TIMESTAMP
```

برای ساخت بسته قابل ارسال، یک دیتابیس scratch خالی و متفاوت بسازید و آدرسش را در `BACKUP_SCRATCH_DATABASE_URL` تنظیم کنید:

```text
pnpm cms:backup --output backups/share-NEW-TIMESTAMP --scratch-env BACKUP_SCRATCH_DATABASE_URL
```

ابزار ابتدا از مبدأ dump می‌گیرد، فقط روی scratch بازیابی می‌کند، داده‌های داخلی را فقط از آن کپی حذف می‌کند و dump اشتراکی می‌سازد. دیتابیس اصلی تغییر نمی‌کند. دیتابیس scratch بعد از کار باقی می‌ماند؛ پس از بررسی می‌توان آن را جداگانه حذف کرد. برای فایل قابل ارسال، کل پوشه خروجی را با `tar -czf <archive.tar.gz> -C backups <bundle-folder>` فشرده کنید. فایل `.sha256` آرشیو را هم همراهش بفرستید. پوشه‌های `backups` از Git مستثنا هستند.

## نکات سرور

برای اولین استقرار، علاوه بر این بازیابی، تنظیم HTTPS، SMTP، محدودیت دسترسی مدیر، فضای پایدار رسانه، پشتیبان‌گیری و cron لازم است. قبل از DNS روی staging متن فارسی، محصولات و مقاله‌ها، تصاویر، فرم استعلام، canonical و health/readiness را بررسی کنید. بازیابی بسته روی ماشین فعلی جای آزمون میزبان نهایی را نمی‌گیرد. اسکریپت restore فقط پایگاه خالی می‌پذیرد و ابزار جایگزین کردن production فعال نیست.

اگر انتقال در میانه کپی filesystem شکست بخورد، پوشه موقت `media.restore-...` ممکن است باقی بماند. قبل از تلاش دوباره وضعیت دیتابیس و فایل‌ها را بررسی کنید و برای آزمون، مقصد تازه انتخاب کنید؛ ابزار برای جلوگیری از تخریب روی مقصد نیمه‌پر ادامه نمی‌دهد.

## منابع

[pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html)، [pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html)، [Payload migrations](https://payloadcms.com/docs/database/migrations). پیش‌نویس ساده راهنما با OpenCode تهیه و متناسب با ابزار اجراشده بازبینی شده است.
