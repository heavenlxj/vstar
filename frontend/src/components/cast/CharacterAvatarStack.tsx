import { Plus } from 'lucide-react';
import { Avatar } from '@/design/atoms';
import { useCharacterStore } from '@/stores/characterStore';
import { cn } from '@/lib/utils';

interface CharacterAvatarStackProps {
  characterIds: string[];
  size?: 'xs' | 'sm';
  /** Maximum avatars before collapsing into a `+N` chip. */
  max?: number;
  /** Click handler — typically opens the cast assignment popover. */
  onAdd?: () => void;
  className?: string;
}

/**
 * Compact left-to-right stack of character avatars, slightly overlapped.
 *
 * Renders inside a ShotCard and the bottom timeline; resolves the characters
 * from the global characterStore so callers only have to pass shot.character_ids.
 *
 * If `onAdd` is provided, a dashed "+" trailing chip appears as the affordance
 * to launch the cast picker (which the caller controls).
 */
export function CharacterAvatarStack({
  characterIds,
  size = 'xs',
  max = 4,
  onAdd,
  className,
}: CharacterAvatarStackProps) {
  const getMany = useCharacterStore((s) => s.getMany);
  const cast = getMany(characterIds);

  const visible = cast.slice(0, max);
  const overflow = Math.max(0, cast.length - max);

  // Negative left margin tightens the stacking. The size-tiered values match
  // the avatar sizes defined in `Avatar.tsx` (xs=20px, sm=28px).
  const overlap = size === 'xs' ? '-ml-1.5' : '-ml-2';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAdd?.();
  };

  if (cast.length === 0 && !onAdd) return null;

  return (
    <div
      className={cn('flex items-center', className)}
      data-stop-propagation
      onClick={(e) => e.stopPropagation()}
    >
      {visible.map((c, i) => (
        <Avatar
          key={c.id}
          name={c.name}
          src={c.thumbnail_url}
          size={size}
          faceLocked={c.face_locked}
          className={cn(i > 0 && overlap, 'ring-2 ring-[var(--vs-bg)]')}
          aria-label={`${c.name}${c.face_locked ? ' · face locked' : ''}`}
        />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-white/[0.08] font-semibold text-white/70 ring-2 ring-[var(--vs-bg)]',
            size === 'xs' ? 'h-5 w-5 text-[8px]' : 'h-7 w-7 text-[10px]',
            overlap,
          )}
        >
          +{overflow}
        </span>
      )}
      {onAdd && (
        <button
          type="button"
          onClick={handleClick}
          className={cn(
            'inline-flex items-center justify-center rounded-full border border-dashed border-white/30 bg-black/40 text-white/55',
            'transition-all hover:border-[var(--vs-accent)] hover:text-[var(--vs-accent)]',
            'ring-2 ring-[var(--vs-bg)]',
            size === 'xs' ? 'h-5 w-5' : 'h-7 w-7',
            cast.length > 0 && overlap,
          )}
          aria-label="Assign characters"
          title="Assign characters"
        >
          <Plus className={size === 'xs' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
        </button>
      )}
    </div>
  );
}
