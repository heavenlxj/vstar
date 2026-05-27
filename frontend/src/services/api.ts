/**
 * API client for Director Studio backend
 */
import { getAccessToken } from './supabase';

const API_BASE = '/api';

class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  const token = await getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      json?.detail || json?.message || `Request failed: ${res.status}`,
      res.status,
      json,
    );
  }

  return json?.data !== undefined ? json.data : json;
}

// ==================== Projects ====================

export const projectsApi = {
  create: (data: {
    name: string;
    prompt?: string;
    template_id?: string;
    aspect_ratio?: string;
    target_duration?: number;
    cinematic?: Record<string, any>;
  }) => request<any>('/director/projects', { method: 'POST', body: JSON.stringify(data) }),

  list: (limit = 50, offset = 0) =>
    request<any[]>(`/director/projects?limit=${limit}&offset=${offset}`),

  get: (id: string) => request<any>(`/director/projects/${id}`),

  update: (id: string, data: Record<string, any>) =>
    request<any>(`/director/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => request<any>(`/director/projects/${id}`, { method: 'DELETE' }),
};

// ==================== Storyboard ====================

export const storyboardApi = {
  generate: (data: {
    project_id: string;
    prompt: string;
    shot_count?: number;
    style_guidance?: string;
  }) => request<{ shots: any[]; count: number }>('/director/storyboard/generate', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  getShots: (projectId: string) => request<any[]>(`/director/storyboard/${projectId}`),

  updateShot: (shotId: string, data: Record<string, any>) =>
    request<any>(`/director/shots/${shotId}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteShot: (shotId: string) =>
    request<any>(`/director/shots/${shotId}`, { method: 'DELETE' }),

  generateShot: (shotId: string, data: { model_id?: string; output_type?: string }) =>
    request<any>(`/director/shots/${shotId}/generate`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  batchGenerate: (data: { shot_ids: string[]; model_id?: string; output_type?: string }) =>
    request<any>('/director/shots/batch-generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  reorder: (shotIds: string[]) =>
    request<any>('/director/storyboard/reorder', {
      method: 'POST',
      body: JSON.stringify({ shot_ids: shotIds }),
    }),
};

// ==================== Characters ====================

export const charactersApi = {
  create: (data: { name: string; project_id?: string; description?: string; face_reference_url?: string }) =>
    request<any>('/director/characters', { method: 'POST', body: JSON.stringify(data) }),

  list: (projectId?: string) =>
    request<any[]>(`/director/characters${projectId ? `?project_id=${projectId}` : ''}`),

  update: (id: string, data: Record<string, any>) =>
    request<any>(`/director/characters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => request<any>(`/director/characters/${id}`, { method: 'DELETE' }),

  faceLock: (id: string) =>
    request<any>(`/director/characters/${id}/face-lock`, { method: 'POST' }),
};

// ==================== Templates ====================

export const templatesApi = {
  list: (filters?: { platform?: string; category?: string; tier?: string }) => {
    const params = new URLSearchParams();
    if (filters?.platform) params.set('platform', filters.platform);
    if (filters?.category) params.set('category', filters.category);
    if (filters?.tier) params.set('tier', filters.tier);
    const qs = params.toString();
    return request<any[]>(`/director/templates${qs ? `?${qs}` : ''}`);
  },

  get: (id: string) => request<any>(`/director/templates/${id}`),

  apply: (id: string, data: { project_name?: string; prompt?: string }) =>
    request<any>(`/director/templates/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ==================== Timeline ====================

export const timelineApi = {
  get: (projectId: string) => request<any>(`/director/timeline/${projectId}`),

  update: (projectId: string, data: Record<string, any>) =>
    request<any>(`/director/timeline/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  export: (projectId: string) =>
    request<any>(`/director/timeline/${projectId}/export`, { method: 'POST' }),
};

// ==================== Prompt Compiler ====================

export const promptApi = {
  compile: (data: { description: string; cinematic: Record<string, any> }) =>
    request<{ compiled_prompt: string; components: Record<string, string> }>(
      '/director/compile-prompt',
      { method: 'POST', body: JSON.stringify(data) },
    ),
};

// ==================== AI Director ====================

export const aiDirectorApi = {
  suggest: (data: { project_id: string; context: string; shot_id?: string }) =>
    request<{ suggestion: string; improvements?: string[]; alternative_shots?: string[] }>(
      '/director/ai-suggest',
      { method: 'POST', body: JSON.stringify(data) },
    ),
};

// ==================== ViMax Pipeline ====================

export const vimaxApi = {
  ideaToStoryboard: (data: {
    project_id: string;
    idea: string;
    user_requirement?: string;
    style?: string;
    shot_count?: number;
    model_id?: string;
  }) => request<any>('/director/vimax/idea-to-storyboard', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  scriptToStoryboard: (data: {
    project_id: string;
    script: string;
    user_requirement?: string;
    style?: string;
    shot_count?: number;
    model_id?: string;
  }) => request<any>('/director/vimax/script-to-storyboard', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  getStatus: (pipelineId: string) =>
    request<any>(`/director/vimax/pipeline/${pipelineId}/status`),

  cancel: (pipelineId: string) =>
    request<any>(`/director/vimax/pipeline/${pipelineId}/cancel`, { method: 'POST' }),
};

// ==================== Audio ====================

export const audioApi = {
  generateMusic: (data: { project_id: string; style?: string; duration?: number; custom_prompt?: string }) =>
    request<{ url?: string; error?: string; style: string }>('/director/audio/music', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  generateVoice: (data: { project_id: string; text: string; voice?: string; speed?: number }) =>
    request<{ url?: string; error?: string }>('/director/audio/voice', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  generateSubtitles: (project_id: string) =>
    request<any[]>('/director/audio/subtitles', {
      method: 'POST',
      body: JSON.stringify({ project_id }),
    }),
};
