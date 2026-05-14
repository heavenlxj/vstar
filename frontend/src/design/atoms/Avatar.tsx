import { forwardRef, type HTMLAttributes } from 'react';
import { Lock, User } from 'lucide-react';
import { cn } from '@/lib/utils';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  /** Image URL — when omitted, falls back to `initials` then to a generic user glyph. */
  src?: string | null;
  alt?: string;
  /** Display name — used to derive initials and to seed a stable gradient. */
  name?: string;
  /** Explicit override for the placeholder letters. */
  initials?: string;
  size?: AvatarSize;
  shape?: 'circle' | 'rounded';
  /** Show a small lock badge in the bottom-right. */
  faceLocked?: boolean;
  /** Render an outlined selection ring. */
  selected?: boolean;
  /** Online/active dot in the bottom-right (lower priority than `faceLocked`). */
  status?: 'idle' | 'active' | 'busy' | null;
}

const sizeClass: Record<AvatarSize, string> = {
  xs: 'h-5 w-5 text-[8px]',
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-sm',
  xl: 'h-20 w-20 text-base',
};

const badgeSize: Record<AvatarSize, string> = {
  xs: 'h-2 w-2 -bottom-0 -right-0',
  sm: 'h-2.5 w-2.5 -bottom-0 -right-0',
  md: 'h-3 w-3 -bottom-0.5 -right-0.5',
  lg: 'h-4 w-4 -bottom-0.5 -right-0.5',
  xl: 'h-5 w-5 -bottom-0.5 -right-0.5',
};

const lockSize: Record<AvatarSize, string> = {
  xs: 'h-3 w-3',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
  xl: 'h-6 w-6',
};

/** Deterministic gradient picker based on a string. */
function gradientFor(seed: string): string {
  const palette = [
    'linear-gradient(135deg, #5B8DEF 0%, #9E6BF0 100%)',
    'linear-gradient(135deg, #9E6BF0 0%, #4DC8E0 100%)',
    'linear-gradient(135deg, #4DC8E0 0%, #5B8DEF 100%)',
    'linear-gradient(135deg, #F0B72F 0%, #F85149 100%)',
    'linear-gradient(135deg, #3FB950 0%, #4DC8E0 100%)',
    'linear-gradient(135deg, #F85149 0%, #9E6BF0 100%)',
    'linear-gradient(135deg, #5B8DEF 0%, #3FB950 100%)',
  ];
  if (!seed) return palette[0];
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

function initialsFromName(name: string | undefined): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar — circular (or rounded-square) bitmap with graceful fallbacks:
 *
 *   src → initials (from `initials` / `name`) → generic User glyph
 *
 * Two optional badges may render in the lower-right corner:
 *   - `faceLocked` → solid lock chip (cast continuity indicator)
 *   - `status`    → small colored dot
 *
 * Selection state shows as a 2px ring outside the avatar.
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  {
    src,
    alt,
    name,
    initials,
    size = 'md',
    shape = 'circle',
    faceLocked = false,
    selected = false,
    status = null,
    className,
    style,
    ...rest
  },
  ref,
) {
  const letters = initials ?? initialsFromName(name);
  const seed = name ?? alt ?? letters ?? 'vstar';

  const statusColor =
    status === 'active'
      ? 'bg-[var(--vs-success)]'
      : status === 'busy'
        ? 'bg-[var(--vs-warning)]'
        : status === 'idle'
          ? 'bg-white/30'
          : null;

  return (
    <div
      ref={ref}
      className={cn(
        'relative inline-flex flex-shrink-0 items-center justify-center overflow-visible',
        className,
      )}
      style={style}
      {...rest}
    >
      <div
        className={cn(
          'flex items-center justify-center overflow-hidden font-semibold text-white',
          shape === 'circle' ? 'rounded-full' : 'rounded-[var(--vs-radius-sm)]',
          sizeClass[size],
          selected && 'ring-2 ring-offset-2 ring-[var(--vs-accent)] ring-offset-[var(--vs-bg)]',
        )}
        style={{ background: src ? undefined : gradientFor(seed) }}
      >
        {src ? (
          <img
            src={src}
            alt={alt ?? name ?? 'avatar'}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : letters ? (
          <span aria-hidden>{letters}</span>
        ) : (
          <User className={cn(lockSize[size], 'text-white/85')} aria-hidden />
        )}
      </div>

      {/* Badges */}
      {faceLocked ? (
        <span
          className={cn(
            'absolute flex items-center justify-center rounded-full bg-[var(--vs-success)] text-white shadow-[var(--vs-shadow-s1)] ring-1 ring-[var(--vs-bg)]',
            badgeSize[size],
          )}
          title="Face locked"
          aria-label="Face locked"
        >
          <Lock className={cn('p-0.5', lockSize[size])} />
        </span>
      ) : statusColor ? (
        <span
          className={cn(
            'absolute rounded-full ring-1 ring-[var(--vs-bg)]',
            badgeSize[size],
            statusColor,
          )}
          aria-hidden
        />
      ) : null}
    </div>
  );
});
