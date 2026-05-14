import { create } from 'zustand';
import type { VibeDimension } from '@/data/vibe';
import { VIBE_DIMENSIONS, findVibeOption } from '@/data/vibe';
import type { CameraConfig, StyleConfig } from '@/types/cinematic';
import { useCinematicStore } from '@/stores/cinematicStore';

export type VibeSelections = Record<VibeDimension, string | null>;

const emptySelections: VibeSelections = {
  mood: null,
  visual: null,
  camera: null,
  rhythm: null,
  character: null,
  platform: null,
};

/** Mirrors `cinematicStore` initial values — vibe recompute starts here + selected layers. */
const CINEMATIC_BASE = {
  genre: 'action',
  aspectRatio: '16:9',
  duration: '5s',
  style: {
    colorPalette: 'teal-orange',
    lighting: 'soft-window',
    cameraMoveset: 'dreamy-flow',
  } satisfies StyleConfig,
  camera: {
    camera: 'clean-digital',
    lens: 'vintage-haze',
    focalLength: 35,
    aperture: 1.4,
  } satisfies CameraConfig,
};

export interface AudioHints {
  voice: string;
  environment: string;
  music: string;
}

interface VibeState {
  selections: VibeSelections;
  audioHints: AudioHints;
  setSelection: (dim: VibeDimension, optionId: string | null) => void;
  toggleSelection: (dim: VibeDimension, optionId: string) => void;
  setAudioHint: (key: keyof AudioHints, value: string) => void;
  resetVibes: () => void;
  buildSynthesizedPrompt: () => string;
  buildStyleGuidance: () => string;
  hasAnyVibeSelection: () => boolean;
}

function reapplyCinematicFromSelections(selections: VibeSelections) {
  let genre = CINEMATIC_BASE.genre;
  let aspectRatio = CINEMATIC_BASE.aspectRatio;
  let duration = CINEMATIC_BASE.duration;
  const style: StyleConfig = { ...CINEMATIC_BASE.style };
  const camera: CameraConfig = { ...CINEMATIC_BASE.camera };

  for (const meta of VIBE_DIMENSIONS) {
    const id = selections[meta.id];
    const opt = id ? findVibeOption(meta.id, id) : undefined;
    if (!opt?.cinematic) continue;
    const c = opt.cinematic;
    if (c.genre) genre = c.genre;
    if (c.aspectRatio) aspectRatio = c.aspectRatio;
    if (c.duration) duration = c.duration;
    if (c.colorPalette) style.colorPalette = c.colorPalette;
    if (c.lighting) style.lighting = c.lighting;
    if (c.cameraMoveset) style.cameraMoveset = c.cameraMoveset;
    if (c.camera) camera.camera = c.camera;
  }

  const z = useCinematicStore.getState();
  z.setGenre(genre);
  z.setAspectRatio(aspectRatio);
  z.setDuration(duration);
  z.setStyle(style);
  z.setCamera(camera);
}

function collectPromptTags(selections: VibeSelections): string[] {
  const tags: string[] = [];
  for (const meta of VIBE_DIMENSIONS) {
    const id = selections[meta.id];
    const opt = id ? findVibeOption(meta.id, id) : undefined;
    if (opt?.promptTags?.length) tags.push(...opt.promptTags);
  }
  return tags;
}

export const useVibeStore = create<VibeState>((set, get) => ({
  selections: { ...emptySelections },
  audioHints: { voice: '', environment: '', music: '' },

  setSelection: (dim, optionId) => {
    set((s) => ({ selections: { ...s.selections, [dim]: optionId } }));
    reapplyCinematicFromSelections(get().selections);
  },

  toggleSelection: (dim, optionId) => {
    set((s) => {
      const cur = s.selections[dim];
      const next = cur === optionId ? null : optionId;
      return { selections: { ...s.selections, [dim]: next } };
    });
    reapplyCinematicFromSelections(get().selections);
  },

  setAudioHint: (key, value) =>
    set((s) => ({ audioHints: { ...s.audioHints, [key]: value } })),

  resetVibes: () => {
    set({ selections: { ...emptySelections }, audioHints: { voice: '', environment: '', music: '' } });
    reapplyCinematicFromSelections(emptySelections);
  },

  buildSynthesizedPrompt: () => {
    const tags = collectPromptTags(get().selections);
    if (!tags.length) {
      return 'A cinematic short sequence with premium studio composition, clear visual hierarchy, and emotionally grounded pacing.';
    }
    return tags.join(', ') + '.';
  },

  buildStyleGuidance: () => {
    const parts: string[] = [];
    const syn = get().buildSynthesizedPrompt();
    parts.push(`Director vibe intent: ${syn}`);
    const { voice, environment, music } = get().audioHints;
    if (voice.trim()) parts.push(`Voice / dialogue: ${voice.trim()}`);
    if (environment.trim()) parts.push(`Environment / world: ${environment.trim()}`);
    if (music.trim()) parts.push(`Music / sonic mood: ${music.trim()}`);
    return parts.join('\n');
  },

  hasAnyVibeSelection: () => VIBE_DIMENSIONS.some((m) => get().selections[m.id] != null),
}));
