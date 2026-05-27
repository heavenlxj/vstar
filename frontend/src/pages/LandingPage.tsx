import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  Sparkles, Wand2, Loader2, ArrowRight, Film, Users, Camera,
  CheckCircle2, Clapperboard, Zap, Palette, Eye,
} from 'lucide-react';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { projectsApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { FloatingControls } from '@/components/FloatingControls';

const EXAMPLE_PROMPTS = [
  'A lone astronaut discovers alien ruins on Mars at sunset',
  'Cyberpunk detective hunts an AI through neon-lit Tokyo',
  'Two lovers meeting for the last time in a rainy alley',
  'A documentary about the secret life of deep sea creatures',
];

const FEATURES = [
  {
    icon: Clapperboard,
    title: 'Multi-Agent AI Director',
    desc: 'Not just generation. Direction. Our AI acts as a complete film crew — screenwriter, storyboard artist, and cinematographer working as one.',
  },
  {
    icon: Users,
    title: 'Character Consistency',
    desc: 'Auto-generated character portraits ensure your characters look the same across every shot. No more face-changing between scenes.',
  },
  {
    icon: Camera,
    title: 'Professional Cinematography',
    desc: 'AI understands camera language — close-ups, drone shots, dolly moves. Every shot is designed with cinematic technique.',
  },
];

const HOW_IT_WORKS = [
  { step: '1', title: 'Describe', desc: 'Type your idea or paste a script. Choose a style, set the mood with our cinematic controls.' },
  { step: '2', title: 'Storyboard', desc: 'AI designs every shot with camera directions, lighting, and character cues. Review and refine.' },
  { step: '3', title: 'Export', desc: 'Generate all shots with one click. Add AI music and subtitles, then export your film.' },
];

const USE_CASES = [
  { label: 'AI Short Films', tag: 'Content Creators' },
  { label: 'Social Media', tag: 'TikTok / Reels / Shorts' },
  { label: 'Story Visualization', tag: 'Writers & Filmmakers' },
  { label: 'Commercial Ads', tag: 'Brands & Agencies' },
  { label: 'AI Animation', tag: 'Anime Creators' },
];

export default function LandingPage() {
  const [prompt, setPrompt] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();
  const { setPrompt: storePrompt } = useProjectStore();
  const cinematic = useCinematicStore();
  const { generateStoryboard } = useStoryboardStore();
  const { user, setShowAuth } = useAuth();

  const handleGenerate = async () => {
    if (!prompt.trim() || isCreating) return;
    if (!user) { setShowAuth(true); return; }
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
      console.error(e);
      storePrompt(prompt.trim());
      navigate('/storyboard');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* ================================================================
          HERO SECTION
          ================================================================ */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-28 pb-40 relative">
        {/* Flow Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2 mb-12"
        >
          {['Create', 'Storyboard', 'Edit & Export'].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`flow-pill ${i === 0 ? '' : ''}`} data-active={i === 0 ? 'true' : undefined}>
                <span className={`flow-pill-num ${i === 0 ? '' : ''}`}>{i + 1}</span> {label}
              </div>
              {i < 2 && <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />}
            </div>
          ))}
        </motion.div>

        {/* Hero Text */}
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
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleGenerate(); }}
              placeholder="Describe your cinematic vision..."
              rows={4}
              className="w-full bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] px-5 py-4 text-[17px] resize-none focus:outline-none font-[var(--font-sans)] tracking-[-0.1px] leading-relaxed"
            />
            <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
                Press <kbd className="bg-white/[0.05] border border-[var(--border-default)] rounded px-1.5 py-0.5 text-[11px] font-[var(--font-mono)] text-[var(--text-secondary)]">⌘</kbd>+<kbd className="bg-white/[0.05] border border-[var(--border-default)] rounded px-1.5 py-0.5 text-[11px] font-[var(--font-mono)] text-[var(--text-secondary)]">↵</kbd> to generate
              </div>
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isCreating}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-all text-white text-[14px] font-semibold shadow-[0_0_24px_rgba(99,102,241,0.25)] cursor-pointer"
              >
                {isCreating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Wand2 className="w-4 h-4" /> Generate Storyboard</>}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Example Prompts */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-7 flex flex-wrap justify-center gap-2 max-w-[640px]"
        >
          {EXAMPLE_PROMPTS.map((ex, i) => (
            <button key={i} onClick={() => setPrompt(ex)}
              className="px-3.5 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--border-default)] text-[13px] text-[var(--text-secondary)] font-[450] hover:border-[var(--border-visible)] hover:bg-[var(--color-elevated)] hover:text-[var(--text-primary)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer">
              {ex}
            </button>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[11px] text-[var(--text-tertiary)] uppercase tracking-[0.5px]">Discover More</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="w-5 h-5 text-[var(--text-tertiary)]">↓</motion.div>
        </motion.div>
      </section>

      {/* ================================================================
          FEATURES SECTION
          ================================================================ */}
      <section className="px-6 pb-32">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-[32px] font-semibold tracking-[-0.6px] text-[var(--text-primary)] mb-3">
              Not just generation.<br /><span className="text-[var(--accent-hover)]">Direction.</span>
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] max-w-[480px] mx-auto">
              Our AI doesn't just make videos. It acts as a complete film crew working together to bring your vision to life.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] p-6 hover:border-[var(--border-visible)] hover:-translate-y-1 transition-all duration-200 hover:shadow-[var(--shadow-elevated)]"
              >
                <div className="w-10 h-10 rounded-lg bg-[var(--accent-muted)] border border-[var(--border-active)] flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mb-2">{f.title}</h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS
          ================================================================ */}
      <section className="px-6 pb-32">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[28px] font-semibold tracking-[-0.5px] text-center text-[var(--text-primary)] mb-14"
          >
            How It Works
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="text-center relative"
              >
                <div className="w-12 h-12 rounded-full bg-[var(--accent-muted)] border-2 border-[var(--border-active)] flex items-center justify-center mx-auto mb-4">
                  <span className="text-[16px] font-bold text-[var(--accent)]">{item.step}</span>
                </div>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mb-2">{item.title}</h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                {/* Connector line (desktop) */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-6 left-[calc(50%+40px)] w-[calc(100%-80px)] h-px bg-[var(--border-default)]" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          USE CASES
          ================================================================ */}
      <section className="px-6 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[24px] font-semibold tracking-[-0.4px] text-[var(--text-primary)] mb-3"
          >
            Built For Every Creator
          </motion.h2>
          <p className="text-[14px] text-[var(--text-secondary)] mb-10">From short films to social content to commercial ads.</p>

          <div className="flex flex-wrap justify-center gap-3">
            {USE_CASES.map((uc, i) => (
              <motion.div
                key={uc.label}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="px-5 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--border-default)] hover:border-[var(--border-visible)] transition-all"
              >
                <span className="text-[14px] font-medium text-[var(--text-primary)]">{uc.label}</span>
                <span className="ml-2 text-[11px] text-[var(--text-tertiary)]">{uc.tag}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          CTA SECTION
          ================================================================ */}
      <section className="px-6 pb-40">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-[var(--border-default)] bg-[var(--color-surface)] p-12 relative overflow-hidden"
          >
            {/* Accent glow */}
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-[var(--accent)] opacity-[0.03] rounded-full blur-[100px] pointer-events-none" />

            <h3 className="relative text-[28px] font-semibold tracking-[-0.5px] text-[var(--text-primary)] mb-3">
              Ready to direct your first film?
            </h3>
            <p className="relative text-[15px] text-[var(--text-secondary)] mb-8">
              Start creating professional multi-shot videos in minutes. No film school required.
            </p>
            <button
              onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="relative inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[15px] font-semibold transition-all shadow-[0_0_30px_rgba(99,102,241,0.3)] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Start Creating Free
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Floating Director Panel */}
      <FloatingControls />
    </div>
  );
}
