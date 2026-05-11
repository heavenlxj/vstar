// ============================================================
// Cinematic System Types — based on init_product.md §十五~§十八
// ============================================================

export interface Genre {
  id: string;
  label: string;
  emoji: string;
  promptTag: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  preview: string;
  colors: string[];
  promptTag: string;
}

export interface LightingOption {
  id: string;
  name: string;
  desc: string;
  icon?: string;
  promptTag: string;
}

export interface CameraMoveset {
  id: string;
  name: string;
  desc: string;
  category: 'basic' | 'advanced';
  promptTag: string;
}

export interface CameraType {
  id: string;
  name: string;
  desc: string;
}

export interface LensType {
  id: string;
  name: string;
  desc: string;
}

export interface AperturePreset {
  value: number;
  label: string;
  desc: string;
}

export interface AspectRatio {
  id: string;
  label: string;
  desc: string;
  value: string;
}

export interface Duration {
  id: string;
  label: string;
  desc: string;
  seconds: number;
}

// Shot-level cinematic config
export interface ShotCinematic {
  genre: string;
  colorPalette: string;
  lighting: string;
  cameraMoveset: string;
  camera: string;
  lens: string;
  focalLength: number;
  aperture: number;
}

// Project-level style config
export interface StyleConfig {
  colorPalette: string;
  lighting: string;
  cameraMoveset: string;
}

// Project-level camera config
export interface CameraConfig {
  camera: string;
  lens: string;
  focalLength: number;
  aperture: number;
}

// Shot type used across the app
export interface Shot {
  id: string;
  number: number;
  description: string;
  cinematic: ShotCinematic;
  thumbnail?: string;
  videoUrl?: string;
  status: 'draft' | 'generating' | 'ready' | 'error';
  characterIds: string[];
}

// Character type
export interface Character {
  id: string;
  name: string;
  code: string;
  description: string;
  thumbnail?: string;
  faceLocked: boolean;
  variations: string[];
}

// Timeline clip
export interface TimelineClip {
  id: string;
  name: string;
  start: number;
  duration: number;
  track: number;
  type: 'video' | 'audio' | 'text' | 'sfx' | 'voice';
  shotId?: string;
}
