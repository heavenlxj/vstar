import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'ghost' | 'solid' | 'outline' | 'subtle' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  /** Accessibility label — required, since there's no visible text. */
  label: string;
  variant?: Variant;
  size?: Size;
  /** When true, button stays in pressed/active visual state. */
  active?: boolean;
  /** Loading spinner replaces icon. */
  loading?: boolean;
}

const sizeClass: Record<Size, string> = {
  sm: 'h-7 w-7 [&_svg]:h-3.5 [&_svg]:w-3.5',
  md: 'h-9 w-9 [&_svg]:h-4 [&_svg]:w-4',
  lg: 'h-11 w-11 [&_svg]:h-5 [&_svg]:w-5',
};

const variantClass: Record<Variant, { base: string; active: string }> = {
  ghost: {
    base: 'text-[var(--vs-fg-muted)] hover:text-[var(--vs-fg)] hover:bg-white/[0.06]',
    active: 'text-[var(--vs-fg)] bg-white/[0.10]',
  },
  solid: {
    base: 'bg-[var(--vs-accent)]/90 text-white hover:bg-[var(--vs-accent)] shadow-[var(--vs-shadow-s1)]',
    active: 'bg-[var(--vs-accent)] text-white',
  },
  outline: {
    base: 'border border-[var(--vs-border)] text-[var(--vs-fg-muted)] hover:border-[var(--vs-border-strong)] hover:text-[var(--vs-fg)]',
    active: 'border-[var(--vs-accent)] text-[var(--vs-accent)] bg-[var(--vs-accent)]/10',
  },
  subtle: {
    base: 'bg-white/[0.04] text-[var(--vs-fg-muted)] hover:bg-white/[0.08] hover:text-[var(--vs-fg)]',
    active: 'bg-[var(--vs-accent)]/15 text-[var(--vs-accent)]',
  },
  danger: {
    base: 'text-[var(--vs-fg-muted)] hover:text-[var(--vs-danger)] hover:bg-[color:rgb(248_81_73_/_0.12)]',
    active: 'text-[var(--vs-danger)] bg-[color:rgb(248_81_73_/_0.18)]',
  },
};

/**
 * IconButton — square icon-only button with semantic variants, size tiers,
 * accessible aria-label, loading state, and active-toggle visual.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    icon,
    label,
    variant = 'ghost',
    size = 'md',
    active = false,
    loading = false,
    disabled,
    className,
    ...rest
  },
  ref,
) {
  const v = variantClass[variant];
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--vs-radius-sm)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vs-accent)]/40 disabled:opacity-40 disabled:cursor-not-allowed',
        sizeClass[size],
        active ? v.active : v.base,
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
});

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="animate-spin">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
