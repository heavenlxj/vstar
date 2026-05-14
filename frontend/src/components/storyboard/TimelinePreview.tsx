import { useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { cn } from '@/lib/utils';

/**
 * Bottom row of the cockpit: a single-line, horizontally scrollable preview
 * of every shot in order, anchored to the storyboard's playhead.
 *
 * Clicking a thumbnail selects the shot (single-select) and scrolls the main
 * grid to it. Cmd/Shift-click toggles multi-select, mirroring the grid.
 */
export function TimelinePreview() {
  const { shots, selectedShotIds, toggleShotSelection } = useStoryboardStore();
  const railRef = useRef<HTMLDivElement>(null);

  const sortedShots = useMemo(
    () => [...shots].sort((a, b) => a.sort_order - b.sort_order),
    [shots],
  );

  const totalDuration = sortedShots.reduce((acc, s) => acc + (s.duration || 0), 0);

  if (shots.length === 0) return null;

  const scrollBy = (delta: number) => {
    railRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 border-t border-[var(--vs-border)] bg-[var(--vs-surface)]/80 px-4 py-3',
        'backdrop-blur-[12px]',
      )}
    >
      {/* Meta */}
      <div className="hidden flex-shrink-0 items-center gap-2 pr-3 text-[11px] text-white/55 md:flex">
        <Film className="h-3.5 w-3.5 text-[var(--vs-accent-cyan)]" />
        <span className="font-semibold text-white/80">{sortedShots.length} shots</span>
        <span className="text-white/30">·</span>
        <span>{totalDuration.toFixed(0)}s total</span>
      </div>

      <button
        onClick={() => scrollBy(-280)}
        className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-white/40 hover:bg-white/[0.06] hover:text-white"
        aria-label="Scroll timeline left"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Rail */}
      <div
        ref={railRef}
        className="flex flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth pb-1"
        style={{ scrollbarWidth: 'thin' }}
      >
        {sortedShots.map((shot, i) => {
          const selected = selectedShotIds.includes(shot.id);
          const thumb = shot.image_url || shot.video_url;
          const isVideo = Boolean(shot.video_url);
          // Cap width contribution so a 60s shot doesn't dominate the rail.
          const width = Math.max(56, Math.min(120, 56 + (shot.duration || 5) * 4));

          return (
            <motion.button
              key={shot.id}
              layout
              onClick={(e) =>
                toggleShotSelection(shot.id, e.metaKey || e.ctrlKey || e.shiftKey)
              }
              style={{ width }}
              className={cn(
                'relative flex h-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-md border transition-all',
                selected
                  ? 'border-[var(--vs-accent)] ring-1 ring-[var(--vs-accent)]/40'
                  : 'border-[var(--vs-border)] hover:border-white/30',
              )}
              title={`Shot #${shot.shot_number} · ${shot.duration}s`}
            >
              {thumb ? (
                isVideo ? (
                  <video
                    src={shot.video_url}
                    muted
                    playsInline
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
                <div className="flex h-full w-full items-center justify-center bg-black/40 text-white/40">
                  {shot.generation_status === 'generating' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--vs-accent)]" />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5" />
                  )}
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1 pt-2 pb-0.5">
                <span className="text-[9px] font-medium text-white">#{shot.shot_number}</span>
              </div>

              {i > 0 && (
                <span
                  className="pointer-events-none absolute -left-1 top-1/2 h-1 w-2 -translate-y-1/2 rounded-full bg-white/15"
                  aria-hidden
                />
              )}
            </motion.button>
          );
        })}
      </div>

      <button
        onClick={() => scrollBy(280)}
        className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-white/40 hover:bg-white/[0.06] hover:text-white"
        aria-label="Scroll timeline right"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
