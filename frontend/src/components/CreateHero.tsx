/**
 * CreateHero — vibe-first entry to the studio.
 *
 * Layout (top → bottom):
 *   1. Compact title bar (no longer center-stage)
 *   2. VibeStack — six dimensions (Mood / Visual / Camera / Rhythm /
 *      Character / Platform). This is the primary input now.
 *   3. Collapsible prompt area — defaults closed when any vibe is picked,
 *      opens automatically when no vibe is selected so the page is never
 *      blank-looking on first visit.
 *   4. Synthesized prompt preview — shows what we'll send to the planner
 *      so users see the value of their picks without writing prose.
 *   5. Big Generate CTA at the bottom of the hero block; FloatingControls
 *      dock continues to handle low-level params underneath.
 */
import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles, Wand2, Loader2, ChevronDown, ChevronUp, Type, RefreshCcw,
} from 'lucide-react';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useVibeStore } from '@/stores/vibeStore';
import { projectsApi } from '@/services/api';
import { VibeStack } from './vibe/VibeStack';
import { VIBE_DIMENSIONS, findVibeOption } from '@/data/vibe';
import { GlassCard, Pill, toast } from '@/design/atoms';

const EXAMPLE_PROMPTS = [
  'A lone astronaut discovers alien ruins on Mars at sunset',
  'Two lovers meeting for the last time in a rainy Tokyo alley',
  'Epic battle between dragons above a medieval castle',
  'A neon-soaked drift through a cyberpunk night market',
];

function durationLabelToSeconds(value: string): number {
  // Accept "30s", "60s", "180s", "1min", or a bare number.
  const m = value.match(/(\d+(?:\.\d+)?)/);
  const n = m ? parseFloat(m[1]) : 30;
  if (value.includes('min')) return Math.round(n * 60);
  return Math.round(n);
}

export function CreateHero() {
  const navigate = useNavigate();
  const { setPrompt: storePrompt } = useProjectStore();
  const cinematic = useCinematicStore();
  const { generateStoryboard } = useStoryboardStore();

  const vibeSelections = useVibeStore((s) => s.selections);
  const buildSynthesizedPrompt = useVibeStore((s) => s.buildSynthesizedPrompt);
  const buildStyleGuidance = useVibeStore((s) => s.buildStyleGuidance);
  const hasAnyVibe = useVibeStore((s) => s.hasAnyVibeSelection)();
  const resetVibes = useVibeStore((s) => s.resetVibes);

  const [prompt, setPrompt] = useState('');
  const [promptOpen, setPromptOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Selected vibe summary chips (drives the "you've picked X" line).
  const selectedSummary = useMemo(() => {
    return VIBE_DIMENSIONS.flatMap((dim) => {
      const id = vibeSelections[dim.id];
      const opt = id ? findVibeOption(dim.id, id) : undefined;
      if (!opt) return [];
      return [{ dim: dim.id, label: opt.label, emoji: opt.emoji }];
    });
  }, [vibeSelections]);

  // Auto-open the prompt drawer on first visit (no vibe yet, no prompt yet).
  // Once user starts picking vibes we let it stay closed to keep focus.
  useEffect(() => {
    if (!hasAnyVibe && !prompt) setPromptOpen(true);
  }, [hasAnyVibe, prompt]);

  const synthesized = useMemo(() => buildSynthesizedPrompt(), [buildSynthesizedPrompt, vibeSelections]);

  const canGenerate = (prompt.trim().length > 0 || hasAnyVibe) && !isCreating;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setIsCreating(true);
    const effectivePrompt = prompt.trim() || synthesized;
    const styleGuidance = buildStyleGuidance();
    const toastId = toast.loading('Building your storyboard…', 'Planning shots from your vibe');
    try {
      const project = await projectsApi.create({
        name: (prompt.trim() || selectedSummary.map((s) => s.label).join(' · ') || 'Untitled film').slice(0, 60),
        prompt: effectivePrompt,
        aspect_ratio: cinematic.aspectRatio,
        target_duration: durationLabelToSeconds(cinematic.duration),
        cinematic: {
          genre: cinematic.genre,
          color_palette: cinematic.style.colorPalette,
          lighting: cinematic.style.lighting,
          camera_motion: cinematic.style.cameraMoveset,
          camera_body: cinematic.camera.camera,
          lens: cinematic.camera.lens,
          focal_length: cinematic.camera.focalLength,
          aperture: cinematic.camera.aperture,
        },
      });

      storePrompt(effectivePrompt);

      await generateStoryboard(project.id, effectivePrompt, undefined, styleGuidance);

      toast.dismiss(toastId);
      toast.success('Storyboard ready', 'Opening the director console');
      navigate(`/project/${project.id}/storyboard`);
    } catch (e) {
      console.error('Failed to create project:', e);
      toast.dismiss(toastId);
      toast.danger('Generation failed', (e as Error)?.message || 'Storyboard could not be created — falling back to local mode.');
      storePrompt(effectivePrompt);
      navigate('/storyboard');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 sm:px-6 pt-24 pb-40">
      <div className="w-full max-w-[1440px] mx-auto flex flex-col items-center gap-6">
        {/* ─── Title bar ──────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-[11px] uppercase tracking-[0.18em] text-[var(--vs-fg-muted)]">
            <Sparkles className="w-3 h-3 text-[var(--vs-accent-violet)]" />
            AI Director Studio
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            Shoot. Direct. Edit.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--vs-fg-muted)] max-w-2xl">
            Compose your vibe — six dimensions of cinematic intent. Skip the prompt entirely, or write one to anchor the story.
          </p>
        </motion.div>

        {/* ─── Vibe Stack (the primary input) ─────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <VibeStack />
        </motion.div>

        {/* ─── Selected vibe pills + reset ────────────────────────── */}
        <AnimatePresence>
          {selectedSummary.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-center justify-center gap-2 max-w-3xl"
            >
              {selectedSummary.map((s) => (
                <Pill key={s.dim} tone="violet">
                  <span aria-hidden>{s.emoji}</span>
                  {s.label}
                </Pill>
              ))}
              <button
                type="button"
                onClick={() => resetVibes()}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--vs-fg-faint)] hover:text-[var(--vs-fg-muted)] px-1.5 py-0.5 rounded-md"
                title="Clear vibes"
              >
                <RefreshCcw className="w-3 h-3" />
                Reset
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Prompt: collapsible ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-3xl"
        >
          <button
            type="button"
            onClick={() => setPromptOpen((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2 rounded-xl text-xs text-[var(--vs-fg-muted)] hover:text-[var(--vs-fg)] hover:bg-white/[0.04] transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Type className="w-3.5 h-3.5" />
              {prompt.trim() ? 'Prompt anchored' : hasAnyVibe ? 'Optional · add a prompt for extra story context' : 'Describe the scene (optional once vibes are picked)'}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--vs-fg-faint)]">
              {prompt.trim() && <Pill tone="accent">{prompt.trim().length} ch</Pill>}
              {promptOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {promptOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <GlassCard tone="default" elevation="s3" className="mt-2 overflow-hidden">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. @Mika walks through a neon Tokyo alley while a slow rain settles…"
                    rows={4}
                    className="w-full bg-transparent text-white/90 placeholder:text-white/30 px-6 py-5 text-base resize-none focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-[var(--vs-border)]">
                    <div className="text-[11px] text-[var(--vs-fg-faint)]">
                      Tip: leave it empty — vibes alone produce a coherent storyboard.
                    </div>
                    {prompt.trim() && (
                      <button
                        type="button"
                        onClick={() => setPrompt('')}
                        className="text-[11px] text-[var(--vs-fg-faint)] hover:text-[var(--vs-fg-muted)]"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </GlassCard>

                {/* Example chips — tucked under the prompt so they don't compete with vibes. */}
                <div className="mt-2 flex flex-wrap gap-2">
                  {EXAMPLE_PROMPTS.map((example, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPrompt(example)}
                      className="text-[11px] px-2.5 py-1 rounded-lg text-[var(--vs-fg-muted)] bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:text-white/85 hover:border-white/20 transition-all"
                    >
                      <Sparkles className="inline w-3 h-3 mr-1 text-[var(--vs-accent)]" />
                      {example.length > 56 ? example.slice(0, 56) + '…' : example}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ─── Synthesized prompt preview + Generate CTA ───────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-3xl"
        >
          <GlassCard tone="strong" elevation="s4" className="p-5 flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--vs-fg-faint)] mb-1.5">
                {prompt.trim() ? 'Will use your prompt' : hasAnyVibe ? 'Synthesized intent' : 'Pick a vibe or write a prompt to begin'}
              </div>
              <p className="text-sm text-[var(--vs-fg)] leading-relaxed line-clamp-3">
                {prompt.trim() ? prompt.trim() : hasAnyVibe ? synthesized : (
                  <span className="text-[var(--vs-fg-faint)]">
                    The story planner will receive this seed. Selecting a Mood + Visual + Camera is usually enough.
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--vs-accent)] to-[var(--vs-accent-violet)] hover:opacity-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-[var(--vs-shadow-s2)] transition-all"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate Storyboard
                </>
              )}
            </button>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
