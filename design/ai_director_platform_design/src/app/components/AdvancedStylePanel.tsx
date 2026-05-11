import { motion } from 'motion/react';
import { Palette, Lightbulb, Video, Camera, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';

interface StyleConfig {
  colorPalette: string;
  lighting: string;
  cameraMoveset: string;
}

interface AdvancedStylePanelProps {
  open: boolean;
  onClose: () => void;
  config: StyleConfig;
  onConfigChange: (config: StyleConfig) => void;
}

const colorPalettes = [
  { id: 'teal-orange', name: 'Cinematic Teal', preview: 'linear-gradient(135deg, #1a4d5e 0%, #ff8c42 100%)' },
  { id: 'cold-steel', name: 'Cold Steel', preview: 'linear-gradient(135deg, #1a2332 0%, #98c1d9 100%)' },
  { id: 'hyper-neon', name: 'Hyper Neon', preview: 'linear-gradient(135deg, #ff006e 0%, #3a86ff 100%)' },
  { id: 'warm-film', name: 'Warm Film', preview: 'linear-gradient(135deg, #8b4513 0%, #fff8e7 100%)' },
  { id: 'noir-bw', name: 'Noir B&W', preview: 'linear-gradient(135deg, #000000 0%, #ffffff 100%)' },
  { id: 'pastel', name: 'Pastel Dream', preview: 'linear-gradient(135deg, #ffc6ff 0%, #caffbf 100%)' },
];

const lightingOptions = [
  { id: 'soft-window', name: 'Soft Window', desc: 'Natural diffused light' },
  { id: 'backlight', name: 'Backlight', desc: 'Dramatic silhouette' },
  { id: 'sunset-glow', name: 'Sunset Glow', desc: 'Warm golden hour' },
  { id: 'overhead', name: 'Overhead', desc: 'Top-down drama' },
  { id: 'neon-street', name: 'Neon Street', desc: 'Urban cyberpunk' },
  { id: 'moonlight', name: 'Moonlight', desc: 'Cool blue night' },
];

const cameraMovements = [
  { id: 'static', name: 'Static', desc: 'No camera movement' },
  { id: 'dreamy-flow', name: 'Dreamy Flow', desc: 'Smooth floating motion' },
  { id: 'handheld', name: 'Handheld', desc: 'Raw documentary feel' },
  { id: 'one-take', name: 'One Take', desc: 'Continuous oner shot' },
  { id: 'epic-scale', name: 'Epic Scale', desc: 'Grand establishing' },
  { id: 'intimate', name: 'Intimate', desc: 'Close personal space' },
];

export function AdvancedStylePanel({ open, onClose, config, onConfigChange }: AdvancedStylePanelProps) {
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
                    {colorPalettes.map((palette) => (
                      <motion.button
                        key={palette.id}
                        onClick={() => onConfigChange({ ...config, colorPalette: palette.id })}
                        className={`
                          relative rounded-xl overflow-hidden transition-all
                          ${config.colorPalette === palette.id
                            ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-black'
                            : 'hover:scale-105'
                          }
                        `}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div
                          className="aspect-video"
                          style={{ background: palette.preview }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <div className="font-medium text-white">{palette.name}</div>
                        </div>
                        {config.colorPalette === palette.id && (
                          <motion.div
                            layoutId="selectedPalette"
                            className="absolute inset-0 border-2 border-blue-500 rounded-xl"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                          />
                        )}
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
                    {lightingOptions.map((lighting) => (
                      <motion.button
                        key={lighting.id}
                        onClick={() => onConfigChange({ ...config, lighting: lighting.id })}
                        className={`
                          relative p-6 rounded-xl overflow-hidden transition-all
                          ${config.lighting === lighting.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                          }
                        `}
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

                  <div className="grid grid-cols-3 gap-4">
                    {cameraMovements.map((movement) => (
                      <motion.button
                        key={movement.id}
                        onClick={() => onConfigChange({ ...config, cameraMoveset: movement.id })}
                        className={`
                          relative p-6 rounded-xl overflow-hidden transition-all
                          ${config.cameraMoveset === movement.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                          }
                        `}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="aspect-video rounded-lg bg-gradient-to-br from-white/10 to-white/5 mb-3 flex items-center justify-center">
                          <Video className="w-8 h-8 text-white/30" />
                        </div>
                        <div className="font-medium text-white mb-1">{movement.name}</div>
                        <div className="text-sm text-white/50">{movement.desc}</div>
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
