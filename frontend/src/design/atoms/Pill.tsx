import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'accent' | 'violet' | 'cyan' | 'success' | 'warning' | 'danger';

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  /** Subtle dot prefix for status pills. */
  withDot?: boolean;
  /** Icon node rendered before label (preferred over withDot if both set). */
  icon?: ReactNode;
}

const toneClass: Record<Tone, { bg: string; fg: string; ring: string; dot: string }> = {
  neutral: {
    bg: 'bg-white/[0.06]',
    fg: 'text-[var(--vs-fg-muted)]',
    ring: 'ring-1 ring-inset ring-white/10',
    dot: 'bg-white/40',
  },
  accent: {
    bg: 'bg-[color:rgb(91_141_239_/_0.14)]',
    fg: 'text-[var(--vs-accent)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(91_141_239_/_0.3)]',
    dot: 'bg-[var(--vs-accent)]',
  },
  violet: {
    bg: 'bg-[color:rgb(158_107_240_/_0.14)]',
    fg: 'text-[var(--vs-accent-violet)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(158_107_240_/_0.3)]',
    dot: 'bg-[var(--vs-accent-violet)]',
  },
  cyan: {
    bg: 'bg-[color:rgb(77_200_224_/_0.14)]',
    fg: 'text-[var(--vs-accent-cyan)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(77_200_224_/_0.3)]',
    dot: 'bg-[var(--vs-accent-cyan)]',
  },
  success: {
    bg: 'bg-[color:rgb(63_185_80_/_0.14)]',
    fg: 'text-[var(--vs-success)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(63_185_80_/_0.28)]',
    dot: 'bg-[var(--vs-success)]',
  },
  warning: {
    bg: 'bg-[color:rgb(240_183_47_/_0.14)]',
    fg: 'text-[var(--vs-warning)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(240_183_47_/_0.28)]',
    dot: 'bg-[var(--vs-warning)]',
  },
  danger: {
    bg: 'bg-[color:rgb(248_81_73_/_0.14)]',
    fg: 'text-[var(--vs-danger)]',
    ring: 'ring-1 ring-inset ring-[color:rgb(248_81_73_/_0.28)]',
    dot: 'bg-[var(--vs-danger)]',
  },
};

/**
 * Pill — small inline status/label chip. Replaces ad-hoc <span class="..."> in
 * the codebase so status colors stay consistent across pages.
 */
export function Pill({
  tone = 'neutral',
  withDot = false,
  icon,
  className,
  children,
  ...rest
}: PillProps) {
  const c = toneClass[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        c.bg,
        c.fg,
        c.ring,
        className,
      )}
      {...rest}
    >
      {icon ? (
        <span className="inline-flex h-3 w-3 items-center justify-center">{icon}</span>
      ) : withDot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
      ) : null}
      {children}
    </span>
  );
}
