import { create } from 'zustand';
import type { StyleConfig, CameraConfig } from '@/types/cinematic';

interface CinematicState {
  // Project-level defaults
  genre: string;
  aspectRatio: string;
  duration: string;
  style: StyleConfig;
  camera: CameraConfig;

  // Actions
  setGenre: (genre: string) => void;
  setAspectRatio: (ratio: string) => void;
  setDuration: (duration: string) => void;
  setStyle: (style: StyleConfig) => void;
  setCamera: (camera: CameraConfig) => void;
  reset: () => void;
}

const initialState = {
  genre: 'action',
  aspectRatio: '16:9',
  duration: '5s',
  style: {
    colorPalette: 'teal-orange',
    lighting: 'soft-window',
    cameraMoveset: 'dreamy-flow',
  },
  camera: {
    camera: 'clean-digital',
    lens: 'vintage-haze',
    focalLength: 35,
    aperture: 1.4,
  },
};

export const useCinematicStore = create<CinematicState>((set) => ({
  ...initialState,

  setGenre: (genre) => set({ genre }),
  setAspectRatio: (aspectRatio) => set({ aspectRatio }),
  setDuration: (duration) => set({ duration }),
  setStyle: (style) => set({ style }),
  setCamera: (camera) => set({ camera }),
  reset: () => set(initialState),
}));
