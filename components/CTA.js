import Reveal from './Reveal';
import { ArrowIcon } from './icons';

export default function CTA() {
  return (
    <section id="contact" className="container-page py-20 md:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-xl sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-accent/30 blur-2xl"
          />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">
            آماده‌اید چرخ را بچرخانید؟
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-primary-foreground/85">
            همین امروز با ما شروع کنید؛ مشاوره‌ی اولیه برای شما رایگان است.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="mailto:hello@charkhaban.ir"
              className="btn w-full bg-white text-primary hover:brightness-95 sm:w-auto"
            >
              درخواست مشاوره
              <ArrowIcon className="h-4 w-4" />
            </a>
            <a
              href="#features"
              className="btn w-full border border-white/40 text-primary-foreground hover:bg-white/10 sm:w-auto"
            >
              دیدن ویژگی‌ها
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
