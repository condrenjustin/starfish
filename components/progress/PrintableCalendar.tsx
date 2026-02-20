'use client';

import { useState, useRef, useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { dirArrow } from '@/lib/i18n';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';

export default function PrintableCalendar() {
  const ageMode = useAppStore((s) => s.ageMode);
  const completedSessions = useAppStore((s) => s.completedSessions);
  const { t, language, locale } = useTranslation();
  const isKids = ageMode === 'kids';
  const calendarRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  // Locale-aware month and day names
  const monthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(viewYear, viewMonth)),
    [locale, viewYear, viewMonth],
  );
  const dayNames = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        // Jan 4 2026 is a Sunday
        const date = new Date(2026, 0, 4 + i);
        return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);
      }),
    [locale],
  );

  // Calendar data
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const completedSet = new Set(completedSessions);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Count completed days in current view
  const completedInMonth = Array.from({ length: daysInMonth }, (_, i) => {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return completedSet.has(dateStr);
  }).filter(Boolean).length;

  return (
    <div>
      {/* Screen version */}
      <div className="print:hidden">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors touch-target"
            aria-label={t('calendar.prev_month')}
          >
            {dirArrow('back', language)}
          </button>
          <h3
            className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {monthName} {viewYear}
          </h3>
          <button
            onClick={nextMonth}
            className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors touch-target"
            aria-label={t('calendar.next_month')}
          >
            {dirArrow('forward', language)}
          </button>
        </div>

        {/* Stats */}
        <p className="text-sm text-[var(--color-text-muted)] text-center mb-4">
          {t('calendar.completed_days', { completed: completedInMonth, total: daysInMonth })}
        </p>
      </div>

      {/* Calendar grid — shared between screen and print */}
      <div ref={calendarRef}>
        {/* Print header (hidden on screen) */}
        <div className="hidden print:block text-center mb-6">
          <h2 className="text-2xl font-bold">{t('calendar.print_title')}</h2>
          <p className="text-lg mt-1">{monthName} {viewYear}</p>
          <p className="text-sm text-gray-500 mt-1">{t('calendar.print_subtitle')}</p>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {dayNames.map((day) => (
            <div
              key={day}
              className={`text-center py-1 text-xs font-medium text-[var(--color-text-muted)] print:text-gray-500`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells for days before the 1st */}
          {Array.from({ length: firstDay }, (_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isCompleted = completedSet.has(dateStr);
            const isToday =
              day === now.getDate() &&
              viewMonth === now.getMonth() &&
              viewYear === now.getFullYear();

            return (
              <div
                key={day}
                className={`aspect-square flex flex-col items-center justify-center rounded-[var(--radius-sm)] border text-sm transition-colors print:border-gray-300 ${
                  isCompleted
                    ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)]/30 print:bg-green-50 print:border-green-300'
                    : isToday
                    ? 'border-[var(--color-primary)] border-2 print:border-blue-400 print:border-2'
                    : 'border-[var(--color-border)]'
                }`}
              >
                <span
                  className={`font-medium ${
                    isCompleted
                      ? 'text-[var(--color-primary)] print:text-green-700'
                      : isToday
                      ? 'text-[var(--color-primary)] font-bold print:text-blue-600'
                      : 'text-[var(--color-text)] print:text-gray-700'
                  } ${isKids ? 'text-base' : 'text-sm'}`}
                >
                  {day}
                </span>
                {isCompleted && (
                  <span className="text-xs print:text-green-600">
                    {isKids ? '⭐' : '✓'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Print footer */}
        <div className="hidden print:block mt-6 text-center text-xs text-gray-400">
          <p>{t('calendar.print_footer_1')}</p>
          <p className="mt-1">
            {t('calendar.print_footer_2')}
          </p>
        </div>
      </div>

      {/* Print button (hidden in print) */}
      <div className="mt-6 print:hidden">
        <Button variant="outline" size="md" fullWidth onClick={handlePrint}>
          {t(`calendar.print_button_${ageMode}`)}
        </Button>
      </div>
    </div>
  );
}
