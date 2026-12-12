import Reveal from './Reveal';
import { QuoteIcon, HeartIcon } from './icons';

const VOICES = [
  {
    quote:
      'از روزی که با چرخ‌خان کار می‌کنیم، چرخه‌ی تحویل‌مان منظم‌تر و مشتری‌هایمان راضی‌تر شدند.',
    name: 'سارا محمدی',
    role: 'مدیر محصول، استارتاپ نوآور',
  },
  {
    quote:
      'شفافیت در قیمت و پشتیبانی واقعی‌شان بزرگ‌ترین دلیل ماندگاری ما با این برند است.',
    name: 'امیر حسینی',
    role: 'بنیان‌گذار فروشگاه آنلاین',
  },
  {
    quote:
      'کیفیتی که قول دادند دقیقاً همان چیزی بود که تحویل گرفتیم؛ بدون کم‌وکاست.',
    name: 'مریم رضایی',
    role: 'کارآفرین حوزه مد',
  },
];

export default function Testimonials() {
  return (
    <section id="voices" className="border-y border-border bg-muted/40 py-20 md:py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            صدای مشتریان
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            آن‌ها که چرخ را چرخاندند
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {VOICES.map((v, i) => (
            <Reveal key={v.name} delay={i * 80}>
              <figure className="surface flex h-full flex-col p-6">
                <QuoteIcon className="h-8 w-8 text-primary/70" />
                <blockquote className="mt-4 grow text-sm leading-relaxed">
                  {v.quote}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <HeartIcon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{v.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {v.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
