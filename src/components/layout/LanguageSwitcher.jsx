'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';

const LOCALES = ['en', 'hi', 'gu', 'mr'];

export function LanguageSwitcher({ className = '' }) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations('languages');
  const tCommon = useTranslations('common');

  const handleChange = (e) => {
    const nextLocale = e.target.value;
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Globe className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground" />
      <select
        aria-label={tCommon('language')}
        value={locale}
        onChange={handleChange}
        className="min-h-[44px] appearance-none rounded-lg border border-border bg-surface pl-8 pr-7 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-surface-muted focus:border-primary focus:outline-none cursor-pointer"
      >
        {LOCALES.map((loc) => (
          <option key={loc} value={loc}>
            {t(loc)}
          </option>
        ))}
      </select>
    </div>
  );
}
