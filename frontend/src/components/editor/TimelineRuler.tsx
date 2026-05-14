import { useMemo, type MouseEvent } from 'react';
import { cn } from '@/lib/utils';

interface TimelineRulerProps {
  duration: number;
  pixelsPerSecond: number;
  playhead: number;
  onSeek?: (time: number) => void;
  className?: string;
}

/**
 * Top time ruler — renders major + minor ticks based on the current zoom level
 * so a 5-minute timeline doesn't render thousands of labels, and a 5-second
 * clip still gets fine-grained tick marks.
 *
 * Click anywhere on the ruler to seek; the parent owns the playhead state.
 */
export function TimelineRuler({
  duration,
  pixelsPerSecond,
  playhead,
  onSeek,
  className,
}: TimelineRulerProps) {
  // Pick a major-tick interval such that there's roughly one label every 80px.
  // We snap to "nice" values so the labels read 1s/2s/5s/10s/30s/60s etc.
  const majorEverySeconds = useMemo(() => {
    const targetPx = 80;
    const targetSeconds = targetPx / pixelsPerSecond;
    const niceSteps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
    for (const step of niceSteps) {
      if (step >= targetSeconds) return step;
    }
    return 600;
  }, [pixelsPerSecond]);

  // 4 minor ticks between majors, but only when zoomed in enough to be useful.
  const minorEverySeconds = pixelsPerSecond >= 20 ? majorEverySeconds / 4 : null;

  const ticks = useMemo(() => {
    const out: { t: number; major: boolean }[] = [];
    const total = Math.max(duration, majorEverySeconds * 2);
    for (let t = 0; t <= total + majorEverySeconds; t += majorEverySeconds) {
      out.push({ t, major: true });
      if (minorEverySeconds) {
        for (let k = 1; k < 4; k += 1) {
          const mt = t + k * minorEverySeconds;
          if (mt < total + majorEverySeconds) out.push({ t: mt, major: false });
        }
      }
    }
    return out;
  }, [duration, majorEverySeconds, minorEverySeconds]);

  const totalWidth = Math.max(duration, majorEverySeconds * 2) * pixelsPerSecond;

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    onSeek(Math.max(0, x / pixelsPerSecond));
  };

  return (
    <div
      className={cn(
        'relative h-8 cursor-pointer select-none border-b border-[var(--vs-border)] bg-[var(--vs-surface)]/40',
        className,
      )}
      style={{ width: totalWidth }}
      onClick={handleClick}
      role="slider"
      aria-valuemin={0}
      aria-valuemax={duration}
      aria-valuenow={playhead}
      aria-label="Timeline playhead"
    >
      {ticks.map(({ t, major }, i) => (
        <div
          key={i}
          className={cn(
            'pointer-events-none absolute bottom-0',
            major ? 'h-2.5 bg-white/35' : 'h-1.5 bg-white/12',
          )}
          style={{ left: t * pixelsPerSecond, width: 1 }}
        >
          {major && (
            <span className="absolute -top-3.5 left-1 whitespace-nowrap text-[9px] text-white/45">
              {formatRulerLabel(t)}
            </span>
          )}
        </div>
      ))}

      {/* Playhead indicator (the parent layer also paints a vertical line over
          the tracks; here we render the triangle handle that sits on the ruler) */}
      <div
        className="pointer-events-none absolute top-0 z-10"
        style={{ left: playhead * pixelsPerSecond - 6 }}
      >
        <svg width="12" height="14" viewBox="0 0 12 14">
          <path d="M6 14 L0 4 V0 H12 V4 Z" fill="var(--vs-accent)" />
        </svg>
      </div>
    </div>
  );
}

function formatRulerLabel(seconds: number) {
  if (seconds < 60) {
    return seconds % 1 === 0 ? `${seconds}s` : `${seconds.toFixed(1)}s`;
  }
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return s === 0 ? `${m}m` : `${m}:${String(s).padStart(2, '0')}`;
}
