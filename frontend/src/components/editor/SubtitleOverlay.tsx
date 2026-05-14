import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTimelineStore } from '@/stores/timelineStore';
import { cn } from '@/lib/utils';

interface SubtitleOverlayProps {
  className?: string;
}

/**
 * Renders the subtitle clips that cover the current playhead in a CapCut-style
 * caption bar at the bottom of the preview area.
 *
 * Multiple overlapping subtitles stack vertically — useful when one cue says
 * something verbal and another tags an SFX. Cues fade in/out so a jump-cut
 * playhead doesn't pop text awkwardly on screen.
 */
export function SubtitleOverlay({ className }: SubtitleOverlayProps) {
  const { clips, playhead, tracks } = useTimelineStore();

  const activeCues = useMemo(() => {
    const subtitleTrack = tracks.find((t) => t.id === 'subtitle');
    if (subtitleTrack?.hidden) return [];
    return clips
      .filter(
        (c) =>
          c.kind === 'subtitle' &&
          playhead >= c.start &&
          playhead < c.start + c.duration,
      )
      .map((c) => ({
        id: c.id,
        text:
          typeof c.meta?.text === 'string' && c.meta.text.length > 0
            ? (c.meta.text as string)
            : c.label ?? '',
      }))
      .filter((c) => c.text.length > 0);
  }, [clips, playhead, tracks]);

  if (activeCues.length === 0) return null;

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-1 px-6',
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {activeCues.map((cue) => (
          <motion.div
            key={cue.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18 }}
            className="max-w-[80%] rounded-md bg-black/65 px-3 py-1.5 text-center text-sm font-medium leading-snug text-white backdrop-blur-md"
            style={{
              textShadow:
                '0 1px 2px rgba(0,0,0,0.8), 0 0 12px rgba(0,0,0,0.6)',
            }}
          >
            {cue.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
