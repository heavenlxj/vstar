import type { ComponentType, ReactNode } from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /** Lucide icon component or any element with consistent sizing. */
  icon?: ComponentType<LucideProps> | ReactNode;
  /** Eyebrow text above the title (small caps). */
  eyebrow?: ReactNode;
  /** Title — short, action-oriented. */
  title: ReactNode;
  /** Body copy explaining what to do next. */
  description?: ReactNode;
  /** Primary CTA (e.g. <button>). */
  primaryAction?: ReactNode;
  /** Secondary CTA. */
  secondaryAction?: ReactNode;
  /** Container className override. */
  className?: string;
  /** Vertical density. `cozy` for large empty pages, `compact` for inline. */
  size?: 'compact' | 'cozy';
}

/**
 * EmptyState — replaces ad-hoc empty placeholders across pages.
 * Three slots: icon, copy, actions. Stylistically aligned with GlassCard.
 */
export function EmptyState({
  icon: Icon,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
  size = 'cozy',
}: EmptyStateProps) {
  const pad = size === 'compact' ? 'py-10 px-6' : 'py-16 px-8';
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'rounded-[var(--vs-radius-lg)] border border-[var(--vs-border)] bg-white/[0.02]',
        pad,
        className,
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-[var(--vs-fg-subtle)]">
          {typeof Icon === 'function' ? <Icon className="h-6 w-6" /> : Icon}
        </div>
      )}
      {eyebrow && (
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--vs-fg-faint)]">
          {eyebrow}
        </div>
      )}
      <h3 className="text-lg font-semibold text-[var(--vs-fg)]">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-[var(--vs-fg-muted)]">{description}</p>
      )}
      {(primaryAction || secondaryAction) && (
        <div className="mt-6 flex items-center gap-2">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
