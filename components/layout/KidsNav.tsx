'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import StarfishMascot from '@/components/ui/StarfishMascot';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from '@/hooks/useTranslation';

export default function KidsNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const navItems = [
    { href: '/program', label: t('nav.home'), icon: '🏠' },
    { href: '/exercises', label: t('nav.exercises'), icon: '💪' },
    { href: '/learn', label: t('nav.learn'), icon: '📚' },
    { href: '/progress', label: t('nav.progress'), icon: '⭐' },
    { href: '/about', label: t('nav.about'), icon: 'ℹ️' },
  ];

  return (
    <>
      {/* Top header */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface-elevated)] border-b border-[var(--color-border)] px-4 py-3">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <Link href="/program" className="flex items-center gap-2">
            <StarfishMascot size={36} expression="happy" animate={false} />
            <span className="text-xl font-bold text-[var(--color-secondary)]" style={{ fontFamily: 'var(--font-heading)' }}>
              Starfish
            </span>
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Bottom tab bar — iPad-optimized */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface-elevated)] border-t border-[var(--color-border)] pb-[env(safe-area-inset-bottom)]"
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex justify-around items-center max-w-lg mx-auto">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 py-3 px-4 min-w-[72px] touch-target transition-colors ${
                  isActive
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text-muted)]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="text-2xl" aria-hidden="true">{item.icon}</span>
                <span className="text-xs font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
