/**
 * Cinematic Design Tokens
 *
 * Single source of truth for vstar's visual language. Atoms in `design/atoms/`
 * and bespoke pages should read from here, never hardcode raw hex values.
 *
 * Companion CSS variables live in `styles/theme.css` so Tailwind utilities and
 * Radix overlays can reach the same palette.
 */

export const palette = {
  /** Page-level near-black with a hint of cool blue. */
  bg: '#06070C',
  /** Surface layer one step above bg (cards, panels). */
  surface: '#0D1018',
  /** Surface layer two — modals, popovers, floating dock. */
  surfaceElevated: '#13182A',
  /** Borders / dividers — barely visible white. */
  border: 'rgba(255, 255, 255, 0.08)',
  /** Hover border — slightly stronger. */
  borderStrong: 'rgba(255, 255, 255, 0.16)',

  /** Brand accent — saturated cinematic blue. */
  accent: '#5B8DEF',
  /** Brand accent secondary — violet, used in gradients. */
  accentViolet: '#9E6BF0',
  /** Brand accent tertiary — cyan, for technical surfaces (Editor). */
  accentCyan: '#4DC8E0',

  /** Status colors — match Radix dark palette. */
  success: '#3FB950',
  warning: '#F0B72F',
  danger: '#F85149',

  /** Foreground (text) — pure white at low alpha tiers. */
  fg: '#FFFFFF',
  fgMuted: 'rgba(255, 255, 255, 0.62)',
  fgSubtle: 'rgba(255, 255, 255, 0.40)',
  fgFaint: 'rgba(255, 255, 255, 0.24)',
} as const;

/** Volumetric glow positions used in CreatePage hero background. */
export const ambientGlows = [
  { color: 'rgba(91, 141, 239, 0.10)', size: '800px', x: '33%', y: '25%' },
  { color: 'rgba(158, 107, 240, 0.10)', size: '600px', x: '66%', y: '70%' },
  { color: 'rgba(77, 200, 224, 0.06)', size: '400px', x: '50%', y: '50%' },
] as const;

export const radius = {
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  pill: '999px',
} as const;

export const elevation = {
  /** Tiny pop, used on hover for buttons. */
  s1: '0 1px 2px rgba(0,0,0,0.4)',
  /** Resting card. */
  s2: '0 4px 16px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04)',
  /** Lifted card / floating dock. */
  s3: '0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
  /** Modal-tier. */
  s4: '0 25px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
} as const;

/** Motion timing — Apple-Pro-Apps style: out-cubic for entrances, in-out for hover. */
export const motion = {
  /** Bezier curves. */
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.65, 0, 0.35, 1] as const,
    spring: { type: 'spring', bounce: 0.18, duration: 0.55 } as const,
  },
  /** Duration tiers (seconds). */
  duration: {
    instant: 0.12,
    fast: 0.2,
    normal: 0.32,
    slow: 0.55,
  },
} as const;

/** Glass backdrop preset — used by Dock, Modals, Floating panels. */
export const glass = {
  background: 'rgba(13, 16, 24, 0.78)',
  backgroundStrong: 'rgba(13, 16, 24, 0.92)',
  blur: 'blur(24px)',
  blurStrong: 'blur(40px)',
} as const;

export type CinematicTokens = {
  palette: typeof palette;
  radius: typeof radius;
  elevation: typeof elevation;
  motion: typeof motion;
  glass: typeof glass;
};

export const tokens: CinematicTokens = {
  palette,
  radius,
  elevation,
  motion,
  glass,
};
