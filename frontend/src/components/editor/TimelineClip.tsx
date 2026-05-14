import { type MouseEvent, useRef, useState } from 'react';
import {
  Film, Image as ImageIcon, Music, Mic, Subtitles, Volume2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTimelineStore, type TimelineClip as Clip, type Track } from '@/stores/timelineStore';
import { useWaveform } from '@/hooks/useWaveform';

interface TimelineClipProps {
  clip: Clip;
  track: Track;
  pixelsPerSecond: number;
  selected: boolean;
  /** Display height in px — the parent track decides. */
  height?: number;
  onSelect: (id: string) => void;
  onResize?: (id: string, nextStart: number, nextDuration: number) => void;
  onMove?: (id: string, nextStart: number) => void;
}

const KIND_ICON: Record<Clip['kind'], typeof Film> = {
  video: Film,
  image: ImageIcon,
  music: Music,
  voice: Mic,
  subtitle: Subtitles,
  sfx: Volume2,
};

const MIN_CLIP_SECONDS = 0.25;

/**
 * A single draggable/resizable clip block.
 *
 * Three interactions:
 *   - body drag → calls `onMove(nextStart)` continuously
 *   - left handle → calls `onResize` adjusting start & duration
 *   - right handle → calls `onResize` adjusting duration only
 *
 * Drag math is done in seconds (px ÷ pps) so behavior stays correct as the
 * user zooms while a drag is in progress. Resizing is opt-in via the
 * `onResize` callback — non-resizable clips (e.g. legacy entries) still render.
 */
export function TimelineClip({
  clip,
  track,
  pixelsPerSecond,
  selected,
  height = 56,
  onSelect,
  onResize,
  onMove,
}: TimelineClipProps) {
  const [dragMode, setDragMode] = useState<null | 'move' | 'resize-l' | 'resize-r'>(null);
  const startRef = useRef({ pointerX: 0, originalStart: 0, originalDuration: 0 });

  const Icon = KIND_ICON[clip.kind];
  const width = Math.max(clip.duration * pixelsPerSecond, 24);

  const beginDrag = (
    e: MouseEvent<HTMLDivElement>,
    mode: 'move' | 'resize-l' | 'resize-r',
  ) => {
    if (mode === 'move' && !onMove) return;
    if ((mode === 'resize-l' || mode === 'resize-r') && !onResize) return;
    e.preventDefault();
    e.stopPropagation();
    onSelect(clip.id);
    setDragMode(mode);
    startRef.current = {
      pointerX: e.clientX,
      originalStart: clip.start,
      originalDuration: clip.duration,
    };

    const onMouseMove = (ev: globalThis.MouseEvent) => {
      const { snapTime } = useTimelineStore.getState();
      const dxSeconds = (ev.clientX - startRef.current.pointerX) / pixelsPerSecond;
      const { originalStart, originalDuration } = startRef.current;
      if (mode === 'move' && onMove) {
        // Snap the clip's leading edge; the trailing edge follows by duration.
        const candidate = Math.max(0, originalStart + dxSeconds);
        const snapped = snapTime(candidate, clip.id);
        onMove(clip.id, snapped);
      } else if (mode === 'resize-l' && onResize) {
        const candidate = Math.max(0, originalStart + dxSeconds);
        const newStart = snapTime(candidate, clip.id);
        const newDuration = Math.max(
          MIN_CLIP_SECONDS,
          originalDuration - (newStart - originalStart),
        );
        onResize(clip.id, newStart, newDuration);
      } else if (mode === 'resize-r' && onResize) {
        const candidate = originalStart + originalDuration + dxSeconds;
        const snappedEnd = snapTime(candidate, clip.id);
        const newDuration = Math.max(MIN_CLIP_SECONDS, snappedEnd - originalStart);
        onResize(clip.id, originalStart, newDuration);
      }
    };
    const onMouseUp = () => {
      setDragMode(null);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const trackColor = clip.color ?? track.color;
  const isMedia = clip.kind === 'video' || clip.kind === 'image';
  const isAudio = clip.kind === 'music' || clip.kind === 'voice' || clip.kind === 'sfx';

  // Lazily decode peaks for audio clips. The hook is a no-op when url is null
  // so this only triggers work for audio with a valid source.
  const { waveform } = useWaveform(isAudio ? clip.source_url ?? null : null, 192);

  // Transition glyph widths (in seconds → pixels) so we can render in/out
  // ramps directly inside the clip block as little gradient wedges.
  const inDur = clip.transition_in && clip.transition_in.kind !== 'none'
    ? Math.min(clip.transition_in.duration, clip.duration / 2)
    : 0;
  const outDur = clip.transition_out && clip.transition_out.kind !== 'none'
    ? Math.min(clip.transition_out.duration, clip.duration / 2)
    : 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onMouseDown={(e) => beginDrag(e, 'move')}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(clip.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(clip.id);
        }
      }}
      style={{
        left: clip.start * pixelsPerSecond,
        width,
        height,
        background: `rgba(${trackColor}, 0.18)`,
        borderColor: selected ? 'var(--vs-accent)' : `rgba(${trackColor}, 0.45)`,
        boxShadow: selected
          ? '0 0 0 1px var(--vs-accent), 0 8px 24px rgba(0,0,0,0.35)'
          : undefined,
      }}
      className={cn(
        'group absolute top-0 flex select-none items-stretch overflow-hidden rounded-md border',
        'transition-shadow',
        dragMode ? 'cursor-grabbing' : onMove ? 'cursor-grab' : 'cursor-pointer',
        track.locked && 'pointer-events-none opacity-50',
      )}
    >
      {/* Left resize handle */}
      {onResize && (
        <div
          onMouseDown={(e) => beginDrag(e, 'resize-l')}
          className="absolute left-0 top-0 h-full w-1.5 cursor-ew-resize opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100"
          style={{ background: `rgba(${trackColor}, 0.65)` }}
          aria-hidden
        />
      )}

      {/* Thumbnail strip for video/image */}
      {isMedia && clip.thumbnail_url && (
        <div className="h-full w-12 flex-shrink-0 overflow-hidden border-r border-black/30">
          <img
            src={clip.thumbnail_url}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      )}

      {/* Waveform for audio clips. Rendered as SVG paths so it stays crisp at
          any zoom; peaks are sampled offline by useWaveform. */}
      {isAudio && waveform && (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${waveform.peaks.length} 100`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d={(() => {
              const peaks = waveform.peaks;
              // Build a mirror-symmetric polyline so the waveform reads as a
              // classic CapCut-style "blob" instead of a single edge.
              const top: string[] = [];
              const bottom: string[] = [];
              for (let i = 0; i < peaks.length; i += 1) {
                const half = Math.max(2, peaks[i] * 45);
                top.push(`${i},${50 - half}`);
                bottom.push(`${i},${50 + half}`);
              }
              return `M ${top.join(' L ')} L ${bottom.reverse().join(' L ')} Z`;
            })()}
            fill={`rgba(${trackColor}, 0.55)`}
          />
        </svg>
      )}

      {/* Label */}
      <div className="relative z-[1] min-w-0 flex-1 px-2 py-1.5">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-white/55">
          <Icon className="h-3 w-3" />
          <span className="truncate">{track.label}</span>
        </div>
        <div className="truncate text-xs font-medium text-white/90">
          {clip.label ?? clip.kind}
        </div>
        <div className="text-[10px] text-white/45">
          {clip.duration.toFixed(1)}s
        </div>
      </div>

      {/* Transition ramps — wedge gradients on the clip's leading / trailing
          edges so the user can see where a fade lives inside the clip. */}
      {inDur > 0 && (
        <div
          className="pointer-events-none absolute left-0 top-0 h-full"
          style={{
            width: inDur * pixelsPerSecond,
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 100%)',
            borderLeft: `2px solid rgba(${trackColor}, 0.85)`,
          }}
          aria-hidden
        />
      )}
      {outDur > 0 && (
        <div
          className="pointer-events-none absolute right-0 top-0 h-full"
          style={{
            width: outDur * pixelsPerSecond,
            background:
              'linear-gradient(270deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 100%)',
            borderRight: `2px solid rgba(${trackColor}, 0.85)`,
          }}
          aria-hidden
        />
      )}

      {/* Right resize handle */}
      {onResize && (
        <div
          onMouseDown={(e) => beginDrag(e, 'resize-r')}
          className="absolute right-0 top-0 h-full w-1.5 cursor-ew-resize opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100"
          style={{ background: `rgba(${trackColor}, 0.65)` }}
          aria-hidden
        />
      )}
    </div>
  );
}
