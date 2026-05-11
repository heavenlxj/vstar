import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Wand2 } from 'lucide-react';

interface CreateHeroProps {
  onGenerate?: () => void;
}

export function CreateHero({ onGenerate }: CreateHeroProps) {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  return (
    <motion.div
      className="w-full max-w-5xl mx-auto"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      {/* Title Section */}
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-300 font-medium">AI Director Studio</span>
          </div>
        </motion.div>

        <motion.h1
          className="text-7xl font-bold mb-6 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent tracking-tight leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          What would you shoot<br />
          with infinite imagination?
        </motion.h1>

        <motion.p
          className="text-xl text-white/50 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          Create cinematic videos with AI-powered storyboards, characters, and full editing capabilities
        </motion.p>
      </div>

      {/* Main Prompt Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
      >
        <div
          className={`
            relative rounded-2xl transition-all duration-300
            ${isFocused
              ? 'bg-white/[0.07] border-2 border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.3)]'
              : 'bg-white/[0.04] border-2 border-white/10 hover:border-white/20'
            }
          `}
          style={{
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="p-8">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Describe your cinematic vision... (e.g., 'A cyberpunk noir detective story in neon-lit Tokyo streets, shot with anamorphic lens and teal-orange color grade')"
              className="w-full bg-transparent border-none outline-none text-white text-lg placeholder:text-white/30 resize-none min-h-[120px]"
              style={{ fontFamily: 'inherit' }}
            />

            {/* Quick Examples */}
            {!prompt && (
              <motion.div
                className="flex flex-wrap gap-2 mt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
              >
                <span className="text-xs text-white/30">Try:</span>
                {[
                  'Epic fantasy battle',
                  'Luxury brand commercial',
                  'Horror night scene',
                  'Anime action sequence'
                ].map((example) => (
                  <button
                    key={example}
                    onClick={() => setPrompt(example)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-xs text-white/60 hover:text-white/90 transition-all"
                  >
                    {example}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* Generate Button */}
          <div className="px-8 pb-8 flex items-center justify-between">
            <div className="text-sm text-white/40">
              {prompt.length > 0 && `${prompt.length} characters`}
            </div>

            <motion.button
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold flex items-center gap-3 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!prompt.trim()}
              onClick={() => {
                if (prompt.trim() && onGenerate) {
                  onGenerate();
                }
              }}
            >
              <Wand2 className="w-5 h-5" />
              Generate Storyboard
            </motion.button>
          </div>
        </div>

        {/* AI Info */}
        <motion.div
          className="mt-6 text-center text-sm text-white/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          Powered by advanced AI models • Results in ~30 seconds
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
