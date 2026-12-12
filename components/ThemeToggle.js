'use client';

import { useEffect, useState } from 'react';
import { SunIcon, MoonIcon } from './icons';

export default function ThemeToggle({ className = '' }) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch (e) {
      /* بی‌خیال در صورت عدم دسترسی */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
      aria-pressed={mounted ? isDark : undefined}
      className={`btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-full border border-border p-0 ${className}`}
    >
      {/* قبل از mount آیکون خنثی نمایش داده می‌شود تا هم‌ترازی حفظ شود */}
      {mounted && isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
