import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { Locale } from '@/core/types';
import { useI18n, type I18nValue } from '@/core/i18n';

type LayoutProps = {
  children: ReactNode;
  locale?: Locale;
  setLocale?: (l: Locale) => void;
  theme?: 'dark' | 'light';
  toggleTheme?: () => void;
};

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-surface-50 dark:bg-ink-900 text-surface-800 dark:text-surface-200">
      <div className="relative isolate h-full max-h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-surface-100 dark:from-ink-850 to-surface-50 dark:to-ink-900 opacity-60" />
        {children}
      </div>
    </div>
  );
}

type HeaderProps = {
  i18n: I18nValue;
};

export function Header({ i18n }: HeaderProps) {
  const { locale, dir, t, setLocale } = i18n;
  const isRTL = dir === 'rtl';

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 h-14 border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 backdrop-blur supports-[backdrop-filter]:bg-surface-50/75"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="flex h-full items-center justify-between px-4">
        <button
          className="text-lg font-bold text-brand-600 dark:text-brand-400"
          onClick={() => (window.location.hash = '#/')}
          aria-label={t('app.name')}
        >
          {t('app.name')}
        </button>

        <nav className="flex items-center gap-2">
          <select
            value={locale}
            onChange={e => setLocale(e.target.value as Locale)}
            className="rounded-md border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="Language"
          >
            <option value="ar">العربية</option>
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="tr">Türkçe</option>
          </select>
        </nav>
      </div>
    </header>
  );
}

export function NavBar({ i18n }: { i18n: I18nValue }) {
  const { t } = i18n;

  const items = [
    { href: '#/', label: t('nav.home') },
    { href: '#/photos', label: t('nav.photos') },
    { href: '#/video', label: t('nav.video') },
    { href: '#/chat', label: t('nav.chat') },
    { href: '#/tasks', label: t('nav.tasks') },
    { href: '#/agents', label: t('nav.agents') },
    { href: '#/ads', label: t('nav.ads') },
    { href: '#/connect', label: t('nav.connect') },
    { href: '#/maps', label: t('nav.maps') },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 h-14 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 md:hidden">
      <ul className="flex h-full items-center justify-center gap-4">
        {items.map(item => (
          <li key={item.href}>
            <a
              href={item.href}
              className="text-xs text-surface-600 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400"
              aria-label={item.label}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col pb-14 md:pb-0 md:pl-14">
      <div className="flex-1 overflow-y-auto pt-14 md:pt-0">
        <div className="mx-auto max-w-4xx px-4">{children}</div>
      </div>
    </div>
  );
}