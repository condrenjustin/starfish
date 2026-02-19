'use client';

import { forwardRef, ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth = false, className = '', children, ...props }, ref) => {
    const ageMode = useAppStore((s) => s.ageMode);
    const isKids = ageMode === 'kids';

    const baseStyles = 'inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

    const sizeStyles: Record<ButtonSize, string> = {
      sm: isKids
        ? 'px-4 py-2 text-base rounded-[var(--radius-md)]'
        : 'px-3 py-1.5 text-sm rounded-[var(--radius-sm)]',
      md: isKids
        ? 'px-6 py-3 text-lg rounded-[var(--radius-lg)] min-h-[56px]'
        : 'px-5 py-2.5 text-base rounded-[var(--radius-md)] min-h-[44px]',
      lg: isKids
        ? 'px-8 py-4 text-xl rounded-[var(--radius-xl)] min-h-[64px]'
        : 'px-6 py-3 text-lg rounded-[var(--radius-lg)] min-h-[48px]',
    };

    const variantStyles: Record<ButtonVariant, string> = {
      primary: 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] focus-visible:ring-[var(--color-primary)]',
      secondary: 'bg-[var(--color-secondary)] text-white hover:opacity-90 focus-visible:ring-[var(--color-secondary)]',
      outline: 'border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white focus-visible:ring-[var(--color-primary)]',
      ghost: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] focus-visible:ring-[var(--color-primary)]',
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    return (
      <motion.button
        ref={ref}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${widthStyle} ${className}`}
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
