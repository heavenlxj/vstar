import { create } from 'zustand';

/**
 * Memoised storage for audio peak data so the timeline doesn't decode the
 * same file twice. Keyed by source URL; the cache is in-memory only (small
 * enough that we don't bother persisting across reloads — most projects are
 * a handful of clips).
 */

export interface Waveform {
  /** Peak amplitude in `[0, 1]` per bucket. */
  peaks: Float32Array;
  /** Number of audio channels — informational, not used for render. */
  channels: number;
  /** Source duration in seconds. */
  duration: number;
}

export type WaveformStatus = 'idle' | 'loading' | 'ready' | 'error';

interface WaveformState {
  status: Record<string, WaveformStatus>;
  waveforms: Record<string, Waveform>;
  /** Set the status for a URL. */
  setStatus: (url: string, status: WaveformStatus) => void;
  /** Save a decoded waveform under the URL key. */
  setWaveform: (url: string, w: Waveform) => void;
  /** Drop a cached waveform, e.g. when an upload is reuploaded. */
  invalidate: (url: string) => void;
}

export const useWaveformStore = create<WaveformState>((set) => ({
  status: {},
  waveforms: {},
  setStatus: (url, status) =>
    set((s) => ({ status: { ...s.status, [url]: status } })),
  setWaveform: (url, waveform) =>
    set((s) => ({
      waveforms: { ...s.waveforms, [url]: waveform },
      status: { ...s.status, [url]: 'ready' },
    })),
  invalidate: (url) =>
    set((s) => {
      const nextStatus = { ...s.status };
      const nextWaveforms = { ...s.waveforms };
      delete nextStatus[url];
      delete nextWaveforms[url];
      return { status: nextStatus, waveforms: nextWaveforms };
    }),
}));
