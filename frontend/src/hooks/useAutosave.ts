import { useEffect, useRef } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';

interface AutosaveOptions {
  projectId: string | undefined;
  /** Debounce window in ms; defaults to 2000. */
  debounceMs?: number;
  /** Disable autosave entirely. */
  enabled?: boolean;
}

/**
 * Auto-persist timeline changes after a debounced quiet period.
 *
 * Strategy:
 *  - Subscribe to `isDirty` transitions on the timelineStore. While dirty,
 *    schedule a save after `debounceMs` of inactivity (the timer is reset on
 *    every store change).
 *  - Save is skipped when another save is already in flight; the next dirty
 *    transition will pick it up.
 *  - The hook also fires a final save when the component unmounts so users
 *    don't lose work by navigating away mid-edit.
 */
export function useAutosave({
  projectId,
  debounceMs = 2000,
  enabled = true,
}: AutosaveOptions) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!enabled || !projectId) return;

    // Listening to the whole store is fine — zustand only fires when state
    // actually changes, and the body short-circuits when nothing's dirty.
    const unsub = useTimelineStore.subscribe((state) => {
      if (!state.isDirty || state.isSaving) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        if (inFlightRef.current) return;
        const latest = useTimelineStore.getState();
        if (!latest.isDirty) return;
        inFlightRef.current = true;
        try {
          await latest.save(projectId);
        } finally {
          inFlightRef.current = false;
        }
      }, debounceMs);
    });

    return () => {
      unsub();
      if (timerRef.current) clearTimeout(timerRef.current);
      // Flush on unmount if there's still dirty state. We intentionally don't
      // await — react cleanup is synchronous, and the request will continue
      // in the background even if the component is gone.
      const latest = useTimelineStore.getState();
      if (latest.isDirty && !latest.isSaving) {
        void latest.save(projectId);
      }
    };
  }, [projectId, debounceMs, enabled]);
}
