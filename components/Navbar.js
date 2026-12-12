'use client';

import { useEffect, useState } from 'react';
import { LogoMark, MenuIcon, CloseIcon, ArrowIcon } from './icons';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { href: '#features', label: 'ویژگی‌ها' },
  { href: '#stats', label: 'دستاوردها' },
  { href: '#how', label: 'چرخه کار' },
  { href: '#voices', label: 'نظرات' },
  { href: '#contact', label: 'تماس' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // قفل اسکرول پس‌زمینه هنگام باز بودن منوی موبایل
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-border bg-background/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4">
        {/* لوگو */}
        <a href="#top" className="flex items-center gap-2 font-bold" aria-label="چرخ‌خان — صفحه اصلی">
          <LogoMark className="h-9 w-9" />
          <span className="text-lg tracking-tight">چرخ‌خان</span>
        </a>

        {/* منوی دسکتاپ */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* اقدامات */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href="#contact" className="btn btn-primary hidden sm:inline-flex">
            همکاری با ما
            <ArrowIcon className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={open}
            className="btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-full border border-border p-0 md:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* منوی موبایل */}
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <ul className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 text-base text-foreground transition-colors hover:bg-muted"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-2">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="btn btn-primary w-full"
              >
                همکاری با ما
                <ArrowIcon className="h-4 w-4" />
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
