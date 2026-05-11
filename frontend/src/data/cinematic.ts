import type {
  Genre, ColorPalette, LightingOption, CameraMoveset,
  CameraType, LensType, AperturePreset, AspectRatio, Duration,
} from '@/types/cinematic';

// §十五 Genre System — expanded to 14
export const GENRES: Genre[] = [
  { id: 'action', label: 'Action', emoji: '⚡', promptTag: 'action movie style' },
  { id: 'drama', label: 'Drama', emoji: '🎭', promptTag: 'dramatic cinematic' },
  { id: 'comedy', label: 'Comedy', emoji: '😄', promptTag: 'light comedy tone' },
  { id: 'horror', label: 'Horror', emoji: '👻', promptTag: 'horror atmosphere' },
  { id: 'noir', label: 'Noir', emoji: '🕵️', promptTag: 'film noir style' },
  { id: 'epic', label: 'Epic', emoji: '⚔️', promptTag: 'epic cinematic scale' },
  { id: 'romance', label: 'Romance', emoji: '💕', promptTag: 'romantic atmosphere' },
  { id: 'sci-fi', label: 'Sci-Fi', emoji: '🚀', promptTag: 'science fiction futuristic' },
  { id: 'fantasy', label: 'Fantasy', emoji: '🐉', promptTag: 'fantasy magical realm' },
  { id: 'documentary', label: 'Documentary', emoji: '📹', promptTag: 'documentary realism' },
  { id: 'anime', label: 'Anime', emoji: '🎌', promptTag: 'anime visual style' },
  { id: 'commercial', label: 'Commercial', emoji: '💎', promptTag: 'luxury brand commercial' },
  { id: 'music-video', label: 'Music Video', emoji: '🎵', promptTag: 'music video aesthetic' },
  { id: 'thriller', label: 'Thriller', emoji: '🔍', promptTag: 'suspense thriller' },
];

// §十六 Color Palette — expanded to 10
export const COLOR_PALETTES: ColorPalette[] = [
  { id: 'teal-orange', name: 'Cinematic Teal', preview: 'linear-gradient(135deg, #1a4d5e 0%, #ff8c42 100%)', colors: ['#1a4d5e', '#ff8c42'], promptTag: 'teal and orange color grading' },
  { id: 'cold-steel', name: 'Cold Steel', preview: 'linear-gradient(135deg, #1a2332 0%, #98c1d9 100%)', colors: ['#1a2332', '#98c1d9'], promptTag: 'cold blue steel tones' },
  { id: 'hyper-neon', name: 'Hyper Neon', preview: 'linear-gradient(135deg, #ff006e 0%, #3a86ff 100%)', colors: ['#ff006e', '#3a86ff'], promptTag: 'neon vibrant colors' },
  { id: 'warm-film', name: 'Warm Film', preview: 'linear-gradient(135deg, #8b4513 0%, #fff8e7 100%)', colors: ['#8b4513', '#fff8e7'], promptTag: 'warm film stock tones' },
  { id: 'noir-bw', name: 'Noir B&W', preview: 'linear-gradient(135deg, #000000 0%, #ffffff 100%)', colors: ['#000000', '#ffffff'], promptTag: 'black and white high contrast' },
  { id: 'pastel', name: 'Pastel Dream', preview: 'linear-gradient(135deg, #ffc6ff 0%, #caffbf 100%)', colors: ['#ffc6ff', '#caffbf'], promptTag: 'soft pastel dreamy tones' },
  { id: 'golden-hour', name: 'Golden Hour', preview: 'linear-gradient(135deg, #ff9a3c 0%, #ff3cac 100%)', colors: ['#ff9a3c', '#ff3cac'], promptTag: 'golden hour warm light' },
  { id: 'forest-moss', name: 'Forest Moss', preview: 'linear-gradient(135deg, #2d4a22 0%, #a8c99b 100%)', colors: ['#2d4a22', '#a8c99b'], promptTag: 'natural forest green tones' },
  { id: 'vintage-sepia', name: 'Vintage Sepia', preview: 'linear-gradient(135deg, #704214 0%, #d4a574 100%)', colors: ['#704214', '#d4a574'], promptTag: 'vintage sepia aged film' },
  { id: 'cyberpunk', name: 'Cyberpunk', preview: 'linear-gradient(135deg, #0d0221 0%, #ff00ff 50%, #00ffff 100%)', colors: ['#0d0221', '#ff00ff', '#00ffff'], promptTag: 'cyberpunk neon purple cyan' },
];

// §十七 Lighting — expanded to 10
export const LIGHTING_OPTIONS: LightingOption[] = [
  { id: 'soft-window', name: 'Soft Window', desc: 'Natural diffused light', promptTag: 'soft window natural lighting' },
  { id: 'backlight', name: 'Backlight', desc: 'Dramatic silhouette', promptTag: 'backlit dramatic silhouette' },
  { id: 'sunset-glow', name: 'Sunset Glow', desc: 'Warm golden hour', promptTag: 'golden hour sunset glow' },
  { id: 'overhead', name: 'Overhead', desc: 'Top-down drama', promptTag: 'overhead dramatic lighting' },
  { id: 'neon-street', name: 'Neon Street', desc: 'Urban cyberpunk', promptTag: 'neon street lights urban' },
  { id: 'moonlight', name: 'Moonlight', desc: 'Cool blue night', promptTag: 'moonlight cool blue night' },
  { id: 'horror-flicker', name: 'Horror Flicker', desc: 'Unsettling flicker', promptTag: 'flickering horror lighting' },
  { id: 'studio-three', name: 'Studio 3-Point', desc: 'Professional setup', promptTag: 'three point studio lighting' },
  { id: 'candle-warm', name: 'Candlelight', desc: 'Warm intimate glow', promptTag: 'candlelight warm intimate' },
  { id: 'ring-light', name: 'Ring Light', desc: 'Even frontal fill', promptTag: 'ring light even frontal' },
];

// §十八 Camera Moveset — 12 basic + 11 advanced = 23
export const CAMERA_MOVESETS: CameraMoveset[] = [
  // Basic
  { id: 'static', name: 'Static', desc: 'No camera movement', category: 'basic', promptTag: 'static camera' },
  { id: 'pan-left', name: 'Pan Left', desc: 'Horizontal left sweep', category: 'basic', promptTag: 'camera pan left' },
  { id: 'pan-right', name: 'Pan Right', desc: 'Horizontal right sweep', category: 'basic', promptTag: 'camera pan right' },
  { id: 'tilt-up', name: 'Tilt Up', desc: 'Vertical upward reveal', category: 'basic', promptTag: 'camera tilt up' },
  { id: 'tilt-down', name: 'Tilt Down', desc: 'Vertical downward reveal', category: 'basic', promptTag: 'camera tilt down' },
  { id: 'dolly-in', name: 'Dolly In', desc: 'Push toward subject', category: 'basic', promptTag: 'dolly in push forward' },
  { id: 'dolly-out', name: 'Dolly Out', desc: 'Pull away from subject', category: 'basic', promptTag: 'dolly out pull back' },
  { id: 'truck-left', name: 'Truck Left', desc: 'Lateral left movement', category: 'basic', promptTag: 'camera truck left lateral' },
  { id: 'truck-right', name: 'Truck Right', desc: 'Lateral right movement', category: 'basic', promptTag: 'camera truck right lateral' },
  { id: 'zoom-in', name: 'Zoom In', desc: 'Optical zoom closer', category: 'basic', promptTag: 'zoom in' },
  { id: 'zoom-out', name: 'Zoom Out', desc: 'Optical zoom wider', category: 'basic', promptTag: 'zoom out' },
  { id: 'handheld', name: 'Handheld', desc: 'Raw documentary feel', category: 'basic', promptTag: 'handheld shaky documentary' },
  // Advanced
  { id: 'orbit', name: 'Orbit', desc: 'Circle around subject', category: 'advanced', promptTag: 'orbit around subject' },
  { id: 'crane-up', name: 'Crane Up', desc: 'Rising reveal shot', category: 'advanced', promptTag: 'crane up rising shot' },
  { id: 'crane-down', name: 'Crane Down', desc: 'Descending approach', category: 'advanced', promptTag: 'crane down descending' },
  { id: 'slow-push', name: 'Slow Push', desc: 'Subtle forward creep', category: 'advanced', promptTag: 'slow push subtle forward' },
  { id: 'dreamy-flow', name: 'Dreamy Flow', desc: 'Smooth floating motion', category: 'advanced', promptTag: 'dreamy smooth floating camera' },
  { id: 'one-take', name: 'One Take', desc: 'Continuous oner shot', category: 'advanced', promptTag: 'one take continuous shot' },
  { id: 'epic-scale', name: 'Epic Scale', desc: 'Grand establishing', category: 'advanced', promptTag: 'epic scale grand establishing' },
  { id: 'intimate', name: 'Intimate', desc: 'Close personal space', category: 'advanced', promptTag: 'intimate close personal' },
  { id: 'vertigo-zoom', name: 'Vertigo Zoom', desc: 'Dolly zoom effect', category: 'advanced', promptTag: 'dolly zoom vertigo effect' },
  { id: 'whip-pan', name: 'Whip Pan', desc: 'Fast transition sweep', category: 'advanced', promptTag: 'whip pan fast transition' },
  { id: 'steadicam', name: 'Steadicam', desc: 'Smooth tracking walk', category: 'advanced', promptTag: 'steadicam smooth tracking' },
];

export const CAMERA_TYPES: CameraType[] = [
  { id: 'clean-digital', name: 'Clean Digital', desc: 'Sharp modern look' },
  { id: 'film-grain', name: 'Film Grain', desc: 'Organic texture' },
  { id: 'raw-16mm', name: 'Raw 16mm', desc: 'Gritty documentary' },
  { id: 'cinema-pro', name: 'Cinema Pro', desc: 'Theatrical quality' },
];

export const LENS_TYPES: LensType[] = [
  { id: 'vintage-haze', name: 'Vintage Haze', desc: 'Soft dreamy glow' },
  { id: 'anamorphic', name: 'Anamorphic', desc: 'Cinematic flares' },
  { id: 'portrait-prime', name: 'Portrait Prime', desc: 'Creamy bokeh' },
  { id: 'wide-cine', name: 'Wide Cine', desc: 'Expansive view' },
  { id: 'macro', name: 'Macro', desc: 'Extreme close-up detail' },
];

export const APERTURE_PRESETS: AperturePreset[] = [
  { value: 1.4, label: 'f/1.4', desc: 'Cinematic Blur' },
  { value: 2.8, label: 'f/2.8', desc: 'Soft Focus' },
  { value: 4, label: 'f/4', desc: 'Balanced' },
  { value: 8, label: 'f/8', desc: 'Sharp Detail' },
  { value: 11, label: 'f/11', desc: 'Deep Focus' },
];

export const ASPECT_RATIOS: AspectRatio[] = [
  { id: '16:9', label: '16:9', desc: 'Widescreen', value: '16:9' },
  { id: '9:16', label: '9:16', desc: 'Vertical', value: '9:16' },
  { id: '21:9', label: '21:9', desc: 'Cinematic Ultra', value: '21:9' },
  { id: '1:1', label: '1:1', desc: 'Square', value: '1:1' },
  { id: '4:3', label: '4:3', desc: 'Classic', value: '4:3' },
];

export const DURATIONS: Duration[] = [
  { id: '5s', label: '5 sec', desc: 'Quick clip', seconds: 5 },
  { id: '10s', label: '10 sec', desc: 'Short scene', seconds: 10 },
  { id: '30s', label: '30 sec', desc: 'Story beat', seconds: 30 },
  { id: '60s', label: '1 min', desc: 'Full scene', seconds: 60 },
  { id: '180s', label: '3 min', desc: 'Short film', seconds: 180 },
];

// Default cinematic config for new shots
export const DEFAULT_SHOT_CINEMATIC = {
  genre: 'action',
  colorPalette: 'teal-orange',
  lighting: 'soft-window',
  cameraMoveset: 'static',
  camera: 'clean-digital',
  lens: 'wide-cine',
  focalLength: 35,
  aperture: 2.8,
};
