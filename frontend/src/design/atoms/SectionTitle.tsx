import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional small label rendered above the title (e.g. "STORYBOARD"). */
  eyebrow?: ReactNode;
  /** Optional secondary text shown muted under the title. */
  subtitle?: ReactNode;
  /** Right-side actions (buttons, badges). */
  actions?: ReactNode;
  /** Compact = page subsection; default = page-level h1 style. */
  size?: 'sm' | 'md' | 'lg';
}

const sizeClass: Record<NonNullable<SectionTitleProps['size']>, { title: string; gap: string }> = {
  sm: { title: 'text-base font-semibold', gap: 'mb-3' },
  md: { title: 'text-lg font-semibold', gap: 'mb-4' },
  lg: { title: 'text-2xl font-bold', gap: 'mb-6' },
};

/**
 * SectionTitle — page / sub-section header.
 * Provides consistent spacing, eyebrow, subtitle and trailing actions.
 */
export function SectionTitle({
  eyebrow,
  subtitle,
  actions,
  size = 'lg',
  className,
  children,
  ...rest
}: SectionTitleProps) {
  const { title: tCls, gap } = sizeClass[size];
  return (
    <div className={cn('flex items-end justify-between', gap, className)} {...rest}>
      <div>
        {eyebrow && (
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--vs-fg-faint)]">
            {eyebrow}
          </div>
        )}
        <h2 className={cn(tCls, 'text-[var(--vs-fg)]')}>{children}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--vs-fg-muted)]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
