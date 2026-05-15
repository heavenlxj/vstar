import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useVibeStore } from '@/stores/vibeStore';
import { projectsApi } from '@/services/api';
import { toast } from '@/design/atoms';
import { VibeStack } from '@/components/vibe/VibeStack';
import { MentionInput } from '@/components/MentionInput';

export function CreateHeroV2() {
  const [prompt, setPrompt] = useState('');
  const [promptOpen, setPromptOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();
  const { setPrompt: storePrompt } = useProjectStore();
  const cinematic = useCinematicStore();
  const { generateStoryboard } = useStoryboardStore();
  const { buildSynthesizedPrompt, buildStyleGuidance, hasAnyVibeSelection } = useVibeStore();

  const finalPrompt = prompt.trim() || buildSynthesizedPrompt();
  const canGenerate = finalPrompt.trim().length > 0 && !isCreating;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setIsCreating(true);
    const styleGuidance = buildStyleGuidance();
    try {
      const project = await projectsApi.create({
        name: finalPrompt.trim().slice(0, 60),
        prompt: finalPrompt.trim(),
        aspect_ratio: cinematic.aspectRatio,
        target_duration: parseInt(cinematic.duration, 10) || 30,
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

      storePrompt(finalPrompt.trim());
      await generateStoryboard(project.id, finalPrompt.trim(), undefined, styleGuidance);
      navigate(`/project/${project.id}/storyboard`);
    } catch (e) {
      console.error('Failed to create project:', e);
      const msg = e instanceof Error ? e.message : '创建项目或生成分镜失败';
      toast.danger('未能开始创作', `${msg}。请检查是否已登录、API 是否可达。`);
    } finally {
      setIsCreating(false);
    }
  };

  const goProjects = () => {
    navigate('/projects');
  };

  return (
    <div className="min-h-screen flex flex-col items-stretch px-4 sm:px-6 pt-20 pb-40 max-w-[1600px] mx-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent leading-tight">
          AI Director Studio
        </h1>
        <p className="text-sm sm:text-base text-white/50 max-w-lg mx-auto">
          Shoot. Direct. Edit. — All in one console.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.45 }}
        className="mb-8"
      >
        <VibeStack />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.45 }}
        className="w-full max-w-3xl mx-auto"
      >
        <button
          type="button"
          onClick={() => setPromptOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] text-sm text-white/80 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-300" />
            Optional prompt
            {!promptOpen && (
              <span className="text-white/35 font-normal">
                {hasAnyVibeSelection() ? ' — using vibe synthesis' : ' — tap to write'}
              </span>
            )}
          </span>
          {promptOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {promptOpen && (
          <div
            className="mt-3 rounded-2xl border border-white/10 overflow-hidden"
            style={{
              background: 'rgba(15, 15, 20, 0.85)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 8px 40px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.05)',
            }}
          >
            <div className="px-4 pt-4">
              <MentionInput
                value={prompt}
                onChange={setPrompt}
                disabled={isCreating}
                placeholder="e.g. @character Mika walks through neon Tokyo at blue hour…"
                rows={5}
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-white/5">
              <button
                type="button"
                onClick={goProjects}
                className="text-xs text-violet-300/80 hover:text-violet-200 underline-offset-2 hover:underline text-left"
              >
                已有项目？去「项目」打开分镜 →
              </button>
              <div className="flex items-center gap-3 justify-end">
                {prompt.length > 0 && (
                  <span className="text-xs text-white/35">{prompt.length} chars</span>
                )}
                <button
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium text-white text-sm"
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
              </div>
            </div>
          </div>
        )}

        {!promptOpen && (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium text-white"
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
            <button
              type="button"
              onClick={goProjects}
              className="text-xs text-white/40 hover:text-white/60 underline-offset-2 hover:underline"
            >
              已有项目 → 去项目列表
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
