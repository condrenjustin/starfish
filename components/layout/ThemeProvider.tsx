'use client';

import { useEffect, ReactNode } from 'react';
import { useAppStore } from '@/stores/useAppStore';

interface ThemeProviderProps {
  children: ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const ageMode = useAppStore((s) => s.ageMode);

  useEffect(() => {
    if (ageMode) {
      document.documentElement.setAttribute('data-theme', ageMode);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [ageMode]);

  return <>{children}</>;
}
