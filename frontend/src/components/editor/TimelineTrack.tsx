import { type DragEvent, useState } from 'react';
import {
  Eye, EyeOff, Lock, Unlock, Volume2, VolumeX,
} from 'lucide-react';
import { TimelineClip } from './TimelineClip';
import { useTimelineStore, type TimelineClip as Clip, type Track, type TrackId } from '@/stores/timelineStore';
import { cn } from '@/lib/utils';
import { IconButton } from '@/design/atoms';

/**
 * MIME type advertised by the MediaPanel when the user starts dragging a shot
 * (or audio asset) onto the timeline. The payload is JSON; see DropPayload.
 */
export const TIMELINE_DRAG_MIME = 'application/vstar+clip';

export type TimelineDropPayload =
  | { kind: 'shot'; shot_id: string }
  | { kind: 'audio'; url: string; label?: string; duration?: number }
  | { kind: 'subtitle'; text?: string; duration?: number };

interface TimelineTrackProps {
  track: Track;
  clips: Clip[];
  pixelsPerSecond: number;
  contentWidth: number;
  selectedClipId: string | null;
  trackHeight: number;
  /** Width of the left "header" column where the label + flag toggles live. */
  headerWidth: number;
  onSelectClip: (id: string) => void;
  onMoveClip?: (id: string, nextStart: number) => void;
  onResizeClip?: (id: string, nextStart: number, nextDuration: number) => void;
  onToggleFlag: (id: TrackId, flag: 'muted' | 'hidden' | 'locked', value: boolean) => void;
  /** Update track-level audio gain. */
  onTrackVolume?: (id: TrackId, volume: number) => void;
  /**
   * Called when an external drag-and-drop payload is released onto the lane.
   * Caller resolves the payload to actual clip data and inserts it.
   */
  onDropPayload?: (payload: TimelineDropPayload, startSeconds: number, track: Track) => void;
}

/** Tracks that should highlight a given DnD payload as a valid drop target. */
function acceptsPayload(track: Track, payload: TimelineDropPayload | null): boolean {
  if (!payload) return false;
  if (track.locked) return false;
  switch (payload.kind) {
    case 'shot':
      return track.kind === 'video' || track.kind === 'image';
    case 'audio':
      return track.kind === 'music' || track.kind === 'voice' || track.kind === 'sfx';
    case 'subtitle':
      return track.kind === 'subtitle';
    default:
      return false;
  }
}

/**
 * Single row in the timeline: a fixed-width header with flag toggles, and a
 * scrollable content lane that paints clips at absolute positions.
 *
 * The parent <TimelineCanvas> handles horizontal scrolling and the playhead
 * overlay; this component focuses on per-track concerns (mute/hide/lock,
 * clip rendering).
 */
export function TimelineTrack({
  track,
  clips,
  pixelsPerSecond,
  contentWidth,
  selectedClipId,
  trackHeight,
  headerWidth,
  onSelectClip,
  onMoveClip,
  onResizeClip,
  onToggleFlag,
  onTrackVolume,
  onDropPayload,
}: TimelineTrackProps) {
  const isAudioLike = track.kind === 'music' || track.kind === 'voice' || track.kind === 'sfx';
  const [dropState, setDropState] = useState<
    | null
    | { startSeconds: number; payload: TimelineDropPayload }
  >(null);

  // ─── Drag-and-drop helpers ────────────────────────────────────────────
  const parsePayload = (e: DragEvent<HTMLDivElement>): TimelineDropPayload | null => {
    const raw = e.dataTransfer.getData(TIMELINE_DRAG_MIME);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as TimelineDropPayload;
    } catch {
      return null;
    }
  };

  const localXToSeconds = (e: DragEvent<HTMLDivElement>): number => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const raw = Math.max(0, x / pixelsPerSecond);
    return useTimelineStore.getState().snapTime(raw, null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!onDropPayload) return;
    const payload = parsePayload(e);
    // Some browsers strip the custom MIME during dragover; fall back to a
    // generic "still over a drop target" indicator if our type isn't there.
    const hasOurType =
      payload !== null ||
      Array.from(e.dataTransfer.types ?? []).includes(TIMELINE_DRAG_MIME);
    if (!hasOurType) return;
    if (payload && !acceptsPayload(track, payload)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDropState({
      startSeconds: localXToSeconds(e),
      payload:
        payload ??
        // Synthetic payload purely for ghost width / acceptance preview.
        ({ kind: track.kind === 'subtitle' ? 'subtitle' : track.kind === 'video' || track.kind === 'image' ? 'shot' : 'audio' } as TimelineDropPayload),
    });
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    // Only clear when leaving the lane itself, not entering a child element.
    if (e.currentTarget === e.target) setDropState(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!onDropPayload) return;
    const payload = parsePayload(e);
    if (!payload || !acceptsPayload(track, payload)) {
      setDropState(null);
      return;
    }
    e.preventDefault();
    onDropPayload(payload, localXToSeconds(e), track);
    setDropState(null);
  };

  return (
    <div
      className="flex border-b border-[var(--vs-border)] last:border-b-0"
      style={{ height: trackHeight }}
    >
      {/* Header — for audio-like tracks we stack a volume slider below the
          top control row so the user can dial in a mix without leaving the
          timeline. Non-audio tracks keep the original single-row header. */}
      <div
        className="flex flex-shrink-0 flex-col justify-center gap-1 border-r border-[var(--vs-border)] bg-[var(--vs-surface)]/40 px-3 py-1.5"
        style={{ width: headerWidth }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2 w-2 flex-shrink-0 rounded-full"
              style={{ background: `rgb(${track.color})` }}
              aria-hidden
            />
            <span className="truncate text-xs font-medium text-white/80">{track.label}</span>
          </div>
          <div className="flex items-center gap-0.5">
            {isAudioLike && (
              <IconButton
                icon={track.muted ? <VolumeX /> : <Volume2 />}
                label={track.muted ? 'Unmute track' : 'Mute track'}
                size="sm"
                variant={track.muted ? 'subtle' : 'ghost'}
                active={track.muted}
                onClick={() => onToggleFlag(track.id, 'muted', !track.muted)}
              />
            )}
            {!isAudioLike && (
              <IconButton
                icon={track.hidden ? <EyeOff /> : <Eye />}
                label={track.hidden ? 'Show track' : 'Hide track'}
                size="sm"
                variant={track.hidden ? 'subtle' : 'ghost'}
                active={track.hidden}
                onClick={() => onToggleFlag(track.id, 'hidden', !track.hidden)}
              />
            )}
            <IconButton
              icon={track.locked ? <Lock /> : <Unlock />}
              label={track.locked ? 'Unlock track' : 'Lock track'}
              size="sm"
              variant={track.locked ? 'subtle' : 'ghost'}
              active={track.locked}
              onClick={() => onToggleFlag(track.id, 'locked', !track.locked)}
            />
          </div>
        </div>
        {isAudioLike && onTrackVolume && (
          <div className="flex items-center gap-1.5">
            <input
              type="range"
              min={0}
              max={2}
              step={0.01}
              value={track.volume ?? 1}
              onChange={(e) => onTrackVolume(track.id, parseFloat(e.target.value))}
              disabled={track.muted}
              className={cn(
                'h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/10',
                'accent-[var(--vs-accent-cyan)] disabled:cursor-not-allowed disabled:opacity-40',
              )}
              aria-label={`${track.label} volume`}
              title={`${track.label} volume: ${Math.round((track.volume ?? 1) * 100)}%`}
            />
            <span className="w-7 text-right font-mono text-[9px] tabular-nums text-white/45">
              {Math.round((track.volume ?? 1) * 100)}
            </span>
          </div>
        )}
      </div>

      {/* Lane */}
      <div
        className={cn(
          'relative h-full bg-white/[0.015] transition-colors',
          track.hidden && 'opacity-40',
          track.muted && isAudioLike && 'opacity-60',
          dropState && 'bg-[var(--vs-accent)]/[0.04]',
        )}
        style={{ width: contentWidth }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Striped background for empty-state contrast */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent 0 ${pixelsPerSecond}px, rgba(255,255,255,0.025) ${pixelsPerSecond}px ${pixelsPerSecond + 1}px)`,
          }}
        />
        {clips.map((c) => (
          <TimelineClip
            key={c.id}
            clip={c}
            track={track}
            pixelsPerSecond={pixelsPerSecond}
            selected={selectedClipId === c.id}
            height={trackHeight - 6}
            onSelect={onSelectClip}
            onMove={track.locked ? undefined : onMoveClip}
            onResize={track.locked ? undefined : onResizeClip}
          />
        ))}

        {/* Drop ghost — a faint outline showing where the new clip will land */}
        {dropState && (
          <div
            className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-md border border-dashed"
            style={{
              left: dropState.startSeconds * pixelsPerSecond,
              width: Math.max(
                ('duration' in dropState.payload && typeof dropState.payload.duration === 'number'
                  ? dropState.payload.duration
                  : 5) * pixelsPerSecond,
                40,
              ),
              borderColor: `rgba(${track.color}, 0.75)`,
              background: `rgba(${track.color}, 0.18)`,
              boxShadow: `0 0 0 1px rgba(${track.color}, 0.4) inset`,
            }}
            aria-hidden
          />
        )}
      </div>
    </div>
  );
}
