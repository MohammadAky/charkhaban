import { LogoMark, GitHubIcon, TelegramIcon, InstagramIcon } from './icons';

const COLUMNS = [
  {
    title: 'محصول',
    links: ['ویژگی‌ها', 'چرخه کار', 'قیمت‌گذاری', 'نمونه کارها'],
  },
  {
    title: 'شرکت',
    links: ['درباره ما', 'وبلاگ', 'فرصت‌های شغلی', 'تماس با ما'],
  },
  {
    title: 'پشتیبانی',
    links: ['مرکز راهنما', 'سوالات متداول', 'گزارش مشکل', 'شرایط و قوانین'],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <a href="#top" className="flex items-center gap-2 font-bold">
            <LogoMark className="h-8 w-8" />
            <span className="text-lg">چرخ‌خان</span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            برندی که دور تا دور با شماست — کیفیت، شفافیت و رشد پایدار در
            هر چرخش.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href="https://github.com/"
              aria-label="گیت‌هاب"
              className="btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-full border border-border p-0"
            >
              <GitHubIcon />
            </a>
            <a
              href="https://telegram.org/"
              aria-label="تلگرام"
              className="btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-full border border-border p-0"
            >
              <TelegramIcon />
            </a>
            <a
              href="https://instagram.com/"
              aria-label="اینستاگرام"
              className="btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-full border border-border p-0"
            >
              <InstagramIcon />
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold">{col.title}</h3>
            <ul className="mt-4 space-y-2">
              {col.links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} چرخ‌خان. تمامی حقوق محفوظ است.</p>
          <p>ساخته‌شده با رعایت اصول دسترسی‌پذیری و پشتیبانی کامل RTL</p>
        </div>
      </div>
    </footer>
  );
}
