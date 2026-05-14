import { useMemo } from 'react';
import { Filter, X } from 'lucide-react';
import { useCharacterStore } from '@/stores/characterStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { Avatar } from '@/design/atoms';
import { cn } from '@/lib/utils';

interface CastFilterProps {
  /** Currently active character-id filters. */
  value: string[];
  onChange: (next: string[]) => void;
  className?: string;
}

/**
 * Horizontal chip rail that lets the user narrow the storyboard grid to shots
 * featuring specific characters.
 *
 * Selection is multi-additive: clicking a chip toggles it. Each chip shows
 * the count of shots that include that character.
 */
export function CastFilter({ value, onChange, className }: CastFilterProps) {
  const { characters } = useCharacterStore();
  const { shots } = useStoryboardStore();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    shots.forEach((s) => {
      s.character_ids?.forEach((cid) => {
        map.set(cid, (map.get(cid) ?? 0) + 1);
      });
    });
    return map;
  }, [shots]);

  // Only render chips for cast that actually appear in at least one shot. Mention
  // them in the cast drawer; this rail is for filtering existing scenes.
  const visible = useMemo(
    () =>
      characters
        .filter((c) => (counts.get(c.id) ?? 0) > 0 || value.includes(c.id))
        .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)),
    [characters, counts, value],
  );

  if (visible.length === 0) return null;

  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((x) => x !== id));
    else onChange([...value, id]);
  };

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto', className)}>
      <span className="flex shrink-0 items-center gap-1.5 text-[11px] uppercase tracking-wide text-white/40">
        <Filter className="h-3 w-3" />
        Cast
      </span>
      {visible.map((c) => {
        const active = value.includes(c.id);
        const count = counts.get(c.id) ?? 0;
        return (
          <button
            key={c.id}
            onClick={() => toggle(c.id)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-1.5 py-0.5 text-xs transition-colors',
              active
                ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/15 text-white'
                : 'border-[var(--vs-border)] bg-white/[0.02] text-white/70 hover:border-white/25 hover:text-white',
            )}
            aria-pressed={active}
          >
            <Avatar src={c.thumbnail_url} name={c.name} size="xs" faceLocked={c.face_locked} />
            <span className="font-medium">{c.name}</span>
            <span className="text-[10px] text-white/45">{count}</span>
          </button>
        );
      })}
      {value.length > 0 && (
        <button
          onClick={() => onChange([])}
          className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] text-white/45 hover:bg-white/[0.06] hover:text-white"
          aria-label="Clear cast filter"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      )}
    </div>
  );
}
