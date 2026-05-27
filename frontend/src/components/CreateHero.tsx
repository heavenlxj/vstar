import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Wand2, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { projectsApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

const EXAMPLE_PROMPTS = [
  'A lone astronaut discovers alien ruins on Mars at sunset',
  'Cyberpunk detective hunts an AI through neon-lit Tokyo',
  'Two lovers meeting for the last time in a rainy alley',
  'A documentary about the secret life of deep sea creatures',
];

export function CreateHero() {
  const [prompt, setPrompt] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [inputMode, setInputMode] = useState<'idea' | 'script'>('idea');
  const navigate = useNavigate();
  const { setPrompt: storePrompt } = useProjectStore();
  const cinematic = useCinematicStore();
  const { generateStoryboard } = useStoryboardStore();
  const { user, setShowAuth } = useAuth();

  const handleGenerate = async () => {
    if (!prompt.trim() || isCreating) return;
    if (!user) {
      setShowAuth(true);
      return;
    }
    setIsCreating(true);
    try {
      const project = await projectsApi.create({
        name: prompt.trim().slice(0, 60),
        prompt: prompt.trim(),
        aspect_ratio: cinematic.aspectRatio,
        target_duration: parseInt(cinematic.duration) || 30,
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

      storePrompt(prompt.trim());
      await generateStoryboard(project.id, prompt.trim());
      navigate(`/project/${project.id}/storyboard`);
    } catch (e) {
      console.error('Failed to create project:', e);
      storePrompt(prompt.trim());
      navigate('/storyboard');
    } finally {
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-28 pb-40">
      {/* Flow Indicator */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-2 mb-12"
      >
        <div className="flow-pill" data-active="true">
          <span className="flow-pill-num">1</span> Create
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
        <div className="flow-pill">
          <span className="flow-pill-num">2</span> Storyboard
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
        <div className="flow-pill">
          <span className="flow-pill-num">3</span> Edit & Export
        </div>
      </motion.div>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-10 max-w-[720px]"
      >
        <h1 className="text-[52px] font-semibold tracking-[-1.2px] leading-[1.08] text-[var(--text-primary)] mb-4">
          What would you{' '}
          <span className="bg-gradient-to-r from-[var(--accent-hover)] to-[#a78bfa] bg-clip-text text-transparent">
            shoot
          </span>
          <br />with infinite imagination?
        </h1>
        <p className="text-[17px] text-[var(--text-secondary)] tracking-[-0.1px] leading-relaxed max-w-[560px] mx-auto">
          Type a concept. Our AI Director handles scriptwriting, storyboarding,
          character design, and multi-shot video generation — end to end.
        </p>
      </motion.div>

      {/* Prompt Box */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="w-full max-w-[640px]"
      >
        <div className="rounded-2xl bg-[var(--color-surface)] border border-[var(--border-default)] overflow-hidden transition-all duration-200 shadow-[var(--shadow-card),var(--shadow-glow)] focus-within:border-[var(--border-active)] focus-within:shadow-[var(--shadow-card),0_0_40px_rgba(99,102,241,0.12)]">
          {/* Input mode chips */}
          <div className="flex items-center gap-2 px-5 pt-4">
            <button
              onClick={() => setInputMode('idea')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-150 cursor-pointer ${
                inputMode === 'idea'
                  ? 'bg-[var(--accent-muted)] border border-[var(--border-active)] text-[var(--accent-hover)]'
                  : 'bg-white/[0.03] border border-[var(--border-default)] text-[var(--text-tertiary)] hover:border-[var(--border-visible)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="w-3 h-3 opacity-50" />
              Idea
            </button>
            <button
              onClick={() => setInputMode('script')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-150 cursor-pointer ${
                inputMode === 'script'
                  ? 'bg-[var(--accent-muted)] border border-[var(--border-active)] text-[var(--accent-hover)]'
                  : 'bg-white/[0.03] border border-[var(--border-default)] text-[var(--text-tertiary)] hover:border-[var(--border-visible)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3 opacity-50"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Script
            </button>
          </div>

          {/* Textarea */}
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              inputMode === 'idea'
                ? 'Describe your cinematic vision...'
                : 'Paste or write your scene script...'
            }
            rows={5}
            className="w-full bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] px-5 py-4 text-[17px] resize-none focus:outline-none font-[var(--font-sans)] tracking-[-0.1px] leading-relaxed"
          />

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
              Press <kbd className="bg-white/[0.05] border border-[var(--border-default)] rounded px-1.5 py-0.5 text-[11px] font-[var(--font-mono)] text-[var(--text-secondary)]">⌘</kbd>+<kbd className="bg-white/[0.05] border border-[var(--border-default)] rounded px-1.5 py-0.5 text-[11px] font-[var(--font-mono)] text-[var(--text-secondary)]">↵</kbd> to generate
            </div>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isCreating}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-all text-white text-[14px] font-semibold shadow-[0_0_24px_rgba(99,102,241,0.25)] cursor-pointer"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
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
      </motion.div>

      {/* Example Prompts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-7 flex flex-wrap justify-center gap-2 max-w-[640px]"
      >
        {EXAMPLE_PROMPTS.map((example, i) => (
          <button
            key={i}
            onClick={() => setPrompt(example)}
            className="px-3.5 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--border-default)] text-[13px] text-[var(--text-secondary)] font-[450] tracking-[-0.1px] hover:border-[var(--border-visible)] hover:bg-[var(--color-elevated)] hover:text-[var(--text-primary)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
          >
            {example}
          </button>
        ))}
      </motion.div>
    </div>
  );
}
