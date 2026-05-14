import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'default' | 'strong' | 'flat';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Background opacity / blur tier. `flat` skips backdrop blur for perf. */
  tone?: Tone;
  /** Drop one of the elevation tiers (s1..s4); default `s2`. */
  elevation?: 's0' | 's1' | 's2' | 's3' | 's4';
  /** Add subtle hover lift. */
  hoverable?: boolean;
}

const toneClass: Record<Tone, string> = {
  default: 'bg-[var(--vs-glass-bg)] backdrop-blur-[24px]',
  strong: 'bg-[var(--vs-glass-bg-strong)] backdrop-blur-[40px]',
  flat: 'bg-[var(--vs-surface)]',
};

const elevationClass: Record<NonNullable<GlassCardProps['elevation']>, string> = {
  s0: '',
  s1: 'shadow-[var(--vs-shadow-s1)]',
  s2: 'shadow-[var(--vs-shadow-s2)]',
  s3: 'shadow-[var(--vs-shadow-s3)]',
  s4: 'shadow-[var(--vs-shadow-s4)]',
};

/**
 * GlassCard — the universal "frosted surface" used for panels, dialog bodies
 * and floating docks. Builds the cinematic depth/glow look in one prop.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  { tone = 'default', elevation = 's2', hoverable = false, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-[var(--vs-radius-lg)] border border-[var(--vs-border)]',
        toneClass[tone],
        elevationClass[elevation],
        hoverable &&
          'transition-all duration-200 hover:border-[var(--vs-border-strong)] hover:-translate-y-0.5',
        className,
      )}
      {...rest}
    />
  );
});
