import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Wand2, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { projectsApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

const EXAMPLE_PROMPTS = [
  'A lone astronaut discovers alien ruins on Mars at sunset',
  'Two lovers meeting for the last time in a rainy Tokyo alley',
  'Epic battle between dragons above a medieval castle',
  'A documentary about the secret life of deep sea creatures',
];

export function CreateHero() {
  const [prompt, setPrompt] = useState('');
  const [isCreating, setIsCreating] = useState(false);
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
      // 1. Create project via API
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

      // 2. Generate storyboard shots via LLM
      await generateStoryboard(project.id, prompt.trim());

      // 3. Navigate to storyboard studio
      navigate(`/project/${project.id}/storyboard`);
    } catch (e) {
      console.error('Failed to create project:', e);
      // Fallback: navigate to storyboard with local state
      storePrompt(prompt.trim());
      navigate('/storyboard');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-32">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-12"
      >
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
          AI Director Studio
        </h1>
        <p className="text-xl text-white/50 max-w-xl mx-auto">
          Describe your vision. We'll create the cinematic storyboard.
        </p>
      </motion.div>

      {/* Prompt Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="w-full max-w-3xl"
      >
        <div
          className="relative rounded-2xl border border-white/10 overflow-hidden"
          style={{
            background: 'rgba(15, 15, 20, 0.8)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05)',
          }}
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your cinematic vision..."
            rows={5}
            className="w-full bg-transparent text-white/90 placeholder:text-white/30 px-8 py-6 text-lg resize-none focus:outline-none"
          />
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <div className="text-sm text-white/30">
              {prompt.length > 0 && `${prompt.length} characters`}
            </div>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isCreating}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium text-white"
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
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mt-8 flex flex-wrap justify-center gap-3 max-w-3xl"
      >
        {EXAMPLE_PROMPTS.map((example, i) => (
          <button
            key={i}
            onClick={() => setPrompt(example)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white/50 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white/80 hover:border-white/20 transition-all"
          >
            <Sparkles className="w-3 h-3" />
            {example.length > 50 ? example.slice(0, 50) + '...' : example}
          </button>
        ))}
      </motion.div>
    </div>
  );
}
