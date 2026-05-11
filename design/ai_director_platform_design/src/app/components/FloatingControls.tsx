import { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, Camera, Palette } from 'lucide-react';
import { GenreSelector } from './controls/GenreSelector';
import { AspectRatioSelector } from './controls/AspectRatioSelector';
import { DurationSelector } from './controls/DurationSelector';
import { AdvancedStylePanel } from './AdvancedStylePanel';
import { CameraSettingsPanel } from './CameraSettingsPanel';

export function FloatingControls() {
  const [styleOpen, setStyleOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [styleConfig, setStyleConfig] = useState({
    colorPalette: 'teal-orange',
    lighting: 'soft-window',
    cameraMoveset: 'dreamy-flow',
  });

  const [cameraConfig, setCameraConfig] = useState({
    camera: 'clean-digital',
    lens: 'vintage-haze',
    focalLength: 35,
    aperture: 1.4,
  });

  return (
    <>
      <motion.div
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.5 }}
      >
        <div
          className="rounded-2xl border border-white/10 overflow-hidden"
          style={{
            background: 'rgba(10, 10, 15, 0.9)',
            backdropFilter: 'blur(40px)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
          }}
        >
          {/* Main Controls */}
          <div className="px-6 py-5">
            <div className="flex items-center gap-4">
              <GenreSelector />
              <div className="h-8 w-px bg-white/10" />
              <AspectRatioSelector />
              <div className="h-8 w-px bg-white/10" />
              <DurationSelector />
              <div className="h-8 w-px bg-white/10" />

              {/* Style Settings Button */}
              <button
                onClick={() => setStyleOpen(true)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 text-sm text-white/70 hover:text-white group"
              >
                <Palette className="w-4 h-4 group-hover:text-pink-400 transition-colors" />
                <span>Style</span>
              </button>

              {/* Camera Settings Button */}
              <button
                onClick={() => setCameraOpen(true)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 text-sm text-white/70 hover:text-white group"
              >
                <Camera className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                <span>Camera</span>
              </button>
            </div>
          </div>

          {/* Current Settings Display */}
          <div className="px-6 pb-5 pt-2 border-t border-white/10">
            <div className="flex items-center gap-3 text-xs text-white/40">
              <span className="flex items-center gap-1">
                <Palette className="w-3 h-3" />
                {styleConfig.lighting.replace('-', ' ')}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Camera className="w-3 h-3" />
                {cameraConfig.camera.replace('-', ' ')} • {cameraConfig.focalLength}mm • f/{cameraConfig.aperture}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Advanced Panels */}
      <AdvancedStylePanel
        open={styleOpen}
        onClose={() => setStyleOpen(false)}
        config={styleConfig}
        onConfigChange={setStyleConfig}
      />

      <CameraSettingsPanel
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        config={cameraConfig}
        onConfigChange={setCameraConfig}
      />
    </>
  );
}
