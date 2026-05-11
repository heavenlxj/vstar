import { create } from 'zustand';
import { templatesApi } from '@/services/api';

interface Template {
  id: string;
  name: string;
  description?: string;
  platform?: string;
  category?: string;
  aspect_ratio: string;
  target_duration?: number;
  shot_presets?: any[];
  style_preset?: Record<string, any>;
  thumbnail_url?: string;
  is_premium: boolean;
  tier: string;
}

interface TemplateState {
  templates: Template[];
  selectedTemplate: Template | null;
  isLoading: boolean;
  error: string | null;
  filterPlatform: string | null;
  filterCategory: string | null;

  loadTemplates: (filters?: { platform?: string; category?: string }) => Promise<void>;
  selectTemplate: (template: Template | null) => void;
  applyTemplate: (templateId: string, projectName?: string, prompt?: string) => Promise<any>;
  setFilterPlatform: (platform: string | null) => void;
  setFilterCategory: (category: string | null) => void;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  selectedTemplate: null,
  isLoading: false,
  error: null,
  filterPlatform: null,
  filterCategory: null,

  loadTemplates: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const { filterPlatform, filterCategory } = get();
      const templates = await templatesApi.list({
        platform: filters?.platform || filterPlatform || undefined,
        category: filters?.category || filterCategory || undefined,
      });
      set({ templates: templates || [], isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e.message || 'Failed to load templates' });
    }
  },

  selectTemplate: (selectedTemplate) => set({ selectedTemplate }),

  applyTemplate: async (templateId, projectName, prompt) => {
    try {
      const project = await templatesApi.apply(templateId, { project_name: projectName, prompt });
      return project;
    } catch (e: any) {
      set({ error: e.message || 'Failed to apply template' });
      throw e;
    }
  },

  setFilterPlatform: (filterPlatform) => set({ filterPlatform }),
  setFilterCategory: (filterCategory) => set({ filterCategory }),
}));
