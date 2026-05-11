import { useEffect, useRef } from 'react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { storyboardApi } from '@/services/api';

const POLL_INTERVAL_MS = 5000;

/**
 * Polls for generation status updates on shots that are in 'generating' state.
 * Automatically updates the store when shots complete or fail.
 */
export function useShotPolling(projectId: string | undefined) {
  const { shots, loadShots } = useStoryboardStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generatingShots = shots.filter((s) => s.generation_status === 'generating');

  useEffect(() => {
    if (!projectId || generatingShots.length === 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Start polling
    intervalRef.current = setInterval(async () => {
      try {
        const freshShots = await storyboardApi.getShots(projectId);
        if (!freshShots) return;

        const store = useStoryboardStore.getState();
        const stillGenerating = freshShots.some(
          (s: any) => s.generation_status === 'generating'
        );

        // Check if any status changed
        const changed = freshShots.some((fresh: any) => {
          const local = store.shots.find((l) => l.id === fresh.id);
          return local && local.generation_status !== fresh.generation_status;
        });

        if (changed) {
          // Merge fresh data into store
          useStoryboardStore.setState({
            shots: freshShots.map((fresh: any) => {
              const local = store.shots.find((l) => l.id === fresh.id);
              return { ...local, ...fresh };
            }),
          });
        }

        // Stop polling if nothing is generating anymore
        if (!stillGenerating && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } catch (e) {
        // Silently fail — will retry on next interval
      }
    }, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [projectId, generatingShots.length]);
}
