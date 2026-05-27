import { useState } from 'react';
import { Sliders, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GenreSelector } from './controls/GenreSelector';
import { AspectRatioSelector } from './controls/AspectRatioSelector';
import { DurationSelector } from './controls/DurationSelector';
import { AdvancedStylePanel } from './AdvancedStylePanel';
import { CameraSettingsPanel } from './CameraSettingsPanel';
import { useCinematicStore } from '@/stores/cinematicStore';

export function FloatingControls() {
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [showCameraPanel, setShowCameraPanel] = useState(false);
  const cinematic = useCinematicStore();

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
      >
        <div className="flex items-center gap-0 px-1 py-1 rounded-2xl border border-[var(--border-default)] bg-[rgba(10,12,15,0.88)] backdrop-blur-2xl shadow-[var(--shadow-elevated)]">
          <GenreSelector />
          <DirectorDivider />
          <AspectRatioSelector />
          <DirectorDivider />
          <DurationSelector />
          <DirectorDivider />

          {/* Style */}
          <button
            onClick={() => setShowStylePanel(!showStylePanel)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer ${
              showStylePanel
                ? 'text-[var(--text-primary)] bg-white/[0.05]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.03]'
            }`}
          >
            <Sliders className={`w-[15px] h-[15px] ${showStylePanel ? 'text-[var(--accent)]' : 'opacity-40'}`} />
            <span>Style</span>
            <span className="text-[var(--text-tertiary)] text-[11px]">
              {cinematic.style.colorPalette?.replace(/-/g, ' ')}
            </span>
          </button>

          {/* Camera */}
          <button
            onClick={() => setShowCameraPanel(!showCameraPanel)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer ${
              showCameraPanel
                ? 'text-[var(--text-primary)] bg-white/[0.05]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.03]'
            }`}
          >
            <Camera className={`w-[15px] h-[15px] ${showCameraPanel ? 'text-[var(--accent)]' : 'opacity-40'}`} />
            <span>Camera</span>
            <span className="text-[var(--text-tertiary)] text-[11px]">
              {cinematic.camera.lens?.replace(/-/g, ' ')}
            </span>
          </button>
        </div>
      </motion.div>

      <AdvancedStylePanel open={showStylePanel} onClose={() => setShowStylePanel(false)} />
      <CameraSettingsPanel open={showCameraPanel} onClose={() => setShowCameraPanel(false)} />
    </>
  );
}

function DirectorDivider() {
  return <div className="w-px h-5 bg-[var(--border-default)] mx-0.5" />;
}
