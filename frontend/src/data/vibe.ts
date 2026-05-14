/**
 * Vibe System — the soul of the Create page.
 *
 * Six dimensions form a "director's intent": Mood / Visual / Camera / Rhythm /
 * Character / Platform. Users pick from each column (each can be left blank),
 * and the system derives:
 *   1. A synthesized prompt seed (when user writes nothing)
 *   2. Default cinematic params (genre / palette / lighting / motion / AR / duration)
 *
 * Each option carries:
 *   - id            — stable slug
 *   - label         — short headline
 *   - description   — subtitle copy (for hover/inline)
 *   - emoji         — single glyph used until we wire real preview videos/LUTs
 *   - gradient      — fallback visual (CSS background) when no thumbnail yet
 *   - promptTags    — keywords folded into synthesized prompt
 *   - cinematic     — auto-applied cinematic defaults (override-friendly)
 */

import type { ShotCinematic } from '@/types/cinematic';

export type VibeDimension = 'mood' | 'visual' | 'camera' | 'rhythm' | 'character' | 'platform';

export interface VibeOption {
  id: string;
  label: string;
  description: string;
  emoji: string;
  /** CSS background gradient; eventually replaced by short looping preview videos. */
  gradient: string;
  /** Snippets composed into the synthesized prompt. */
  promptTags: string[];
  /** Defaults that flow into cinematicStore when this option is picked. */
  cinematic?: Partial<ShotCinematic & { aspectRatio: string; duration: string }>;
}

// ──────────────────────────────────────────────────────────────────────────────
// 1. MOOD — emotional core of the piece
// ──────────────────────────────────────────────────────────────────────────────
export const MOOD_OPTIONS: VibeOption[] = [
  {
    id: 'lonely',
    label: 'Lonely',
    description: 'Desolate solitude, quiet introspection',
    emoji: '🌙',
    gradient: 'linear-gradient(135deg, #1a2332 0%, #4a5d75 100%)',
    promptTags: ['lonely emotional atmosphere', 'desolate solitude', 'wide isolated framing'],
    cinematic: { lighting: 'moonlight', colorPalette: 'cold-steel' },
  },
  {
    id: 'dreamy',
    label: 'Dreamy',
    description: 'Ethereal floating, weightless beauty',
    emoji: '✨',
    gradient: 'linear-gradient(135deg, #ffc6ff 0%, #caffbf 100%)',
    promptTags: ['dreamy ethereal atmosphere', 'soft floating mood', 'weightless cinematic'],
    cinematic: { lighting: 'soft-window', colorPalette: 'pastel' },
  },
  {
    id: 'luxury',
    label: 'Luxury',
    description: 'Premium opulence, slow elegance',
    emoji: '💎',
    gradient: 'linear-gradient(135deg, #1a1a1a 0%, #b8945e 100%)',
    promptTags: ['luxury premium aesthetic', 'opulent slow elegance', 'cinematic prestige'],
    cinematic: { lighting: 'sunset-glow', colorPalette: 'warm-film' },
  },
  {
    id: 'dark',
    label: 'Dark',
    description: 'Moody noir, intense shadows',
    emoji: '🖤',
    gradient: 'linear-gradient(135deg, #0a0a0a 0%, #2d2d3a 100%)',
    promptTags: ['dark moody atmosphere', 'noir intense shadows', 'high contrast cinematic'],
    cinematic: { lighting: 'horror-flicker', colorPalette: 'noir-bw' },
  },
  {
    id: 'emotional',
    label: 'Emotional',
    description: 'Heartfelt drama, raw feeling',
    emoji: '💔',
    gradient: 'linear-gradient(135deg, #d4a574 0%, #8b3a3a 100%)',
    promptTags: ['emotional heartfelt drama', 'raw feeling cinematic', 'intimate vulnerability'],
    cinematic: { lighting: 'candle-warm', colorPalette: 'vintage-sepia' },
  },
  {
    id: 'euphoric',
    label: 'Euphoric',
    description: 'High-energy joy, vibrant rush',
    emoji: '🔥',
    gradient: 'linear-gradient(135deg, #ff006e 0%, #ffbe0b 100%)',
    promptTags: ['euphoric high energy', 'vibrant joyful rush', 'kinetic cinematic'],
    cinematic: { lighting: 'neon-street', colorPalette: 'hyper-neon' },
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// 2. VISUAL STYLE — the cinematographer's reference
// ──────────────────────────────────────────────────────────────────────────────
export const VISUAL_OPTIONS: VibeOption[] = [
  {
    id: 'a24',
    label: 'A24',
    description: 'Indie elegance, naturalistic grain',
    emoji: '🎞️',
    gradient: 'linear-gradient(135deg, #2d3a3a 0%, #d4c5a9 100%)',
    promptTags: ['A24 indie film aesthetic', 'naturalistic grain', 'elegant restraint'],
    cinematic: { camera: 'film-grain', colorPalette: 'warm-film', genre: 'drama' },
  },
  {
    id: 'wong-kar-wai',
    label: 'Wong Kar Wai',
    description: 'Saturated romance, mirrored neon',
    emoji: '🌃',
    gradient: 'linear-gradient(135deg, #6b2c2c 0%, #d4a574 50%, #2d4a5e 100%)',
    promptTags: ['Wong Kar Wai romantic saturated', 'mirrored neon reflections', 'wistful tone'],
    cinematic: { lighting: 'neon-street', colorPalette: 'golden-hour', genre: 'romance' },
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    description: 'Neon dystopia, holographic rain',
    emoji: '🌆',
    gradient: 'linear-gradient(135deg, #0d0221 0%, #ff00ff 50%, #00ffff 100%)',
    promptTags: ['cyberpunk neon dystopia', 'holographic rain', 'futuristic urban grit'],
    cinematic: { lighting: 'neon-street', colorPalette: 'cyberpunk', genre: 'sci-fi' },
  },
  {
    id: 'fashion-film',
    label: 'Fashion Film',
    description: 'High-end editorial, immaculate light',
    emoji: '👗',
    gradient: 'linear-gradient(135deg, #f5f5f5 0%, #1a1a1a 100%)',
    promptTags: ['high-end fashion film', 'editorial immaculate lighting', 'precise composition'],
    cinematic: { lighting: 'studio-three', camera: 'cinema-pro', genre: 'commercial' },
  },
  {
    id: 'vintage-cinema',
    label: 'Vintage Cinema',
    description: 'Film grain nostalgia, faded warmth',
    emoji: '📽️',
    gradient: 'linear-gradient(135deg, #704214 0%, #d4a574 100%)',
    promptTags: ['vintage cinema warmth', 'faded film stock nostalgia', '70s classic look'],
    cinematic: { camera: 'film-grain', colorPalette: 'vintage-sepia', genre: 'drama' },
  },
  {
    id: 'music-video',
    label: 'Music Video',
    description: 'Bold stylized, performance-driven',
    emoji: '🎬',
    gradient: 'linear-gradient(135deg, #ff006e 0%, #3a86ff 100%)',
    promptTags: ['bold music video aesthetic', 'stylized performance', 'rhythmic visual energy'],
    cinematic: { colorPalette: 'hyper-neon', genre: 'music-video' },
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// 3. CAMERA — the director's hand
// ──────────────────────────────────────────────────────────────────────────────
export const CAMERA_OPTIONS: VibeOption[] = [
  {
    id: 'static',
    label: 'Static',
    description: 'Locked-off, painterly composition',
    emoji: '🪟',
    gradient: 'linear-gradient(135deg, #2d2d2d 0%, #6b6b6b 100%)',
    promptTags: ['locked off static camera', 'painterly cinematic composition'],
    cinematic: { cameraMoveset: 'static' },
  },
  {
    id: 'handheld',
    label: 'Handheld',
    description: 'Raw documentary, organic shake',
    emoji: '🎥',
    gradient: 'linear-gradient(135deg, #4a3a2a 0%, #8a7a6a 100%)',
    promptTags: ['raw handheld camera', 'organic documentary shake'],
    cinematic: { cameraMoveset: 'handheld' },
  },
  {
    id: 'dolly-push',
    label: 'Dolly Push',
    description: 'Cinematic creeping forward',
    emoji: '➡️',
    gradient: 'linear-gradient(135deg, #1a3a5e 0%, #4a7da5 100%)',
    promptTags: ['cinematic dolly push in', 'slow forward creeping camera'],
    cinematic: { cameraMoveset: 'slow-push' },
  },
  {
    id: 'tracking',
    label: 'Tracking',
    description: 'Steadicam follow, smooth flow',
    emoji: '🚶',
    gradient: 'linear-gradient(135deg, #3a2d5e 0%, #7a6db8 100%)',
    promptTags: ['steadicam tracking shot', 'smooth following camera'],
    cinematic: { cameraMoveset: 'steadicam' },
  },
  {
    id: 'orbit',
    label: 'Orbit',
    description: 'Slow circular reveal',
    emoji: '🔄',
    gradient: 'linear-gradient(135deg, #2d5e3a 0%, #6da57d 100%)',
    promptTags: ['slow orbiting camera', 'circular reveal around subject'],
    cinematic: { cameraMoveset: 'orbit' },
  },
  {
    id: 'drone',
    label: 'Drone',
    description: 'Aerial sweep, epic scale',
    emoji: '🛸',
    gradient: 'linear-gradient(135deg, #1a4a5e 0%, #4a9dbf 100%)',
    promptTags: ['aerial drone sweep', 'epic scale establishing'],
    cinematic: { cameraMoveset: 'epic-scale' },
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// 4. RHYTHM — pacing & editing tempo
// ──────────────────────────────────────────────────────────────────────────────
export const RHYTHM_OPTIONS: VibeOption[] = [
  {
    id: 'slow-burn',
    label: 'Slow Burn',
    description: 'Patient build, breath between cuts',
    emoji: '🕯️',
    gradient: 'linear-gradient(135deg, #2d1a1a 0%, #8a4a4a 100%)',
    promptTags: ['slow burn pacing', 'patient cinematic build', 'breathing edits'],
    cinematic: { duration: '60s' },
  },
  {
    id: 'hyper-edit',
    label: 'Hyper Edit',
    description: 'Fast cuts, kinetic momentum',
    emoji: '⚡',
    gradient: 'linear-gradient(135deg, #ff006e 0%, #ffbe0b 100%)',
    promptTags: ['hyper fast editing', 'kinetic momentum cuts', 'high tempo'],
    cinematic: { duration: '10s' },
  },
  {
    id: 'music-sync',
    label: 'Music Sync',
    description: 'Beat-locked, rhythmic punctuation',
    emoji: '🎵',
    gradient: 'linear-gradient(135deg, #3a86ff 0%, #ff006e 100%)',
    promptTags: ['music synced beat editing', 'rhythmic visual punctuation'],
    cinematic: { duration: '30s' },
  },
  {
    id: 'one-take',
    label: 'One Take',
    description: 'Unbroken oner, immersive flow',
    emoji: '🎬',
    gradient: 'linear-gradient(135deg, #1a1a3a 0%, #5e5e8a 100%)',
    promptTags: ['continuous one-take', 'unbroken immersive flow'],
    cinematic: { cameraMoveset: 'one-take', duration: '30s' },
  },
  {
    id: 'dramatic-pause',
    label: 'Dramatic Pause',
    description: 'Tension stillness, weighted silence',
    emoji: '⏸️',
    gradient: 'linear-gradient(135deg, #2d2d2d 0%, #5e5e5e 100%)',
    promptTags: ['dramatic pause tension', 'weighted silence cinematic'],
    cinematic: { duration: '60s' },
  },
  {
    id: 'action-ramp',
    label: 'Action Ramp',
    description: 'Slow-mo bursts, speed shifts',
    emoji: '💨',
    gradient: 'linear-gradient(135deg, #ff3a3a 0%, #ffbe0b 50%, #3a86ff 100%)',
    promptTags: ['action speed ramp', 'slow motion burst', 'dynamic speed shift'],
    cinematic: { duration: '30s' },
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// 5. CHARACTER — the subject persona
// ──────────────────────────────────────────────────────────────────────────────
export const CHARACTER_OPTIONS: VibeOption[] = [
  {
    id: 'ai-girl',
    label: 'AI Girl',
    description: 'Feminine AI persona, ethereal beauty',
    emoji: '👩',
    gradient: 'linear-gradient(135deg, #ffc6ff 0%, #caa0ff 100%)',
    promptTags: ['feminine AI persona protagonist', 'ethereal beauty character'],
  },
  {
    id: 'anime',
    label: 'Anime',
    description: 'Stylized 2D, expressive eyes',
    emoji: '🎌',
    gradient: 'linear-gradient(135deg, #ff8fab 0%, #93c5fd 100%)',
    promptTags: ['anime stylized character', 'expressive 2D protagonist'],
    cinematic: { genre: 'anime' },
  },
  {
    id: 'realistic',
    label: 'Realistic',
    description: 'Natural human, lived-in skin',
    emoji: '🧑',
    gradient: 'linear-gradient(135deg, #d4a574 0%, #8b6a4a 100%)',
    promptTags: ['photorealistic human protagonist', 'natural lived-in skin texture'],
  },
  {
    id: 'idol',
    label: 'Idol',
    description: 'Pop star presence, magnetic',
    emoji: '🎤',
    gradient: 'linear-gradient(135deg, #ff006e 0%, #ffbe0b 100%)',
    promptTags: ['pop idol presence', 'magnetic star quality', 'performance energy'],
  },
  {
    id: 'cyborg',
    label: 'Cyborg',
    description: 'Half-machine, neon implants',
    emoji: '🤖',
    gradient: 'linear-gradient(135deg, #00ffff 0%, #ff00ff 100%)',
    promptTags: ['cyborg half machine protagonist', 'neon implants futuristic'],
    cinematic: { genre: 'sci-fi' },
  },
  {
    id: 'abstract',
    label: 'Abstract',
    description: 'No character — vibes only',
    emoji: '◌',
    gradient: 'linear-gradient(135deg, #2d2d2d 0%, #6b6b6b 100%)',
    promptTags: ['abstract vibe visualization', 'no character focus', 'pure atmosphere'],
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// 6. PLATFORM — output target (drives AR + duration defaults)
// ──────────────────────────────────────────────────────────────────────────────
export const PLATFORM_OPTIONS: VibeOption[] = [
  {
    id: 'tiktok',
    label: 'TikTok',
    description: '9:16 vertical short, hook-first',
    emoji: '📱',
    gradient: 'linear-gradient(135deg, #ff006e 0%, #00f5d4 100%)',
    promptTags: ['vertical short-form social', 'TikTok native composition'],
    cinematic: { aspectRatio: '9:16', duration: '30s' },
  },
  {
    id: 'reel',
    label: 'Reel',
    description: '9:16 Instagram polish',
    emoji: '📲',
    gradient: 'linear-gradient(135deg, #833ab4 0%, #fd1d1d 50%, #fcb045 100%)',
    promptTags: ['Instagram Reel polish', 'vertical social composition'],
    cinematic: { aspectRatio: '9:16', duration: '30s' },
  },
  {
    id: 'shorts',
    label: 'YT Shorts',
    description: '9:16 YouTube fast hook',
    emoji: '▶️',
    gradient: 'linear-gradient(135deg, #ff0000 0%, #1a1a1a 100%)',
    promptTags: ['YouTube Shorts fast hook', 'vertical social composition'],
    cinematic: { aspectRatio: '9:16', duration: '60s' },
  },
  {
    id: 'mv',
    label: 'Music Video',
    description: '16:9 widescreen artistic',
    emoji: '🎬',
    gradient: 'linear-gradient(135deg, #3a86ff 0%, #ff006e 100%)',
    promptTags: ['widescreen music video', '16:9 artistic composition'],
    cinematic: { aspectRatio: '16:9', duration: '180s' },
  },
  {
    id: 'trailer',
    label: 'Trailer',
    description: '21:9 cinematic ultrawide',
    emoji: '🎟️',
    gradient: 'linear-gradient(135deg, #1a1a1a 0%, #b8945e 100%)',
    promptTags: ['cinematic 21:9 trailer composition', 'ultrawide widescreen epic'],
    cinematic: { aspectRatio: '21:9', duration: '60s' },
  },
  {
    id: 'custom',
    label: 'Custom',
    description: 'No platform target',
    emoji: '◇',
    gradient: 'linear-gradient(135deg, #2d2d2d 0%, #6b6b6b 100%)',
    promptTags: [],
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// Dimension registry — order matters (left → right in VibeStack)
// ──────────────────────────────────────────────────────────────────────────────

export interface VibeDimensionMeta {
  id: VibeDimension;
  label: string;
  hint: string;
  options: VibeOption[];
}

export const VIBE_DIMENSIONS: VibeDimensionMeta[] = [
  { id: 'mood', label: 'Mood', hint: 'How does it feel?', options: MOOD_OPTIONS },
  { id: 'visual', label: 'Visual', hint: 'What does it look like?', options: VISUAL_OPTIONS },
  { id: 'camera', label: 'Camera', hint: "Director's hand", options: CAMERA_OPTIONS },
  { id: 'rhythm', label: 'Rhythm', hint: 'Pacing & tempo', options: RHYTHM_OPTIONS },
  { id: 'character', label: 'Character', hint: 'Who is on screen?', options: CHARACTER_OPTIONS },
  { id: 'platform', label: 'Platform', hint: 'Where will it live?', options: PLATFORM_OPTIONS },
];

/** Lookup helper — `findVibeOption('mood', 'lonely')`. */
export function findVibeOption(dim: VibeDimension, id: string | null): VibeOption | undefined {
  if (!id) return undefined;
  const meta = VIBE_DIMENSIONS.find((d) => d.id === dim);
  return meta?.options.find((o) => o.id === id);
}
