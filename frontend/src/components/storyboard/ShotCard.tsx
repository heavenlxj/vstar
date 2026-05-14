import { type MouseEvent, type KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  Image as ImageIcon,
  Loader2,
  Play,
  RefreshCw,
  Trash2,
  Wand2,
  Video,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { palette, motion as motionTokens } from '@/design/tokens';
import { Pill, IconButton } from '@/design/atoms';
import { CharacterAvatarStack } from '@/components/cast';
import type { StoryboardShot } from '@/stores/storyboardStore';

export interface ShotCardProps {
  shot: StoryboardShot;
  index: number;
  selected: boolean;
  /** True while a single-shot generate is in flight for this card. */
  busy?: boolean;
  /**
   * Click handler. `additive` is true when the user holds Cmd/Ctrl (or Shift)
   * to extend multi-selection without clearing previous picks.
   */
  onSelect: (id: string, additive: boolean) => void;
  onGenerate: (id: string, outputType: 'image' | 'video') => void;
  onDuplicate?: (id: string) => void;
  onDelete: (id: string) => void;
  onPreview?: (id: string) => void;
  /** When provided, the avatar stack renders a trailing `+` chip that calls this. */
  onAssignCast?: (id: string) => void;
}

const STATUS_TONE: Record<
  StoryboardShot['generation_status'],
  { tone: Parameters<typeof Pill>[0]['tone']; label: string }
> = {
  pending: { tone: 'neutral', label: 'Draft' },
  generating: { tone: 'accent', label: 'Generating…' },
  completed: { tone: 'success', label: 'Ready' },
  failed: { tone: 'danger', label: 'Failed' },
};

/**
 * A single shot tile rendered inside the Storyboard Studio grid.
 *
 * Layout follows the "AI Director cockpit" pattern: a hero thumbnail/preview
 * takes ~16:9 of vertical space, status & shot number occupy floating corners,
 * and a hover-revealed action rail surfaces non-destructive shot operations
 * (generate variants, duplicate, delete). Multi-select uses Cmd/Ctrl+click
 * and is reflected as a tinted border + check badge.
 */
export function ShotCard({
  shot,
  index,
  selected,
  busy = false,
  onSelect,
  onGenerate,
  onDuplicate,
  onDelete,
  onPreview,
  onAssignCast,
}: ShotCardProps) {
  const status = STATUS_TONE[shot.generation_status];
  const thumb = shot.image_url || shot.video_url;
  const isGenerating = shot.generation_status === 'generating' || busy;
  const isVideo = Boolean(shot.video_url);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    // Buttons inside the action rail stop propagation themselves; this guard
    // covers any descendants that forget to do so.
    if ((e.target as HTMLElement).closest('[data-stop-propagation]')) return;
    onSelect(shot.id, e.metaKey || e.ctrlKey || e.shiftKey);
  };

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(shot.id, e.metaKey || e.ctrlKey || e.shiftKey);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.2), duration: 0.25 }}
      onClick={handleClick}
      onKeyDown={handleKey}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Shot ${shot.shot_number}: ${shot.description.slice(0, 80)}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl',
        'border bg-[var(--vs-surface)]/70 backdrop-blur-md',
        'cursor-pointer outline-none transition-[border-color,box-shadow,transform]',
        'hover:-translate-y-0.5 hover:shadow-[var(--vs-shadow-s3)] focus-visible:ring-2 focus-visible:ring-[var(--vs-accent)]/60',
        selected
          ? 'border-[var(--vs-accent)] shadow-[0_0_0_1px_var(--vs-accent),var(--vs-shadow-s3)]'
          : 'border-[var(--vs-border)]',
      )}
      style={{ transitionDuration: motionTokens.medium }}
    >
      {/* ── Thumbnail / preview ────────────────────────────────────────── */}
      <div className="relative aspect-video w-full overflow-hidden bg-black/40">
        {thumb ? (
          isVideo ? (
            <video
              src={shot.video_url}
              muted
              playsInline
              loop
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={thumb}
              alt={`Shot ${shot.shot_number}`}
              className="h-full w-full object-cover"
            />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-2 text-white/50">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--vs-accent)]" />
                <span className="text-xs">Generating…</span>
              </div>
            ) : shot.generation_status === 'failed' ? (
              <div className="flex flex-col items-center gap-2 text-[var(--vs-danger)]">
                <AlertCircle className="h-6 w-6" />
                <span className="text-xs">Failed</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-white/30">
                <ImageIcon className="h-6 w-6" />
                <span className="text-xs">Not generated</span>
              </div>
            )}
          </div>
        )}

        {/* Gradient overlay for legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Top-left: shot number */}
        <div className="absolute left-3 top-3">
          <div
            className="flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-semibold text-white"
            style={{
              background: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(8px)',
            }}
          >
            #{shot.shot_number}
          </div>
        </div>

        {/* Bottom-left: cast stack overlaid on the thumbnail */}
        <div className="absolute bottom-2 left-3">
          <CharacterAvatarStack
            characterIds={shot.character_ids ?? []}
            size="xs"
            onAdd={onAssignCast ? () => onAssignCast(shot.id) : undefined}
          />
        </div>

        {/* Top-right: status pill + selection indicator */}
        <div className="absolute right-3 top-3 flex items-center gap-2">
          <Pill tone={status.tone} withDot className="text-[10px]">
            {status.label}
          </Pill>
          {selected && (
            <div
              className="flex h-5 w-5 items-center justify-center rounded-full text-white"
              style={{ background: palette.accent }}
              aria-hidden
            >
              <Check className="h-3 w-3" />
            </div>
          )}
        </div>

        {/* Bottom-center: hover play overlay (when video exists) */}
        {isVideo && thumb && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100"
            style={{ transitionDuration: motionTokens.medium }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-white"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)' }}
            >
              <Play className="h-4 w-4" fill="currentColor" />
            </div>
          </div>
        )}
      </div>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="line-clamp-2 text-sm leading-snug text-white/85">
          {shot.description}
        </p>

        <div className="flex items-center gap-1.5 text-[11px] text-white/45">
          <span>{shot.duration}s</span>
          {shot.camera_motion && (
            <>
              <span aria-hidden>·</span>
              <span className="truncate">{shot.camera_motion.replace(/_|-/g, ' ')}</span>
            </>
          )}
          {shot.lighting && (
            <>
              <span aria-hidden>·</span>
              <span className="truncate">{shot.lighting.replace(/_|-/g, ' ')}</span>
            </>
          )}
        </div>
      </div>

      {/* ── Hover action rail ──────────────────────────────────────────── */}
      <div
        data-stop-propagation
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 px-2 py-2 opacity-0 transition-opacity',
          'group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100',
        )}
        style={{
          background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.7))',
          transitionDuration: motionTokens.medium,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <IconButton
            icon={thumb ? <RefreshCw /> : <Wand2 />}
            label={thumb ? 'Regenerate image' : 'Generate image'}
            size="sm"
            variant="ghost"
            loading={busy}
            onClick={() => onGenerate(shot.id, 'image')}
          />
          <IconButton
            icon={<Video />}
            label="Generate video"
            size="sm"
            variant="ghost"
            onClick={() => onGenerate(shot.id, 'video')}
          />
          {onPreview && (
            <IconButton
              icon={<Wand2 />}
              label="Preview compiled prompt"
              size="sm"
              variant="ghost"
              onClick={() => onPreview(shot.id)}
            />
          )}
        </div>
        <div className="flex items-center gap-1">
          {onDuplicate && (
            <IconButton
              icon={<Copy />}
              label="Duplicate shot"
              size="sm"
              variant="ghost"
              onClick={() => onDuplicate(shot.id)}
            />
          )}
          <IconButton
            icon={<Trash2 />}
            label="Delete shot"
            size="sm"
            variant="danger"
            onClick={() => onDelete(shot.id)}
          />
        </div>
      </div>
    </motion.div>
  );
}
