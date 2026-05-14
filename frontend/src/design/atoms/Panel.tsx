import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional header rendered above the body with a subtle divider. */
  title?: ReactNode;
  /** Right-aligned action area next to the title. */
  actions?: ReactNode;
  /** Compact padding for dense sidebars. */
  dense?: boolean;
}

/**
 * Panel — non-elevated content container, primarily for sidebar sections
 * (AI Director, Cinematic config) and inline groupings inside pages.
 * Pair it with `GlassCard` when you need elevation.
 */
export function Panel({
  title,
  actions,
  dense = false,
  className,
  children,
  ...rest
}: PanelProps) {
  return (
    <section
      className={cn(
        'rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-white/[0.02]',
        className,
      )}
      {...rest}
    >
      {(title || actions) && (
        <header
          className={cn(
            'flex items-center justify-between gap-3 border-b border-[var(--vs-border)]',
            dense ? 'px-3 py-2' : 'px-4 py-3',
          )}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--vs-fg-muted)]">
            {title}
          </div>
          {actions && <div className="flex items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={dense ? 'p-3' : 'p-4'}>{children}</div>
    </section>
  );
}
