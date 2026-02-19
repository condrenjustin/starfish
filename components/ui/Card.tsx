'use client';

import { ReactNode, KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

export default function Card({
  children,
  className = '',
  onClick,
  hoverable = false,
  padding = 'md',
}: CardProps) {
  const ageMode = useAppStore((s) => s.ageMode);
  const isKids = ageMode === 'kids';

  const paddingStyles = {
    sm: isKids ? 'p-4' : 'p-3',
    md: isKids ? 'p-6' : 'p-5',
    lg: isKids ? 'p-8' : 'p-6',
  };

  const baseStyles = `bg-[var(--color-surface-elevated)] border border-[var(--color-border)] shadow-sm ${paddingStyles[padding]}`;
  const radiusStyle = isKids ? 'rounded-[var(--radius-lg)]' : 'rounded-[var(--radius-md)]';
  const interactiveStyles = onClick ? 'cursor-pointer' : '';

  const isInteractive = onClick || hoverable;

  if (isInteractive) {
    return (
      <motion.div
        className={`${baseStyles} ${radiusStyle} ${interactiveStyles} ${className}`}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
          onClick
            ? (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={onClick ? { scale: 0.98 } : undefined}
        transition={{ type: 'spring' as const, stiffness: 300, damping: 20 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseStyles} ${radiusStyle} ${className}`}>
      {children}
    </div>
  );
}
