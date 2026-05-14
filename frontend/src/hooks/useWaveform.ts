import { useEffect } from 'react';
import { useWaveformStore, type Waveform } from '@/stores/waveformStore';

/**
 * Offline-decode an audio URL into peak buckets and cache the result on
 * `waveformStore`. Components re-read the cache and re-render once decoding
 * finishes, so callers just need to call this hook from where they want a
 * waveform displayed.
 *
 * `targetBuckets` controls horizontal resolution of the visualization; the
 * default of 256 is fine for most clip widths up to ~600px. We mix all
 * channels into one mono peak per bucket (max of |sample|).
 *
 * Decoding uses `OfflineAudioContext` via the same `AudioContext` constructor
 * webkit prefix path as the audio engine; we share no graph nodes with that
 * engine — this is a one-shot decode + summarize.
 */

const DEFAULT_BUCKETS = 256;
let sharedContext: AudioContext | null = null;

function getDecoderContext(): AudioContext | null {
  if (sharedContext) return sharedContext;
  const Ctor: typeof AudioContext | undefined =
    typeof window !== 'undefined'
      ? window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      : undefined;
  if (!Ctor) return null;
  sharedContext = new Ctor();
  return sharedContext;
}

export function useWaveform(url: string | null | undefined, targetBuckets = DEFAULT_BUCKETS) {
  const status = useWaveformStore((s) => (url ? s.status[url] ?? 'idle' : 'idle'));
  const waveform = useWaveformStore((s) => (url ? s.waveforms[url] : undefined));
  const setStatus = useWaveformStore((s) => s.setStatus);
  const setWaveform = useWaveformStore((s) => s.setWaveform);

  useEffect(() => {
    if (!url) return;
    const current = useWaveformStore.getState();
    // Already cached or in-flight; just observe.
    if (current.waveforms[url]) return;
    if (current.status[url] === 'loading') return;

    const ctx = getDecoderContext();
    if (!ctx) return;

    let cancelled = false;
    setStatus(url, 'loading');

    (async () => {
      try {
        // Fetch as ArrayBuffer; `decodeAudioData` clones the buffer internally.
        const response = await fetch(url, { credentials: 'omit' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buf = await response.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(buf.slice(0));

        if (cancelled) return;

        const channels = audioBuf.numberOfChannels;
        const totalSamples = audioBuf.length;
        const buckets = Math.min(targetBuckets, totalSamples);
        const peaks = new Float32Array(buckets);
        const samplesPerBucket = Math.max(1, Math.floor(totalSamples / buckets));

        // We iterate channels first so we only call getChannelData once per
        // channel — the underlying typed-array access is hot.
        for (let ch = 0; ch < channels; ch += 1) {
          const data = audioBuf.getChannelData(ch);
          for (let b = 0; b < buckets; b += 1) {
            const start = b * samplesPerBucket;
            const end = Math.min(start + samplesPerBucket, totalSamples);
            let peak = 0;
            for (let i = start; i < end; i += 1) {
              const v = Math.abs(data[i]);
              if (v > peak) peak = v;
            }
            // Mix channels by keeping the loudest peak across them.
            if (peak > peaks[b]) peaks[b] = peak;
          }
        }

        const result: Waveform = {
          peaks,
          channels,
          duration: audioBuf.duration,
        };
        if (!cancelled) setWaveform(url, result);
      } catch {
        if (!cancelled) setStatus(url, 'error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [url, targetBuckets, setStatus, setWaveform]);

  return { status, waveform };
}
