import {
  Pause, Play, SkipBack, SkipForward, Rewind, FastForward,
  ZoomIn, ZoomOut, Maximize2, Magnet, Keyboard, Volume2, VolumeX,
} from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { useTimelineStore } from '@/stores/timelineStore';
import { IconButton, Pill } from '@/design/atoms';
import { cn } from '@/lib/utils';

interface TransportBarProps {
  /** Width of the timeline viewport — used by zoom-to-fit. */
  viewportWidthRef?: { current: number };
  className?: string;
}

/**
 * Compact transport row: previous-clip / step / play / step / next-clip,
 * timecode readout, and zoom controls. Lives between the preview and the
 * timeline so users can scrub without their eyes moving far.
 */
export function TransportBar({ viewportWidthRef, className }: TransportBarProps) {
  const {
    playhead,
    totalDuration,
    isPlaying,
    clips,
    pixelsPerSecond,
    snapEnabled,
    master_volume,
    togglePlay,
    setPlayhead,
    stepBy,
    stepByFrames,
    setZoom,
    zoomIn,
    zoomOut,
    zoomToFit,
    setSnapEnabled,
    setMasterVolume,
  } = useTimelineStore();

  // Jump to the start of the previous / next clip boundary so the user can
  // navigate cut-by-cut without paging through every frame.
  const allStarts = Array.from(new Set(clips.map((c) => c.start))).sort((a, b) => a - b);

  const goPrevBoundary = () => {
    const prev = [...allStarts].reverse().find((t) => t < playhead - 0.001) ?? 0;
    setPlayhead(prev);
  };
  const goNextBoundary = () => {
    const next = allStarts.find((t) => t > playhead + 0.001) ?? totalDuration;
    setPlayhead(next);
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-y border-[var(--vs-border)] bg-[var(--vs-surface)]/50 px-4 py-2 backdrop-blur-md',
        className,
      )}
    >
      {/* Transport */}
      <div className="flex items-center gap-1">
        <IconButton
          icon={<SkipBack />}
          label="Previous clip"
          size="sm"
          variant="ghost"
          onClick={goPrevBoundary}
        />
        <IconButton
          icon={<Rewind />}
          label="Back 1 second (J)"
          size="sm"
          variant="ghost"
          onClick={() => stepBy(-1)}
        />
        {/* Frame stepping — sits inside the transport cluster so it reads as
            "finer than 1s rewind/fast-forward". Tiny labels are easier to scan
            than icons since these buttons aren't standard. */}
        <button
          onClick={() => stepByFrames(-1)}
          className="rounded-md px-1.5 py-1 font-mono text-[10px] text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
          aria-label="Step back 1 frame (,)"
          title="Step back 1 frame (,)"
        >
          ◂‖
        </button>
        <IconButton
          icon={isPlaying ? <Pause /> : <Play />}
          label={isPlaying ? 'Pause' : 'Play'}
          size="md"
          variant="solid"
          onClick={togglePlay}
        />
        <button
          onClick={() => stepByFrames(1)}
          className="rounded-md px-1.5 py-1 font-mono text-[10px] text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
          aria-label="Step forward 1 frame (.)"
          title="Step forward 1 frame (.)"
        >
          ‖▸
        </button>
        <IconButton
          icon={<FastForward />}
          label="Forward 1 second (L)"
          size="sm"
          variant="ghost"
          onClick={() => stepBy(1)}
        />
        <IconButton
          icon={<SkipForward />}
          label="Next clip"
          size="sm"
          variant="ghost"
          onClick={goNextBoundary}
        />
      </div>

      {/* Timecode */}
      <div className="flex items-center gap-2">
        <Pill tone="neutral" className="font-mono">
          {formatTime(playhead)} <span className="text-white/30">/</span>{' '}
          {formatTime(totalDuration)}
        </Pill>
        {isPlaying && (
          <Pill tone="success" withDot>
            Playing
          </Pill>
        )}
      </div>

      {/* Zoom + snap + master volume + shortcuts */}
      <div className="flex items-center gap-1">
        {/* Master volume — click to toggle mute, drag to set. We mute via the
            volume value (set to 0) instead of an explicit mute flag so the
            audio engine only watches one knob. */}
        <IconButton
          icon={master_volume === 0 ? <VolumeX /> : <Volume2 />}
          label={master_volume === 0 ? 'Unmute master' : 'Mute master'}
          size="sm"
          variant={master_volume === 0 ? 'subtle' : 'ghost'}
          active={master_volume === 0}
          onClick={() => setMasterVolume(master_volume === 0 ? 1 : 0)}
        />
        <input
          type="range"
          min={0}
          max={2}
          step={0.01}
          value={master_volume}
          onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
          className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/10 accent-[var(--vs-accent-violet)]"
          aria-label="Master volume"
          title={`Master volume: ${Math.round(master_volume * 100)}%`}
        />
        <span className="mx-1 h-4 w-px bg-white/10" aria-hidden />
        <IconButton
          icon={<Magnet />}
          label={snapEnabled ? 'Snap on (S)' : 'Snap off (S)'}
          size="sm"
          variant={snapEnabled ? 'subtle' : 'ghost'}
          active={snapEnabled}
          onClick={() => setSnapEnabled(!snapEnabled)}
        />
        <span className="mx-1 h-4 w-px bg-white/10" aria-hidden />
        <IconButton
          icon={<ZoomOut />}
          label="Zoom out"
          size="sm"
          variant="ghost"
          onClick={zoomOut}
        />
        <input
          type="range"
          min={8}
          max={240}
          step={1}
          value={pixelsPerSecond}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="h-1 w-28 cursor-pointer appearance-none rounded-full bg-white/10 accent-[var(--vs-accent)]"
          aria-label="Timeline zoom"
        />
        <IconButton
          icon={<ZoomIn />}
          label="Zoom in"
          size="sm"
          variant="ghost"
          onClick={zoomIn}
        />
        <IconButton
          icon={<Maximize2 />}
          label="Fit timeline to view (F)"
          size="sm"
          variant="ghost"
          onClick={() => zoomToFit(viewportWidthRef?.current ?? 1200)}
        />
        <KeyboardHintPopover />
      </div>
    </div>
  );
}

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: 'Space', label: 'Play / Pause' },
  { keys: 'J / L', label: 'Step ±1s' },
  { keys: 'K', label: 'Pause' },
  { keys: ', / .', label: 'Step ±1 frame' },
  { keys: '← / →', label: 'Step ±0.1s (Shift = 1s)' },
  { keys: 'Home / End', label: 'Jump to start / end' },
  { keys: 'Delete', label: 'Remove selected clip' },
  { keys: 'Esc', label: 'Clear selection' },
  { keys: 'S', label: 'Toggle snap' },
  { keys: 'M', label: 'Toggle master mute' },
  { keys: '+ / -', label: 'Zoom in / out' },
  { keys: 'F', label: 'Fit timeline to view' },
  { keys: '⌘S', label: 'Save' },
  { keys: '⌘E', label: 'Export' },
];

function KeyboardHintPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className="flex h-7 w-7 items-center justify-center rounded-md text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white"
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
        >
          <Keyboard className="h-3.5 w-3.5" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-72 rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-[var(--vs-surface)] p-3 shadow-[var(--vs-shadow-s3)]"
        >
          <p className="mb-2 text-[10px] uppercase tracking-wide text-white/40">
            Keyboard shortcuts
          </p>
          <ul className="space-y-1.5">
            {SHORTCUTS.map((s) => (
              <li
                key={s.keys}
                className="flex items-center justify-between gap-3 text-xs text-white/75"
              >
                <span>{s.label}</span>
                <kbd className="rounded border border-[var(--vs-border)] bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-white/85">
                  {s.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds || 0);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  const cs = Math.floor((safe - Math.floor(safe)) * 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
