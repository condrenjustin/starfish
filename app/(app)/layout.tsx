'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import KidsNav from '@/components/layout/KidsNav';
import TeenNav from '@/components/layout/TeenNav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);

  // Redirect to landing if no age mode selected
  useEffect(() => {
    if (ageMode === null) {
      router.push('/');
    }
  }, [ageMode, router]);

  if (!ageMode) {
    return null;
  }

  return (
    <div className="min-h-screen pb-20 md:pb-4">
      {ageMode === 'kids' ? <KidsNav /> : <TeenNav />}
      <div className="pt-4">
        {children}
      </div>
    </div>
  );
}
