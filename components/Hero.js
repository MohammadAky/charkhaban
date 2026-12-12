import Reveal from './Reveal';
import { ArrowIcon, SparkleIcon } from './icons';

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* پس‌زمینه گرادیانی ملایم (بدون گرادیان بنفش/صورتیِ کلیشه‌ای AI) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-accent/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="container-page grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
        {/* متن */}
        <div className="text-center md:text-right">
          <Reveal className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground">
            <SparkleIcon className="h-4 w-4 text-primary" />
            برند نوآورانه‌ی ایرانی
          </Reveal>

          <Reveal
            as="h1"
            delay={80}
            className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl"
          >
            چرخ‌خان؛ همراه{' '}
            <span className="text-primary">چرخه‌ی رشد</span> شما
          </Reveal>

          <Reveal
            as="p"
            delay={160}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:mx-0 md:text-lg"
          >
            ما محصولات و خدماتی می‌سازیم که چرخ کسب‌وکار شما را به پیش
            می‌راند — با کیفیت، شفافیت و تجربه‌ای که لایقش هستید.
          </Reveal>

          <Reveal delay={240} className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
            <a href="#contact" className="btn btn-primary w-full sm:w-auto">
              همکاری با ما
              <ArrowIcon className="h-4 w-4" />
            </a>
            <a href="#features" className="btn btn-ghost w-full sm:w-auto">
              بیشتر بدانید
            </a>
          </Reveal>

          <Reveal delay={320} className="mt-10 flex items-center justify-center gap-6 text-sm text-muted-foreground md:justify-start">
            <span>✓ بدون قرارداد پیچیده</span>
            <span>✓ پشتیبانی واقعی</span>
          </Reveal>
        </div>

        {/* تصویر/نماد بصری */}
        <Reveal delay={200} className="flex justify-center">
          <WheelVisual />
        </Reveal>
      </div>
    </section>
  );
}

function WheelVisual() {
  return (
    <div className="relative h-72 w-72 sm:h-80 sm:w-80">
      <div className="absolute inset-0 animate-float">
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="wh" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--accent))" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="92" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="2" />
          <g stroke="url(#wh)" strokeWidth="4" fill="none" opacity="0.9">
            <circle cx="100" cy="100" r="78" />
            <circle cx="100" cy="100" r="50" />
          </g>
          <g className="origin-center animate-spin-slow" style={{ transformBox: 'fill-box' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={i}
                x1="100"
                y1="22"
                x2="100"
                y2="178"
                stroke="url(#wh)"
                strokeWidth="3"
                opacity="0.55"
                transform={`rotate(${i * 45} 100 100)`}
              />
            ))}
          </g>
          <circle cx="100" cy="100" r="16" fill="url(#wh)" />
        </svg>
      </div>
      {/* کارت شناور کوچک (تأکید بصری) */}
      <div className="surface absolute -bottom-2 -left-2 animate-float px-4 py-3 text-sm shadow-lg" style={{ animationDelay: '1.2s' }}>
        <span className="font-semibold text-primary">+۵۰٬۰۰۰</span> کاربر فعال
      </div>
    </div>
  );
}
