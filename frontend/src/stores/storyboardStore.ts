import { create } from 'zustand';
import { storyboardApi, projectsApi } from '@/services/api';

interface StoryboardShot {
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

interface StoryboardState {
  // Data
  shots: StoryboardShot[];
  selectedShotId: string | null;
  isGenerating: boolean;
  isLoading: boolean;
  error: string | null;

  // Pipeline actions
  generateStoryboard: (projectId: string, prompt: string, shotCount?: number) => Promise<void>;
  loadShots: (projectId: string) => Promise<void>;
  updateShot: (shotId: string, data: Partial<StoryboardShot>) => Promise<void>;
  deleteShot: (shotId: string) => Promise<void>;
  reorderShots: (shotIds: string[]) => Promise<void>;

  // Generation
  generateShotMedia: (shotId: string, outputType?: string, modelId?: string) => Promise<void>;
  batchGenerate: (shotIds: string[], outputType?: string, modelId?: string) => Promise<void>;

  // Selection
  selectShot: (id: string | null) => void;
  clearError: () => void;
}

export const useStoryboardStore = create<StoryboardState>((set, get) => ({
  shots: [],
  selectedShotId: null,
  isGenerating: false,
  isLoading: false,
  error: null,

  generateStoryboard: async (projectId, prompt, shotCount) => {
    set({ isGenerating: true, error: null });
    try {
      const result = await storyboardApi.generate({
        project_id: projectId,
        prompt,
        shot_count: shotCount,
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
      set((s) => ({
        shots: s.shots.filter((shot) => shot.id !== shotId),
        selectedShotId: s.selectedShotId === shotId ? null : s.selectedShotId,
      }));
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

  selectShot: (selectedShotId) => set({ selectedShotId }),
  clearError: () => set({ error: null }),
}));
