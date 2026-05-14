/**
 * Feature flags — single source of truth for enabling/disabling app surfaces.
 *
 * Read from Vite env vars (VITE_FEATURE_*). Defaults are tuned for the
 * post-refactor "vibe-first + stable pipeline" product direction:
 *   - Workflow Pro is hidden by default (low priority per product spec).
 *   - Motion Brush / Camera Path are UI-only placeholders until backend lands.
 *
 * To override locally, drop a `.env.local` next to vite.config.ts:
 *   VITE_FEATURE_WORKFLOW=true
 */

function readBool(envValue: string | undefined, fallback: boolean): boolean {
  if (envValue === undefined || envValue === '') return fallback;
  return envValue === 'true' || envValue === '1';
}

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};

export const featureFlags = {
  /** Workflow Pro (node graph). Hidden from navigation, route still mountable. */
  enableWorkflow: readBool(env.VITE_FEATURE_WORKFLOW, false),
  /** Runway-style motion brush. UI shell only, awaiting backend. */
  enableMotionBrush: readBool(env.VITE_FEATURE_MOTION_BRUSH, false),
  /** Camera path editor (start/mid/end keyframes). UI shell only. */
  enableCameraPath: readBool(env.VITE_FEATURE_CAMERA_PATH, false),
  /** AI Director chat panel in storyboard right rail. */
  enableAIDirector: readBool(env.VITE_FEATURE_AI_DIRECTOR, true),
} as const;

export type FeatureFlag = keyof typeof featureFlags;

export function isEnabled(flag: FeatureFlag): boolean {
  return featureFlags[flag];
}
