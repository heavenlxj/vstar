import { create } from 'zustand';
import { timelineApi } from '@/services/api';
import type { StoryboardShot } from './storyboardStore';

/**
 * A single clip on the timeline. Mirrors the kinkora wire format, but we add
 * a UI-only `label` and a `kind` so callers don't have to spelunk into the
 * source url to render a chip.
 */
/** Type of transition used when this clip meets its neighbor. */
export type TransitionKind = 'none' | 'crossfade' | 'fade_to_black' | 'dip_to_white';

export interface ClipTransition {
  kind: TransitionKind;
  /**
   * Length of the transition in seconds. Clamped to half the clip's
   * own duration to prevent overlapping in/out collisions.
   */
  duration: number;
}

export interface TimelineClip {
  id: string;
  /** Owning track id (matches `Track.id`). */
  track_id: TrackId;
  /** Linked storyboard shot if this is a video clip auto-derived from one. */
  shot_id?: string | null;
  source_url?: string | null;
  thumbnail_url?: string | null;
  /** Display label shown on the clip block. */
  label?: string;
  /** Color hint for the clip block; falls back to the owning track. */
  color?: string;
  /** Start offset within the master timeline (seconds). */
  start: number;
  /** Duration of the clip (seconds). */
  duration: number;
  /** Type of asset — drives icon, color, properties panel layout. */
  kind: ClipKind;
  /** Free-form data — e.g. subtitle text, music style. */
  meta?: Record<string, unknown>;
  /**
   * Per-clip gain multiplier in 0..2 range (1.0 = unity). Applied on top of
   * the owning track's volume. Only meaningful for audio-bearing clips.
   */
  volume?: number;
  /** Transition from the previous clip into this one. */
  transition_in?: ClipTransition;
  /** Transition from this clip into the next one. */
  transition_out?: ClipTransition;
  /**
   * Frames-per-second hint used for frame stepping. Defaults to the
   * project-level fps when absent.
   */
  fps?: number;
}

export type ClipKind = 'video' | 'image' | 'music' | 'voice' | 'subtitle' | 'sfx';
export type TrackId = 'video' | 'overlay' | 'music' | 'voice' | 'subtitle' | 'sfx';

export interface Track {
  id: TrackId;
  label: string;
  kind: ClipKind;
  /** Logical row order from top to bottom in the timeline UI. */
  order: number;
  /** Soft cap on simultaneous clips per timestamp; null = unlimited. */
  maxLanes?: number | null;
  /** Visual accent color (rgb-css). Used for clip backgrounds + indicators. */
  color: string;
  /** Whether the track is currently mute / hidden. */
  muted?: boolean;
  hidden?: boolean;
  locked?: boolean;
  /** Per-track gain in 0..2 (1.0 = unity). Composes with `master_volume`. */
  volume?: number;
}

const DEFAULT_TRACKS: Track[] = [
  { id: 'video', label: 'Video', kind: 'video', order: 0, color: '91, 141, 239' },
  { id: 'overlay', label: 'Overlay', kind: 'image', order: 1, color: '158, 107, 240' },
  { id: 'music', label: 'Music', kind: 'music', order: 2, color: '240, 183, 47' },
  { id: 'voice', label: 'Voice', kind: 'voice', order: 3, color: '63, 185, 80' },
  { id: 'sfx', label: 'SFX', kind: 'sfx', order: 4, color: '248, 81, 73' },
  { id: 'subtitle', label: 'Subtitle', kind: 'subtitle', order: 5, color: '77, 200, 224' },
];

interface TimelineState {
  // ─── Data ─────────────────────────────────────────────────────────────
  tracks: Track[];
  clips: TimelineClip[];
  totalDuration: number;
  selectedClipId: string | null;

  // ─── Transport ───────────────────────────────────────────────────────
  /** Playhead position in seconds. */
  playhead: number;
  isPlaying: boolean;
  /** Master output gain in 0..2 (1.0 = unity). */
  master_volume: number;
  /** Frames-per-second used for stepping when the active clip has no fps hint. */
  project_fps: number;

  // ─── View ────────────────────────────────────────────────────────────
  /** Pixels per second — drives clip widths and ruler ticks. */
  pixelsPerSecond: number;
  /** When true, drags/drops snap to magnet times (clip edges + playhead + 0). */
  snapEnabled: boolean;
  /** Snap radius in pixels. The seconds threshold scales inversely with pps. */
  snapThresholdPx: number;

  // ─── Lifecycle ───────────────────────────────────────────────────────
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  error: string | null;

  // ─── Actions ─────────────────────────────────────────────────────────
  load: (projectId: string) => Promise<void>;
  rebuildVideoTrackFromShots: (shots: StoryboardShot[]) => void;
  save: (projectId: string) => Promise<void>;

  // Selection / transport
  selectClip: (id: string | null) => void;
  setPlayhead: (time: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepBy: (deltaSeconds: number) => void;

  // Zoom
  setZoom: (pps: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomToFit: (viewportWidthPx: number) => void;

  // Snap
  setSnapEnabled: (v: boolean) => void;
  /**
   * Snap a candidate time to the nearest "magnet" (other clip edge / playhead / 0).
   * Returns `t` unchanged when snapping is disabled or no magnet is within range.
   *
   * `excludeClipId` skips the dragging clip's own start/end so we don't
   * snap a clip to itself; pass `null` to consider every magnet.
   */
  snapTime: (t: number, excludeClipId?: string | null) => number;

  // Clip mutation
  addClip: (clip: Omit<TimelineClip, 'id'> & { id?: string }) => string;
  updateClip: (id: string, patch: Partial<TimelineClip>) => void;
  removeClip: (id: string) => void;

  // Track mutation
  setTrackFlag: (id: TrackId, flag: 'muted' | 'hidden' | 'locked', value: boolean) => void;
  setTrackVolume: (id: TrackId, volume: number) => void;

  // Audio mix
  setMasterVolume: (volume: number) => void;

  // Frame stepping
  stepByFrames: (frames: number) => void;
  setProjectFps: (fps: number) => void;

  // Misc
  clearError: () => void;
}

const MIN_PPS = 8;
const MAX_PPS = 240;
const DEFAULT_PPS = 40;

const newId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const recomputeTotal = (clips: TimelineClip[]) =>
  clips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);

/**
 * Convert the kinkora-shaped `TimelineState` payload into our flat clips/tracks
 * model. Each *_track field becomes a list of clips on the matching TrackId.
 */
function clipsFromApi(raw: Record<string, unknown> | null): TimelineClip[] {
  if (!raw) return [];
  const out: TimelineClip[] = [];
  const trackMap: { key: string; track_id: TrackId; kind: ClipKind }[] = [
    { key: 'video_clips', track_id: 'video', kind: 'video' },
    { key: 'music_track', track_id: 'music', kind: 'music' },
    { key: 'voice_track', track_id: 'voice', kind: 'voice' },
    { key: 'subtitle_track', track_id: 'subtitle', kind: 'subtitle' },
    { key: 'sfx_track', track_id: 'sfx', kind: 'sfx' },
  ];
  trackMap.forEach(({ key, track_id, kind }) => {
    const list = raw[key];
    if (!Array.isArray(list)) return;
    list.forEach((item: Record<string, unknown>, i: number) => {
      const start = typeof item.start_time === 'number' ? item.start_time : 0;
      const end =
        typeof item.end_time === 'number'
          ? item.end_time
          : start + (typeof item.duration === 'number' ? item.duration : 5);
      out.push({
        id: typeof item.id === 'string' ? item.id : newId(track_id),
        track_id,
        shot_id: typeof item.shot_id === 'string' ? item.shot_id : null,
        source_url: typeof item.source_url === 'string' ? item.source_url : null,
        thumbnail_url: typeof item.thumbnail_url === 'string' ? item.thumbnail_url : null,
        label: typeof item.label === 'string' ? item.label : undefined,
        start,
        duration: Math.max(0.1, end - start),
        kind,
        meta: item as Record<string, unknown>,
      });
      void i;
    });
  });
  return out;
}

/** Inverse of `clipsFromApi` — produce the kinkora payload. */
function clipsToApi(clips: TimelineClip[], totalDuration: number) {
  const byTrack: Record<string, Record<string, unknown>[]> = {
    video_clips: [],
    music_track: [],
    voice_track: [],
    subtitle_track: [],
    sfx_track: [],
  };
  const keyFor: Record<TrackId, string | null> = {
    video: 'video_clips',
    overlay: 'video_clips', // overlays piggy-back on the video bucket for now
    music: 'music_track',
    voice: 'voice_track',
    subtitle: 'subtitle_track',
    sfx: 'sfx_track',
  };
  clips.forEach((c) => {
    const key = keyFor[c.track_id];
    if (!key) return;
    const row: Record<string, unknown> = {
      id: c.id,
      shot_id: c.shot_id ?? undefined,
      source_url: c.source_url ?? '',
      start_time: c.start,
      end_time: c.start + c.duration,
      track: c.track_id,
      label: c.label,
    };
    if (c.kind === 'subtitle') {
      const text =
        typeof c.meta?.text === 'string' && c.meta.text.trim().length > 0
          ? c.meta.text
          : (c.label ?? '');
      row.text = text;
      row.duration = c.duration;
    }
    if (c.kind === 'music' || c.kind === 'voice' || c.kind === 'sfx') {
      if (typeof c.volume === 'number') row.volume = c.volume;
    }
    if (c.kind === 'video' || c.kind === 'image') {
      if (c.transition_in) row.transition_in = c.transition_in;
      if (c.transition_out) row.transition_out = c.transition_out;
      if (typeof c.fps === 'number') row.fps = c.fps;
    }
    byTrack[key].push(row);
  });
  return {
    ...byTrack,
    total_duration: totalDuration,
  };
}

export const useTimelineStore = create<TimelineState>((set, get) => ({
  tracks: DEFAULT_TRACKS,
  clips: [],
  totalDuration: 0,
  selectedClipId: null,

  playhead: 0,
  isPlaying: false,
  master_volume: 1,
  project_fps: 24,

  pixelsPerSecond: DEFAULT_PPS,
  snapEnabled: true,
  snapThresholdPx: 8,

  isLoading: false,
  isSaving: false,
  isDirty: false,
  error: null,

  load: async (projectId) => {
    set({ isLoading: true, error: null });
    try {
      const tl = await timelineApi.get(projectId);
      const clips = clipsFromApi(tl);
      set({
        clips,
        totalDuration:
          typeof tl?.total_duration === 'number' ? tl.total_duration : recomputeTotal(clips),
        isLoading: false,
        isDirty: false,
      });
    } catch (e: unknown) {
      // Treat as "no timeline yet" so the user can still build one from scratch.
      set({
        clips: [],
        totalDuration: 0,
        isLoading: false,
        error: e instanceof Error ? e.message : 'Failed to load timeline',
      });
    }
  },

  rebuildVideoTrackFromShots: (shots) => {
    const sorted = [...shots].sort((a, b) => a.sort_order - b.sort_order);
    let cursor = 0;
    const videoClips: TimelineClip[] = sorted
      .filter((s) => s.image_url || s.video_url || s.description)
      .map((shot) => {
        const duration = Math.max(0.5, shot.duration || 5);
        const clip: TimelineClip = {
          id: `vc-${shot.id}`,
          track_id: 'video',
          shot_id: shot.id,
          source_url: shot.video_url || shot.image_url || null,
          thumbnail_url: shot.image_url || null,
          label: `Shot #${shot.shot_number}`,
          start: cursor,
          duration,
          kind: shot.video_url ? 'video' : 'image',
        };
        cursor += duration;
        return clip;
      });

    set((s) => {
      const nonVideo = s.clips.filter((c) => c.track_id !== 'video');
      const next = [...videoClips, ...nonVideo];
      return {
        clips: next,
        totalDuration: Math.max(recomputeTotal(next), cursor),
        isDirty: true,
      };
    });
  },

  save: async (projectId) => {
    set({ isSaving: true, error: null });
    try {
      const { clips, totalDuration } = get();
      await timelineApi.update(projectId, clipsToApi(clips, totalDuration));
      set({ isSaving: false, isDirty: false });
    } catch (e: unknown) {
      set({
        isSaving: false,
        error: e instanceof Error ? e.message : 'Failed to save timeline',
      });
    }
  },

  selectClip: (selectedClipId) => set({ selectedClipId }),

  setPlayhead: (time) => {
    const dur = get().totalDuration || 0;
    set({ playhead: Math.max(0, Math.min(time, Math.max(dur, time))) });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  stepBy: (delta) => {
    const { playhead, totalDuration } = get();
    const next = Math.max(0, Math.min(totalDuration, playhead + delta));
    set({ playhead: next });
  },

  setZoom: (pps) =>
    set({ pixelsPerSecond: Math.max(MIN_PPS, Math.min(MAX_PPS, pps)) }),
  zoomIn: () => set((s) => ({ pixelsPerSecond: Math.min(MAX_PPS, s.pixelsPerSecond * 1.5) })),
  zoomOut: () => set((s) => ({ pixelsPerSecond: Math.max(MIN_PPS, s.pixelsPerSecond / 1.5) })),
  zoomToFit: (viewportWidthPx) => {
    const dur = get().totalDuration || 1;
    const usable = Math.max(120, viewportWidthPx - 24);
    set({ pixelsPerSecond: Math.max(MIN_PPS, Math.min(MAX_PPS, usable / dur)) });
  },

  setSnapEnabled: (snapEnabled) => set({ snapEnabled }),

  snapTime: (t, excludeClipId = null) => {
    const { snapEnabled, snapThresholdPx, pixelsPerSecond, clips, playhead } = get();
    if (!snapEnabled) return Math.max(0, t);

    const magnets: number[] = [0, playhead];
    clips.forEach((c) => {
      if (c.id === excludeClipId) return;
      magnets.push(c.start, c.start + c.duration);
    });

    const thresholdSeconds = snapThresholdPx / pixelsPerSecond;
    let best = t;
    let bestDist = thresholdSeconds;
    magnets.forEach((m) => {
      const d = Math.abs(m - t);
      if (d <= bestDist) {
        bestDist = d;
        best = m;
      }
    });
    return Math.max(0, best);
  },

  addClip: (clip) => {
    const id = clip.id ?? newId(clip.track_id);
    set((s) => {
      const next = [...s.clips, { ...clip, id }];
      return {
        clips: next,
        totalDuration: recomputeTotal(next),
        isDirty: true,
      };
    });
    return id;
  },

  updateClip: (id, patch) =>
    set((s) => {
      const next = s.clips.map((c) => (c.id === id ? { ...c, ...patch } : c));
      return {
        clips: next,
        totalDuration: recomputeTotal(next),
        isDirty: true,
      };
    }),

  removeClip: (id) =>
    set((s) => {
      const next = s.clips.filter((c) => c.id !== id);
      return {
        clips: next,
        totalDuration: recomputeTotal(next),
        selectedClipId: s.selectedClipId === id ? null : s.selectedClipId,
        isDirty: true,
      };
    }),

  setTrackFlag: (id, flag, value) =>
    set((s) => ({
      tracks: s.tracks.map((t) => (t.id === id ? { ...t, [flag]: value } : t)),
    })),

  setTrackVolume: (id, volume) =>
    set((s) => ({
      tracks: s.tracks.map((t) =>
        t.id === id ? { ...t, volume: Math.max(0, Math.min(2, volume)) } : t,
      ),
    })),

  setMasterVolume: (volume) =>
    set({ master_volume: Math.max(0, Math.min(2, volume)) }),

  stepByFrames: (frames) => {
    const { playhead, totalDuration, project_fps, clips } = get();
    // Prefer the active clip's fps hint so frame-step length matches its source.
    const active = clips.find(
      (c) =>
        (c.kind === 'video' || c.kind === 'image') &&
        c.start <= playhead &&
        c.start + c.duration > playhead,
    );
    const fps = active?.fps ?? project_fps;
    const frameSec = 1 / Math.max(1, fps);
    const next = Math.max(0, Math.min(totalDuration, playhead + frames * frameSec));
    set({ playhead: next });
  },

  setProjectFps: (fps) => set({ project_fps: Math.max(1, Math.min(120, fps)) }),

  clearError: () => set({ error: null }),
}));
