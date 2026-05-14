import { useEffect, useRef } from 'react';
import { useTimelineStore, type TimelineClip } from '@/stores/timelineStore';

/**
 * Drives audio playback for every audio clip on the timeline through the
 * Web Audio graph so the editor preview gets a proper mix bus with both
 * per-track and master gain.
 *
 * Audio routing
 * ─────────────
 *   <audio>  ──►  MediaElementSourceNode  ──►  clipGain  ──►  trackGain  ──►  masterGain  ──►  destination
 *
 * - `clipGain` lets us add per-clip envelopes later (currently 1.0).
 * - `trackGain` follows `Track.volume` and is yanked to 0 when `Track.muted`.
 * - `masterGain` follows `master_volume`.
 *
 * The HTMLAudioElement is still the time source; Web Audio is just the mix
 * bus. That trade-off keeps streaming + codec support easy (the browser
 * handles range requests, MSE, etc.) while giving us programmable gain.
 *
 * Lifecycle notes
 * ───────────────
 * - We lazily create the `AudioContext` on the first store update so we
 *   stay within autoplay policies (the browser opens a gesture-resumed
 *   context once the user clicks play in the transport bar).
 * - `currentTime` syncs only fire when drift exceeds ~150ms; below that the
 *   browser's own pacing keeps things audibly aligned with the playhead.
 * - On unmount we tear the graph down: pause every element, disconnect
 *   nodes, and close the context. That releases the audio worker.
 */

const SYNC_THRESHOLD_S = 0.15;
const AUDIO_CLIP_KINDS = new Set(['music', 'voice', 'sfx']);

interface ClipNodes {
  el: HTMLAudioElement;
  source: MediaElementAudioSourceNode;
  clipGain: GainNode;
}

interface TrackNodes {
  gain: GainNode;
}

interface AudioEngineOptions {
  enabled?: boolean;
}

export function useAudioEngine({ enabled = true }: AudioEngineOptions = {}) {
  const clipNodesRef = useRef<Map<string, ClipNodes>>(new Map());
  const trackNodesRef = useRef<Map<string, TrackNodes>>(new Map());
  const contextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!enabled) return;

    /**
     * Lazily build the graph. Returns the master gain so callers can wire
     * track gains to it without poking the ref directly.
     */
    const ensureContext = (): { ctx: AudioContext; master: GainNode } | null => {
      if (contextRef.current && masterGainRef.current) {
        return { ctx: contextRef.current, master: masterGainRef.current };
      }
      const Ctor: typeof AudioContext | undefined =
        typeof window !== 'undefined'
          ? window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;
      if (!Ctor) return null;
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = useTimelineStore.getState().master_volume;
      master.connect(ctx.destination);
      contextRef.current = ctx;
      masterGainRef.current = master;
      return { ctx, master };
    };

    /**
     * Make sure a track has a `GainNode` in the graph. We connect it to the
     * master gain immediately and update its value as track flags change.
     */
    const ensureTrackNode = (
      trackId: string,
      ctx: AudioContext,
      master: GainNode,
    ): TrackNodes => {
      let node = trackNodesRef.current.get(trackId);
      if (!node) {
        const gain = ctx.createGain();
        gain.connect(master);
        node = { gain };
        trackNodesRef.current.set(trackId, node);
      }
      return node;
    };

    /**
     * Build (or update) the per-clip subgraph for the given clip.
     * The `<audio>` element is owned by us; we never mount it into the DOM.
     */
    const ensureClipNodes = (
      clip: TimelineClip,
      ctx: AudioContext,
      trackGain: GainNode,
    ): ClipNodes => {
      let nodes = clipNodesRef.current.get(clip.id);
      if (!nodes) {
        const el = new Audio();
        el.preload = 'auto';
        el.crossOrigin = 'anonymous';
        // Drive playback via the Web Audio context, not the element output.
        // Browsers route media element audio through the graph automatically
        // once we connect a MediaElementAudioSourceNode.
        const source = ctx.createMediaElementSource(el);
        const clipGain = ctx.createGain();
        clipGain.gain.value = clip.volume ?? 1;
        source.connect(clipGain);
        clipGain.connect(trackGain);
        nodes = { el, source, clipGain };
        clipNodesRef.current.set(clip.id, nodes);
      } else if (nodes.clipGain.gain.value !== (clip.volume ?? 1)) {
        nodes.clipGain.gain.value = clip.volume ?? 1;
      }
      if (clip.source_url && nodes.el.src !== clip.source_url) {
        nodes.el.src = clip.source_url;
      }
      return nodes;
    };

    /**
     * Reconcile graph membership with current store state. O(audio clips +
     * tracks) — tiny relative to the per-tick sync work.
     */
    const reconcile = () => {
      const ctxBundle = ensureContext();
      if (!ctxBundle) return;
      const { ctx, master } = ctxBundle;
      const { clips, tracks } = useTimelineStore.getState();

      // Tracks: keep gains in sync with the latest mute/volume state.
      tracks.forEach((t) => {
        const node = ensureTrackNode(t.id, ctx, master);
        const targetVol = t.muted ? 0 : t.volume ?? 1;
        if (node.gain.gain.value !== targetVol) node.gain.gain.value = targetVol;
      });

      // Clips: create / update for everything that's an audio clip, drop the rest.
      const wantedIds = new Set<string>();
      clips.forEach((c) => {
        if (!AUDIO_CLIP_KINDS.has(c.kind)) return;
        if (!c.source_url) return;
        wantedIds.add(c.id);
        const trackNode = ensureTrackNode(c.track_id, ctx, master);
        ensureClipNodes(c, ctx, trackNode.gain);
      });

      clipNodesRef.current.forEach((n, id) => {
        if (!wantedIds.has(id)) {
          try {
            n.el.pause();
            n.el.src = '';
            n.clipGain.disconnect();
            n.source.disconnect();
          } catch {
            // Defensive — disconnecting a node twice throws on some engines.
          }
          clipNodesRef.current.delete(id);
        }
      });
    };

    /**
     * Per-tick driver: seek + play/pause every clip relative to the playhead.
     */
    const tick = (
      playhead: number,
      isPlaying: boolean,
      clips: TimelineClip[],
    ) => {
      clips.forEach((clip) => {
        if (!AUDIO_CLIP_KINDS.has(clip.kind)) return;
        const nodes = clipNodesRef.current.get(clip.id);
        if (!nodes) return;
        const { el } = nodes;
        const within =
          playhead >= clip.start && playhead < clip.start + clip.duration;
        const localTime = Math.max(0, playhead - clip.start);

        if (!within) {
          if (!el.paused) el.pause();
          if (Math.abs(el.currentTime - 0) > 0.001) el.currentTime = 0;
          return;
        }
        if (Math.abs(el.currentTime - localTime) > SYNC_THRESHOLD_S) {
          el.currentTime = localTime;
        }
        if (isPlaying) {
          // Resume the AudioContext on play if a user gesture suspended it.
          if (contextRef.current?.state === 'suspended') {
            void contextRef.current.resume().catch(() => undefined);
          }
          if (el.paused) void el.play().catch(() => undefined);
        } else if (!el.paused) {
          el.pause();
        }
      });
    };

    // Initial reconcile against current state.
    reconcile();

    let lastClipsRef: TimelineClip[] | null = null;
    let lastTracksRef: ReturnType<typeof useTimelineStore.getState>['tracks'] | null = null;
    let lastMasterVol = useTimelineStore.getState().master_volume;

    const unsub = useTimelineStore.subscribe((state) => {
      // Recreate graph membership only when meaningful identity changes.
      if (state.clips !== lastClipsRef || state.tracks !== lastTracksRef) {
        reconcile();
        lastClipsRef = state.clips;
        lastTracksRef = state.tracks;
      }
      // Master volume updates without touching graph topology.
      if (state.master_volume !== lastMasterVol) {
        if (masterGainRef.current) {
          masterGainRef.current.gain.value = state.master_volume;
        }
        lastMasterVol = state.master_volume;
      }
      tick(state.playhead, state.isPlaying, state.clips);
    });

    return () => {
      unsub();
      clipNodesRef.current.forEach((n) => {
        try {
          n.el.pause();
          n.el.src = '';
          n.clipGain.disconnect();
          n.source.disconnect();
        } catch {
          // Ignore double-disconnects.
        }
      });
      clipNodesRef.current.clear();
      trackNodesRef.current.forEach((t) => {
        try {
          t.gain.disconnect();
        } catch {
          // Ignore.
        }
      });
      trackNodesRef.current.clear();
      if (masterGainRef.current) {
        try {
          masterGainRef.current.disconnect();
        } catch {
          // Ignore.
        }
        masterGainRef.current = null;
      }
      if (contextRef.current && contextRef.current.state !== 'closed') {
        void contextRef.current.close().catch(() => undefined);
      }
      contextRef.current = null;
    };
  }, [enabled]);
}
