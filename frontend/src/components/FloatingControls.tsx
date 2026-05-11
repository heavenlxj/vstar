import { useState } from 'react';
import { Sliders, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import { GenreSelector } from './controls/GenreSelector';
import { AspectRatioSelector } from './controls/AspectRatioSelector';
import { DurationSelector } from './controls/DurationSelector';
import { AdvancedStylePanel } from './AdvancedStylePanel';
import { CameraSettingsPanel } from './CameraSettingsPanel';

export function FloatingControls() {
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [showCameraPanel, setShowCameraPanel] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40"
      >
        <div
          className="flex items-center gap-1 px-4 py-2 rounded-2xl border border-white/10"
          style={{
            background: 'rgba(10, 10, 15, 0.85)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
          }}
        >
          <GenreSelector />
          <div className="w-px h-6 bg-white/10" />
          <AspectRatioSelector />
          <div className="w-px h-6 bg-white/10" />
          <DurationSelector />
          <div className="w-px h-6 bg-white/10" />

          <button
            onClick={() => setShowStylePanel(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm"
          >
            <Sliders className="w-4 h-4 text-orange-400" />
            <span className="text-white/80">Style</span>
          </button>

          <button
            onClick={() => setShowCameraPanel(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm"
          >
            <Camera className="w-4 h-4 text-cyan-400" />
            <span className="text-white/80">Camera</span>
          </button>
        </div>
      </motion.div>

      <AdvancedStylePanel open={showStylePanel} onClose={() => setShowStylePanel(false)} />
      <CameraSettingsPanel open={showCameraPanel} onClose={() => setShowCameraPanel(false)} />
    </>
  );
}
