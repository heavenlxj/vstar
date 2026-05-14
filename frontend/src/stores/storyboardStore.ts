import { create } from 'zustand';
import { storyboardApi, projectsApi } from '@/services/api';

export interface StoryboardShot {
  id: string;
  project_id: string;
  shot_number: number;
  description: string;
  duration: number;
  compiled_prompt?: string;
  image_url?: string;
  video_url?: string;
  generation_status: 'pending' | 'generating' | 'completed' | 'failed';
  generation_task_id?: string;
  camera_motion?: string;
  lighting?: string;
  lens?: string;
  camera_body?: string;
  color_palette?: string;
  focal_length?: number;
  aperture?: number;
  speed_curve?: string;
  character_ids: string[];
  sort_order: number;
}

/**
 * Subset of StoryboardShot fields that downstream batch-apply may rewrite.
 * Keep this in sync with cinematic param columns on the kinkora `storyboard_shots` table.
 */
export type StoryboardShotPatch = Partial<
  Pick<
    StoryboardShot,
    | 'description'
    | 'duration'
    | 'camera_motion'
    | 'lighting'
    | 'lens'
    | 'camera_body'
    | 'color_palette'
    | 'focal_length'
    | 'aperture'
    | 'speed_curve'
    | 'character_ids'
  >
>;

interface StoryboardState {
  // ─── Data ─────────────────────────────────────────────────────────────
  shots: StoryboardShot[];
  /** Legacy single-select pointer. Mirrors `selectedShotIds[0] ?? null`. */
  selectedShotId: string | null;
  /** Source of truth for selection — supports 0, 1, or N shots. */
  selectedShotIds: string[];
  isGenerating: boolean;
  isLoading: boolean;
  /** Set per shot id while a batch apply is in flight. */
  pendingShotIds: string[];
  error: string | null;

  // ─── Pipeline actions ────────────────────────────────────────────────
  generateStoryboard: (
    projectId: string,
    prompt: string,
    shotCount?: number,
    styleGuidance?: string,
  ) => Promise<void>;
  loadShots: (projectId: string) => Promise<void>;
  updateShot: (shotId: string, data: Partial<StoryboardShot>) => Promise<void>;
  deleteShot: (shotId: string) => Promise<void>;
  reorderShots: (shotIds: string[]) => Promise<void>;

  // ─── Generation ──────────────────────────────────────────────────────
  generateShotMedia: (shotId: string, outputType?: string, modelId?: string) => Promise<void>;
  batchGenerate: (shotIds: string[], outputType?: string, modelId?: string) => Promise<void>;

  // ─── Selection (single + multi) ──────────────────────────────────────
  selectShot: (id: string | null) => void;
  toggleShotSelection: (id: string, additive?: boolean) => void;
  setShotSelection: (ids: string[]) => void;
  clearShotSelection: () => void;
  isShotSelected: (id: string) => boolean;

  // ─── Bulk cinematic apply ────────────────────────────────────────────
  /**
   * Apply a cinematic patch to many shots. Resolves after every PUT settles.
   * On failure, sets `error` but leaves the rest of the batch committed locally.
   */
  applyCinematicToShots: (shotIds: string[], patch: StoryboardShotPatch) => Promise<void>;

  // ─── Misc ────────────────────────────────────────────────────────────
  clearError: () => void;
}

export const useStoryboardStore = create<StoryboardState>((set, get) => ({
  shots: [],
  selectedShotId: null,
  selectedShotIds: [],
  isGenerating: false,
  isLoading: false,
  pendingShotIds: [],
  error: null,

  generateStoryboard: async (projectId, prompt, shotCount, styleGuidance) => {
    set({ isGenerating: true, error: null });
    try {
      const result = await storyboardApi.generate({
        project_id: projectId,
        prompt,
        shot_count: shotCount,
        style_guidance: styleGuidance,
      });
      set({ shots: result.shots, isGenerating: false });
    } catch (e: any) {
      set({ isGenerating: false, error: e.message || 'Failed to generate storyboard' });
    }
  },

  loadShots: async (projectId) => {
    set({ isLoading: true, error: null });
    try {
      const shots = await storyboardApi.getShots(projectId);
      set({ shots: shots || [], isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e.message || 'Failed to load shots' });
    }
  },

  updateShot: async (shotId, data) => {
    try {
      const updated = await storyboardApi.updateShot(shotId, data);
      set((s) => ({
        shots: s.shots.map((shot) => (shot.id === shotId ? { ...shot, ...updated } : shot)),
      }));
    } catch (e: any) {
      set({ error: e.message || 'Failed to update shot' });
    }
  },

  deleteShot: async (shotId) => {
    try {
      await storyboardApi.deleteShot(shotId);
      set((s) => {
        const nextIds = s.selectedShotIds.filter((id) => id !== shotId);
        return {
          shots: s.shots.filter((shot) => shot.id !== shotId),
          selectedShotIds: nextIds,
          selectedShotId: nextIds[0] ?? null,
        };
      });
    } catch (e: any) {
      set({ error: e.message || 'Failed to delete shot' });
    }
  },

  reorderShots: async (shotIds) => {
    try {
      await storyboardApi.reorder(shotIds);
      // Re-sort local state
      const { shots } = get();
      const ordered = shotIds.map((id, i) => {
        const shot = shots.find((s) => s.id === id);
        return shot ? { ...shot, sort_order: i, shot_number: i + 1 } : null;
      }).filter(Boolean) as StoryboardShot[];
      set({ shots: ordered });
    } catch (e: any) {
      set({ error: e.message || 'Failed to reorder shots' });
    }
  },

  generateShotMedia: async (shotId, outputType = 'video', modelId) => {
    set((s) => ({
      shots: s.shots.map((shot) =>
        shot.id === shotId ? { ...shot, generation_status: 'generating' } : shot,
      ),
    }));
    try {
      const result = await storyboardApi.generateShot(shotId, {
        model_id: modelId,
        output_type: outputType,
      });
      set((s) => ({
        shots: s.shots.map((shot) =>
          shot.id === shotId
            ? { ...shot, generation_status: 'generating', compiled_prompt: result.compiled_prompt }
            : shot,
        ),
      }));
    } catch (e: any) {
      set((s) => ({
        shots: s.shots.map((shot) =>
          shot.id === shotId ? { ...shot, generation_status: 'failed' } : shot,
        ),
        error: e.message || 'Failed to generate shot',
      }));
    }
  },

  batchGenerate: async (shotIds, outputType = 'video', modelId) => {
    // Mark all as generating
    set((s) => ({
      shots: s.shots.map((shot) =>
        shotIds.includes(shot.id) ? { ...shot, generation_status: 'generating' } : shot,
      ),
    }));
    try {
      await storyboardApi.batchGenerate({
        shot_ids: shotIds,
        model_id: modelId,
        output_type: outputType,
      });
    } catch (e: any) {
      set({ error: e.message || 'Failed to batch generate' });
    }
  },

  // ─── Selection ─────────────────────────────────────────────────────
  selectShot: (selectedShotId) =>
    set({
      selectedShotId,
      selectedShotIds: selectedShotId ? [selectedShotId] : [],
    }),

  toggleShotSelection: (id, additive = false) => {
    set((s) => {
      const has = s.selectedShotIds.includes(id);
      let next: string[];
      if (additive) {
        next = has ? s.selectedShotIds.filter((x) => x !== id) : [...s.selectedShotIds, id];
      } else {
        next = has && s.selectedShotIds.length === 1 ? [] : [id];
      }
      return { selectedShotIds: next, selectedShotId: next[0] ?? null };
    });
  },

  setShotSelection: (ids) =>
    set({ selectedShotIds: ids, selectedShotId: ids[0] ?? null }),

  clearShotSelection: () => set({ selectedShotIds: [], selectedShotId: null }),

  isShotSelected: (id) => get().selectedShotIds.includes(id),

  // ─── Bulk cinematic apply ──────────────────────────────────────────
  applyCinematicToShots: async (shotIds, patch) => {
    if (shotIds.length === 0) return;
    set((s) => ({ pendingShotIds: Array.from(new Set([...s.pendingShotIds, ...shotIds])) }));

    // Optimistically mirror the patch locally so the UI stays responsive even
    // while the backend round-trip is in flight. Failures will surface via
    // `error` but won't roll back — kinkora is the source of truth on next load.
    set((s) => ({
      shots: s.shots.map((shot) =>
        shotIds.includes(shot.id) ? { ...shot, ...patch } : shot,
      ),
    }));

    const results = await Promise.allSettled(
      shotIds.map((id) => storyboardApi.updateShot(id, patch)),
    );
    const rejected = results.filter((r) => r.status === 'rejected');
    const ok = results.length - rejected.length;
    set((s) => ({
      pendingShotIds: s.pendingShotIds.filter((id) => !shotIds.includes(id)),
      error: rejected.length
        ? `Applied to ${ok}/${results.length} shots; ${rejected.length} failed.`
        : s.error,
    }));
  },

  clearError: () => set({ error: null }),
}));
