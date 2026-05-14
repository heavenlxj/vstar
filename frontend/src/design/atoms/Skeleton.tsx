import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Force circular shape (e.g. avatars). */
  circle?: boolean;
}

/**
 * Skeleton — content-area placeholder with a soft cinematic shimmer.
 * Compose freely (height/width via className) instead of prop drilling.
 */
export function Skeleton({ circle = false, className, ...rest }: SkeletonProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-white/[0.05]',
        circle ? 'rounded-full' : 'rounded-[var(--vs-radius-sm)]',
        'before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/[0.06] before:to-transparent',
        'before:animate-[vs-shimmer_1.6s_ease-in-out_infinite]',
        className,
      )}
      {...rest}
    />
  );
}
