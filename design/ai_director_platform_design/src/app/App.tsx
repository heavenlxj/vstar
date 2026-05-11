import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreateHero } from './components/CreateHero';
import { FloatingControls } from './components/FloatingControls';
import { Navigation } from './components/Navigation';
import { StoryboardStudio } from './components/StoryboardStudio';
import { CharacterLab } from './components/CharacterLab';
import { TimelineEditor } from './components/TimelineEditor';

export default function App() {
  const [activeView, setActiveView] = useState<'create' | 'storyboard' | 'characters' | 'editor'>('create');

  return (
    <div className="size-full bg-black text-white overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Center Blue Glow */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.4) 0%, rgba(37, 99, 235, 0.2) 30%, transparent 70%)',
            filter: 'blur(80px)',
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Floating Particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '100px 100px',
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 size-full flex flex-col">
        <Navigation activeView={activeView} onViewChange={setActiveView} />

        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeView === 'create' && (
              <motion.div
                key="create"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="h-full flex items-center justify-center px-8 pb-32"
              >
                <CreateHero onGenerate={() => setActiveView('storyboard')} />
              </motion.div>
            )}

            {activeView === 'storyboard' && (
              <motion.div
                key="storyboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="h-full"
              >
                <StoryboardStudio onExportToTimeline={() => setActiveView('editor')} />
              </motion.div>
            )}

            {activeView === 'characters' && (
              <motion.div
                key="characters"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="h-full"
              >
                <CharacterLab />
              </motion.div>
            )}

            {activeView === 'editor' && (
              <motion.div
                key="editor"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="h-full"
              >
                <TimelineEditor />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {activeView === 'create' && <FloatingControls />}
      </div>
    </div>
  );
}
