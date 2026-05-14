import { useEffect, useMemo, useRef } from 'react';
import { Film } from 'lucide-react';
import {
  useTimelineStore,
  type TimelineClip,
  type ClipTransition,
} from '@/stores/timelineStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { cn } from '@/lib/utils';
import { SubtitleOverlay } from './SubtitleOverlay';

interface PreviewPlayerProps {
  className?: string;
}

const WINDOW_AHEAD_S = 1.5;
const WINDOW_BEHIND_S = 0.5;
const VIDEO_SYNC_THRESHOLD_S = 0.18;

/**
 * Top-of-the-editor preview canvas.
 *
 * Now drives realistic multi-clip playback:
 * - A small pool of `<video>` elements is mounted for video clips that are
 *   "near" the playhead, so swapping between adjacent shots is instant
 *   (no remount → no decoder spin-up gap).
 * - The active clip (covering the playhead) is the only one that's visible.
 * - `currentTime` of each pooled `<video>` is slaved to the global playhead;
 *   the global playhead itself is still advanced by a RAF loop because we
 *   need it to keep ticking across image/silent gaps too.
 * - Subtitle clips render on top via `SubtitleOverlay`.
 */
export function PreviewPlayer({ className }: PreviewPlayerProps) {
  const { clips, playhead, isPlaying, totalDuration, setPlayhead, pause, tracks } =
    useTimelineStore();
  const { aspectRatio } = useCinematicStore();
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  // Pool keyed by clip id; React handles the underlying <video> elements so we
  // just need a place to attach refs for the imperative sync loop.
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  /**
   * Compute the "visual stack" — every visible clip that currently
   * contributes pixels to the canvas right now, with its computed opacity
   * (accounting for in/out transitions). The first element is the primary
   * (highest stacking priority) clip; subsequent ones layer underneath.
   *
   * Crossfade math
   * ──────────────
   * For each clip we measure how deep into its transition_in / transition_out
   * windows the playhead is, and convert that depth to a linear opacity ramp.
   * `fade_to_black` and `dip_to_white` also dim — that's all baked into the
   * `opacity` we apply, plus a track-wide overlay layer we render on top.
   */
  const visualStack = useMemo<
    Array<{ clip: TimelineClip; opacity: number; flash: 'black' | 'white' | null }>
  >(() => {
    const visibleTracks = new Set(
      tracks
        .filter((t) => !t.hidden && (t.kind === 'video' || t.kind === 'image'))
        .map((t) => t.id),
    );
    const candidates = clips.filter(
      (c) =>
        visibleTracks.has(c.track_id) &&
        (c.kind === 'video' || c.kind === 'image') &&
        c.start - 0.001 <= playhead &&
        c.start + c.duration + 0.001 >= playhead,
    );

    const result = candidates.map((c) => {
      let opacity = 1;
      let flash: 'black' | 'white' | null = null;

      const applyFade = (
        trans: ClipTransition | undefined,
        side: 'in' | 'out',
        progressIntoWindow: number,
      ) => {
        if (!trans || trans.kind === 'none') return;
        const t = Math.max(0, Math.min(1, progressIntoWindow));
        if (trans.kind === 'crossfade') {
          opacity *= side === 'in' ? t : 1 - t;
        } else if (trans.kind === 'fade_to_black') {
          if (side === 'in') opacity *= t;
          else flash = 'black';
        } else if (trans.kind === 'dip_to_white') {
          if (side === 'in') opacity *= t;
          else flash = 'white';
        }
      };

      const inDur = Math.min(
        c.transition_in?.duration ?? 0,
        c.duration / 2,
      );
      const outDur = Math.min(
        c.transition_out?.duration ?? 0,
        c.duration / 2,
      );
      if (inDur > 0 && playhead < c.start + inDur) {
        applyFade(c.transition_in, 'in', (playhead - c.start) / inDur);
      }
      if (outDur > 0 && playhead > c.start + c.duration - outDur) {
        const progress = (playhead - (c.start + c.duration - outDur)) / outDur;
        applyFade(c.transition_out, 'out', progress);
      }

      return { clip: c, opacity, flash };
    });

    // Stacking order: overlay above video above image; ties broken by start.
    const trackPriority = (id: string) =>
      id === 'overlay' ? 2 : id === 'video' ? 1 : 0;
    result.sort((a, b) => {
      const tp = trackPriority(b.clip.track_id) - trackPriority(a.clip.track_id);
      if (tp !== 0) return tp;
      return b.clip.start - a.clip.start;
    });

    return result;
  }, [clips, playhead, tracks]);

  const activeClip = visualStack[0]?.clip;

  /**
   * Clips that should currently be mounted in the pool. We keep clips within
   * [playhead - WINDOW_BEHIND_S, playhead + WINDOW_AHEAD_S] hot so the next
   * cut transitions cleanly. Image clips don't need pooling since `<img>` is
   * cheap, but video clips benefit greatly.
   */
  const pooledVideoClips = useMemo(() => {
    return clips.filter(
      (c) =>
        c.kind === 'video' &&
        c.source_url &&
        c.start - WINDOW_AHEAD_S <= playhead &&
        c.start + c.duration + WINDOW_BEHIND_S >= playhead,
    );
  }, [clips, playhead]);

  // ─── Master RAF: advance the playhead while isPlaying ───────────────────
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }
    lastTickRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      const next = useTimelineStore.getState().playhead + dt;
      const total = useTimelineStore.getState().totalDuration;
      if (next >= total) {
        setPlayhead(total);
        pause();
        return;
      }
      setPlayhead(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, totalDuration, setPlayhead, pause]);

  // ─── Slave each pooled <video> to the playhead ──────────────────────────
  useEffect(() => {
    pooledVideoClips.forEach((clip) => {
      const v = videoRefs.current.get(clip.id);
      if (!v) return;
      const localTime = Math.max(0, playhead - clip.start);
      const within =
        playhead >= clip.start && playhead < clip.start + clip.duration;

      if (Math.abs(v.currentTime - localTime) > VIDEO_SYNC_THRESHOLD_S) {
        try {
          v.currentTime = localTime;
        } catch {
          // Safari occasionally rejects seeks during loadedmetadata; ignore.
        }
      }

      if (within && isPlaying) {
        if (v.paused) void v.play().catch(() => undefined);
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, [pooledVideoClips, playhead, isPlaying]);

  // Drop refs for clips that left the pool so the underlying GC can collect
  // their elements (React already unmounts the DOM nodes).
  useEffect(() => {
    const live = new Set(pooledVideoClips.map((c) => c.id));
    videoRefs.current.forEach((_v, id) => {
      if (!live.has(id)) videoRefs.current.delete(id);
    });
  }, [pooledVideoClips]);

  const aspectClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16]'
      : aspectRatio === '21:9'
        ? 'aspect-[21/9]'
        : aspectRatio === '1:1'
          ? 'aspect-square'
          : aspectRatio === '4:3'
            ? 'aspect-[4/3]'
            : 'aspect-video';

  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-black',
        className,
      )}
    >
      <div
        className={cn(
          'relative flex h-full items-center justify-center',
          aspectClass,
          'mx-auto max-h-full',
        )}
      >
        {/* Video pool — every clip in the warm window gets a `<video>` so
            decoding keeps running across cuts. Visibility is driven by the
            visual-stack opacity so transitions composite naturally. */}
        {pooledVideoClips.map((clip) => {
          const stackEntry = visualStack.find((s) => s.clip.id === clip.id);
          const opacity = stackEntry?.opacity ?? 0;
          return (
            <video
              key={clip.id}
              ref={(el) => {
                if (el) videoRefs.current.set(clip.id, el);
                else videoRefs.current.delete(clip.id);
              }}
              src={clip.source_url ?? undefined}
              playsInline
              muted
              preload="auto"
              className="absolute inset-0 h-full w-full object-contain"
              style={{ opacity }}
              aria-hidden={opacity < 0.01}
            />
          );
        })}

        {/* Image clips render the same way — we draw the full visual stack
            so multiple overlapping images can crossfade together. */}
        {visualStack
          .filter(({ clip }) => clip.kind !== 'video')
          .map(({ clip, opacity }) =>
            clip.source_url || clip.thumbnail_url ? (
              <img
                key={clip.id}
                src={clip.source_url ?? clip.thumbnail_url ?? ''}
                alt=""
                className="absolute inset-0 h-full w-full object-contain"
                style={{ opacity }}
              />
            ) : null,
          )}

        {/* Black / white dip overlays for non-crossfade transitions. */}
        {visualStack.map(({ clip, flash }) =>
          flash ? (
            <div
              key={`flash-${clip.id}`}
              className="pointer-events-none absolute inset-0"
              style={{ background: flash === 'black' ? '#000' : '#fff', opacity: 0.6 }}
            />
          ) : null,
        )}

        {!activeClip && (
          <div className="flex flex-col items-center gap-3 text-center text-white/35">
            <Film className="h-10 w-10" />
            <p className="text-sm">
              {clips.length === 0
                ? 'Generate shots, then build your timeline.'
                : 'Drop the playhead on a clip to preview.'}
            </p>
          </div>
        )}

        {/* Vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 80% at 50% 50%, transparent 50%, rgba(0,0,0,0.6) 100%)',
          }}
        />

        {/* Subtitles render on top of everything else */}
        <SubtitleOverlay />
      </div>

      {/* Now-playing chip in the lower-left so users know which clip drives
          the canvas right now, especially useful when scrubbing. */}
      {activeClip && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-black/55 px-2 py-1 text-[11px] uppercase tracking-wider text-white/70 backdrop-blur-md">
          {activeClip.label ?? activeClip.kind}
          <span className="ml-2 font-mono text-white/40">
            {(playhead - activeClip.start).toFixed(2)}s / {activeClip.duration.toFixed(2)}s
          </span>
        </div>
      )}
    </div>
  );
}
