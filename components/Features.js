import Reveal from './Reveal';
import { ShieldIcon, SparkleIcon, BoltIcon, ChartIcon } from './icons';

const FEATURES = [
  {
    icon: ShieldIcon,
    title: 'کیفیت بی‌رقیب',
    text: 'هر محصول چرخ‌خان در سه لایه کنترل کیفیت قرار می‌گیرد تا آرامش خیال داشته باشید.',
  },
  {
    icon: SparkleIcon,
    title: 'طراحی مدرن',
    text: 'زبان بصری یکپارچه و به‌روزی که با سلیقه‌ی مخاطب امروز هم‌راستاست.',
  },
  {
    icon: BoltIcon,
    title: 'سرعت و چابکی',
    text: 'فرآیندهای سریع و شفاف؛ از ثبت درخواست تا تحویل، بدون معطلی بی‌دلیل.',
  },
  {
    icon: ChartIcon,
    title: 'رشد پایدار',
    text: 'ابزارها و بینش‌هایی که به چرخه‌ی رشد بلندمدت کسب‌وکار شما کمک می‌کنند.',
  },
];

export default function Features() {
  return (
    <section id="features" className="container-page py-20 md:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          چرا چرخ‌خان
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          ارزشی که در هر چرخش حس می‌کنید
        </h2>
        <p className="mt-4 text-muted-foreground">
          تمرکز ما روی سه اصل ساده است: کیفیت، شفافیت و تجربه‌ای انسانی.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <Reveal key={f.title} delay={i * 80}>
              <article className="surface h-full p-6 transition-transform duration-200 hover:-translate-y-1">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.text}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
