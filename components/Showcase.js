import Reveal from './Reveal';
import { UsersIcon, BoltIcon, ChartIcon } from './icons';

const STEPS = [
  {
    icon: UsersIcon,
    title: 'شناخت نیاز',
    text: 'با گوش دادن به شما، دقیقاً می‌فهمیم چه چرخی قرار است بچرخد و چه هدفی دارید.',
  },
  {
    icon: BoltIcon,
    title: 'طراحی و اجرا',
    text: 'تیم ما ایده را با چابکی به نمونه‌ای ملموس و باکیفیت تبدیل می‌کند.',
  },
  {
    icon: ChartIcon,
    title: 'رشد و توسعه',
    text: 'پس از تحویل، با بینش و پشتیبانی در کنار شما می‌مانیم تا بزرگ‌تر شوید.',
  },
];

export default function Showcase() {
  return (
    <section id="how" className="container-page py-20 md:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          چرخه کار
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          سه گام تا چرخش موفق
        </h2>
      </Reveal>

      <div className="relative mt-14">
        {/* خط اتصال (در دسکتاپ) */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-8 hidden h-0.5 w-2/3 -translate-x-1/2 bg-border md:block"
        />
        <ol className="grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal as="li" key={s.title} delay={i * 120} className="relative text-center">
                <span className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <Icon className="h-7 w-7" />
                </span>
                <span className="mt-4 inline-block text-sm font-semibold text-primary">
                  گام {i + 1}
                </span>
                <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {s.text}
                </p>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
