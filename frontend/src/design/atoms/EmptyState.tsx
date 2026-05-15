import {
  createElement,
  isValidElement,
  type ComponentType,
  type ReactNode,
} from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Shorthand for a default-styled CTA button when you don't want to pass JSX. */
export interface EmptyStateActionSpec {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  /** Lucide icon component, pre-rendered element, or any small visual. */
  icon?: ComponentType<LucideProps> | ReactNode;
  /** Eyebrow text above the title (small caps). */
  eyebrow?: ReactNode;
  /** Title — short, action-oriented. */
  title: ReactNode;
  /** Body copy explaining what to do next. */
  description?: ReactNode;
  /** Primary CTA — JSX or `{ label, onClick }` shorthand. */
  primaryAction?: ReactNode | EmptyStateActionSpec;
  /** Secondary CTA — same as primary. */
  secondaryAction?: ReactNode | EmptyStateActionSpec;
  /** Container className override. */
  className?: string;
  /** Vertical density. `cozy` for large empty pages, `compact` for inline. */
  size?: 'compact' | 'cozy';
}

function isReactComponent(thing: unknown): thing is ComponentType<LucideProps> {
  if (typeof thing === 'function') return true;
  return (
    typeof thing === 'object' &&
    thing !== null &&
    '$$typeof' in thing &&
    ('render' in thing || 'type' in thing)
  );
}

function renderIcon(icon: ComponentType<LucideProps> | ReactNode | undefined): ReactNode {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  if (isReactComponent(icon)) {
    return createElement(icon, { className: 'h-6 w-6' });
  }
  return icon as ReactNode;
}

function isActionSpec(x: unknown): x is EmptyStateActionSpec {
  return (
    typeof x === 'object' &&
    x !== null &&
    'label' in x &&
    typeof (x as EmptyStateActionSpec).label === 'string' &&
    'onClick' in x &&
    typeof (x as EmptyStateActionSpec).onClick === 'function'
  );
}

function renderAction(action: ReactNode | EmptyStateActionSpec | undefined): ReactNode {
  if (action === undefined || action === null) return null;
  if (isValidElement(action)) return action;
  if (isActionSpec(action)) {
    return (
      <button
        type="button"
        onClick={action.onClick}
        className="rounded-lg border border-[var(--vs-accent)]/40 bg-[var(--vs-accent)]/15 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--vs-accent)]/25"
      >
        {action.label}
      </button>
    );
  }
  return action as ReactNode;
}

/**
 * EmptyState — replaces ad-hoc empty placeholders across pages.
 * Three slots: icon, copy, actions. Stylistically aligned with GlassCard.
 */
export function EmptyState({
  icon,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
  size = 'cozy',
}: EmptyStateProps) {
  const pad = size === 'compact' ? 'py-10 px-6' : 'py-16 px-8';
  const iconNode = renderIcon(icon);
  const primary = renderAction(primaryAction);
  const secondary = renderAction(secondaryAction);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'rounded-[var(--vs-radius-lg)] border border-[var(--vs-border)] bg-white/[0.02]',
        pad,
        className,
      )}
    >
      {iconNode && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-[var(--vs-fg-subtle)]">
          {iconNode}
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
      {(primary || secondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {primary}
          {secondary}
        </div>
      )}
    </div>
  );
}
