import { motion } from 'motion/react';
import { Palette, Lightbulb, Video, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { COLOR_PALETTES, LIGHTING_OPTIONS, CAMERA_MOVESETS } from '@/data/cinematic';
import { useCinematicStore } from '@/stores/cinematicStore';

interface AdvancedStylePanelProps {
  open: boolean;
  onClose: () => void;
}

export function AdvancedStylePanel({ open, onClose }: AdvancedStylePanelProps) {
  const { style, setStyle } = useCinematicStore();

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-5xl max-h-[85vh] z-50 focus:outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-white/10 overflow-hidden"
            style={{
              background: 'rgba(10, 10, 15, 0.95)',
              backdropFilter: 'blur(40px)',
              boxShadow: '0 25px 80px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)',
            }}
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Style Settings</h2>
                <p className="text-sm text-white/50">Customize the visual style and mood</p>
              </div>
              <Dialog.Close asChild>
                <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5 text-white/70" />
                </button>
              </Dialog.Close>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto max-h-[calc(85vh-140px)]">
              <div className="space-y-10">
                {/* Color Palette */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">COLOR PALETTE</h3>
                      <p className="text-sm text-white/40">Choose the color grading style</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {COLOR_PALETTES.map((palette) => (
                      <motion.button
                        key={palette.id}
                        onClick={() => setStyle({ ...style, colorPalette: palette.id })}
                        className={`relative rounded-xl overflow-hidden transition-all ${
                          style.colorPalette === palette.id
                            ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-black'
                            : 'hover:scale-105'
                        }`}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="aspect-video" style={{ background: palette.preview }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <div className="font-medium text-white">{palette.name}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Lighting */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                      <Lightbulb className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">LIGHTING</h3>
                      <p className="text-sm text-white/40">Set the lighting mood</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {LIGHTING_OPTIONS.map((lighting) => (
                      <motion.button
                        key={lighting.id}
                        onClick={() => setStyle({ ...style, lighting: lighting.id })}
                        className={`relative p-6 rounded-xl overflow-hidden transition-all ${
                          style.lighting === lighting.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="aspect-video rounded-lg bg-gradient-to-br from-white/10 to-white/5 mb-3 flex items-center justify-center">
                          <Lightbulb className="w-8 h-8 text-white/30" />
                        </div>
                        <div className="font-medium text-white mb-1">{lighting.name}</div>
                        <div className="text-sm text-white/50">{lighting.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Camera Moveset */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                      <Video className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">CAMERA MOVESET STYLE</h3>
                      <p className="text-sm text-white/40">Define camera movement behavior</p>
                    </div>
                  </div>

                  {/* Basic */}
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Basic</p>
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {CAMERA_MOVESETS.filter((m) => m.category === 'basic').map((movement) => (
                      <motion.button
                        key={movement.id}
                        onClick={() => setStyle({ ...style, cameraMoveset: movement.id })}
                        className={`relative p-4 rounded-xl overflow-hidden transition-all text-center ${
                          style.cameraMoveset === movement.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="font-medium text-white text-sm mb-1">{movement.name}</div>
                        <div className="text-xs text-white/50">{movement.desc}</div>
                      </motion.button>
                    ))}
                  </div>

                  {/* Advanced */}
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Advanced</p>
                  <div className="grid grid-cols-4 gap-3">
                    {CAMERA_MOVESETS.filter((m) => m.category === 'advanced').map((movement) => (
                      <motion.button
                        key={movement.id}
                        onClick={() => setStyle({ ...style, cameraMoveset: movement.id })}
                        className={`relative p-4 rounded-xl overflow-hidden transition-all text-center ${
                          style.cameraMoveset === movement.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="font-medium text-white text-sm mb-1">{movement.name}</div>
                        <div className="text-xs text-white/50">{movement.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-white/10 flex items-center justify-between">
              <div className="text-sm text-white/50">
                Style preset will be applied to all generated shots
              </div>
              <Dialog.Close asChild>
                <button className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all font-medium">
                  Apply Settings
                </button>
              </Dialog.Close>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
