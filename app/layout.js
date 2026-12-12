import './globals.css';

export const metadata = {
  title: 'چرخ‌خان | برندی که دور تا دور با شماست',
  description:
    'چرخ‌خان؛ همراه چرخه‌ی رشد کسب‌وکار شما — کیفیت، شفافیت و تجربه‌ای که لایقش هستید.',
  keywords: ['چرخ‌خان', 'برند', 'لندینگ', 'ایران', 'charkhaban'],
  authors: [{ name: 'چرخ‌خان' }],
  openGraph: {
    title: 'چرخ‌خان | برندی که دور تا دور با شماست',
    description: 'همراه چرخه‌ی رشد کسب‌وکار شما.',
    locale: 'fa_IR',
    type: 'website',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0c111d' },
  ],
};

// اسکریپتِ پیش از رندر برای جلوگیری از فلش (FOUC) تم تاریک
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
