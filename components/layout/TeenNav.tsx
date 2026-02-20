'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AgeModeSwitcher from './AgeModeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from '@/hooks/useTranslation';

export default function TeenNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const navItems = [
    { href: '/program', label: t('nav.my_program') },
    { href: '/exercises', label: t('nav.exercises') },
    { href: '/learn', label: t('nav.learn') },
    { href: '/progress', label: t('nav.progress') },
    { href: '/about', label: t('nav.about') },
  ];

  return (
    <header
      className="sticky top-0 z-40 bg-[var(--color-surface-elevated)] border-b border-[var(--color-border)]"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-between max-w-5xl mx-auto px-6 py-3">
        {/* Logo */}
        <Link
          href="/program"
          className="text-lg font-semibold text-[var(--color-primary)]"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Starfish
        </Link>

        {/* Nav links — visible on tablet+ */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Switchers */}
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher />
          <AgeModeSwitcher />
        </div>
      </div>

      {/* Mobile bottom tabs for teens */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface-elevated)] border-t border-[var(--color-border)] pb-[env(safe-area-inset-bottom)]"
        aria-label="Mobile navigation"
      >
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 py-3 px-3 text-xs font-medium min-h-[44px] transition-colors ${
                  isActive
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text-muted)]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
