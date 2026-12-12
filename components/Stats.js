import Reveal from './Reveal';

const STATS = [
  { value: '+۵۰٬۰۰۰', label: 'کاربر فعال' },
  { value: '+۱۲۰', label: 'پروژه تحویل‌شده' },
  { value: '۹۹٪', label: 'رضایت مشتریان' },
  { value: '+۸', label: 'سال تجربه' },
];

export default function Stats() {
  return (
    <section id="stats" className="border-y border-border bg-muted/40">
      <div className="container-page grid grid-cols-2 gap-6 py-14 md:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 80} className="text-center">
            <div className="text-3xl font-extrabold text-primary sm:text-4xl">
              {s.value}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
