import { motion } from 'motion/react';
import { Lock, Trash2, Unlock, Mic, Camera } from 'lucide-react';
import type { Character } from '@/stores/characterStore';
import { Avatar, Pill, IconButton } from '@/design/atoms';
import { cn } from '@/lib/utils';

export interface CharacterCardProps {
  character: Character;
  selected?: boolean;
  /** Render `pending` visuals on actions in flight. */
  busy?: boolean;
  /** Stat — number of shots this character appears in. Hidden when zero. */
  shotCount?: number;
  onSelect?: (id: string) => void;
  onToggleFaceLock?: (id: string) => void;
  onDelete?: (id: string) => void;
}

/**
 * CharacterCard — primary cast-library card.
 *
 * Header shows the avatar, name, code, and an inline face-lock toggle. Body
 * surfaces the description and quick stats (shot count, voice presence). The
 * destructive Delete action lives in a hover-only rail to avoid mis-clicks.
 */
export function CharacterCard({
  character,
  selected = false,
  busy = false,
  shotCount,
  onSelect,
  onToggleFaceLock,
  onDelete,
}: CharacterCardProps) {
  const handleSelect = () => onSelect?.(character.id);
  const hasVoice = Boolean(character.voice_config && Object.keys(character.voice_config).length > 0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      onClick={handleSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-pressed={selected}
      onKeyDown={(e) => {
        if (!onSelect) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      }}
      className={cn(
        'group relative flex flex-col gap-3 overflow-hidden rounded-[var(--vs-radius-md)] border bg-[var(--vs-surface)]/60 p-4',
        'backdrop-blur-md outline-none transition-all',
        'hover:-translate-y-0.5 hover:border-[var(--vs-border-strong)] hover:shadow-[var(--vs-shadow-s2)]',
        onSelect && 'cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--vs-accent)]/60',
        selected ? 'border-[var(--vs-accent)] shadow-[0_0_0_1px_var(--vs-accent),var(--vs-shadow-s2)]' : 'border-[var(--vs-border)]',
      )}
    >
      {/* Header — avatar + identity + lock */}
      <div className="flex items-start gap-3">
        <Avatar
          src={character.thumbnail_url}
          name={character.name}
          faceLocked={character.face_locked}
          size="lg"
          shape="circle"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-white/90">
              {character.name}
            </h3>
            {character.code && (
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-white/55">
                {character.code.startsWith('@') ? character.code : `@${character.code}`}
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {character.face_locked ? (
              <Pill tone="success" withDot>
                Face locked
              </Pill>
            ) : (
              <Pill tone="neutral" withDot>
                Floating
              </Pill>
            )}
            {hasVoice && (
              <Pill tone="violet" icon={<Mic />}>
                Voice
              </Pill>
            )}
            {typeof shotCount === 'number' && shotCount > 0 && (
              <Pill tone="cyan" icon={<Camera />}>
                {shotCount} shot{shotCount > 1 ? 's' : ''}
              </Pill>
            )}
          </div>
        </div>
        {onToggleFaceLock && (
          <IconButton
            icon={character.face_locked ? <Lock /> : <Unlock />}
            label={character.face_locked ? 'Face locked' : 'Lock face reference'}
            size="sm"
            variant={character.face_locked ? 'subtle' : 'ghost'}
            active={character.face_locked}
            loading={busy}
            disabled={character.face_locked}
            onClick={(e) => {
              e.stopPropagation();
              if (!character.face_locked) onToggleFaceLock(character.id);
            }}
          />
        )}
      </div>

      {/* Description */}
      {character.description && (
        <p className="line-clamp-3 text-xs leading-relaxed text-white/55">
          {character.description}
        </p>
      )}

      {/* Hover action rail (delete is hover-only — destructive) */}
      {onDelete && (
        <div
          className={cn(
            'absolute right-2 top-2 opacity-0 transition-opacity',
            'group-hover:opacity-100 group-focus-within:opacity-100',
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <IconButton
            icon={<Trash2 />}
            label="Delete character"
            size="sm"
            variant="danger"
            onClick={() => onDelete(character.id)}
          />
        </div>
      )}
    </motion.div>
  );
}
