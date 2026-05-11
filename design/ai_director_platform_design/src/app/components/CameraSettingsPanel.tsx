import { motion } from 'motion/react';
import { Camera, Aperture, Focus, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Slider from '@radix-ui/react-slider';

interface CameraConfig {
  camera: string;
  lens: string;
  focalLength: number;
  aperture: number;
}

interface CameraSettingsPanelProps {
  open: boolean;
  onClose: () => void;
  config: CameraConfig;
  onConfigChange: (config: CameraConfig) => void;
}

const cameraTypes = [
  { id: 'clean-digital', name: 'Clean Digital', desc: 'Sharp modern look' },
  { id: 'film-grain', name: 'Film Grain', desc: 'Organic texture' },
  { id: 'raw-16mm', name: 'Raw 16mm', desc: 'Gritty documentary' },
  { id: 'cinema-pro', name: 'Cinema Pro', desc: 'Theatrical quality' },
];

const lensTypes = [
  { id: 'vintage-haze', name: 'Vintage Haze', desc: 'Soft dreamy glow' },
  { id: 'anamorphic', name: 'Anamorphic', desc: 'Cinematic flares' },
  { id: 'portrait-prime', name: 'Portrait Prime', desc: 'Creamy bokeh' },
  { id: 'wide-cine', name: 'Wide Cine', desc: 'Expansive view' },
];

const aperturePresets = [
  { value: 1.4, label: 'f/1.4', desc: 'Cinematic Blur' },
  { value: 2.8, label: 'f/2.8', desc: 'Soft Focus' },
  { value: 4, label: 'f/4', desc: 'Balanced' },
  { value: 8, label: 'f/8', desc: 'Sharp Detail' },
  { value: 11, label: 'f/11', desc: 'Deep Focus' },
];

export function CameraSettingsPanel({ open, onClose, config, onConfigChange }: CameraSettingsPanelProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-4xl max-h-[85vh] z-50 focus:outline-none"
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
                <h2 className="text-2xl font-semibold mb-1">Camera Settings</h2>
                <p className="text-sm text-white/50">Fine-tune camera and lens parameters</p>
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
                {/* Camera Type */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <Camera className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">CAMERA</h3>
                      <p className="text-sm text-white/40">Select camera body style</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {cameraTypes.map((camera) => (
                      <motion.button
                        key={camera.id}
                        onClick={() => onConfigChange({ ...config, camera: camera.id })}
                        className={`
                          relative p-8 rounded-xl overflow-hidden transition-all text-center
                          ${config.camera === camera.id
                            ? 'bg-white/15 border-2 border-blue-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                          }
                        `}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 mx-auto mb-4 flex items-center justify-center">
                          <Camera className="w-8 h-8 text-blue-400" />
                        </div>
                        <div className="font-medium text-white text-lg mb-1">{camera.name}</div>
                        <div className="text-sm text-white/50">{camera.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Lens Type */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                      <Focus className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">LENS</h3>
                      <p className="text-sm text-white/40">Choose lens character</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {lensTypes.map((lens) => (
                      <motion.button
                        key={lens.id}
                        onClick={() => onConfigChange({ ...config, lens: lens.id })}
                        className={`
                          relative p-8 rounded-xl overflow-hidden transition-all text-center
                          ${config.lens === lens.id
                            ? 'bg-white/15 border-2 border-purple-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                          }
                        `}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 mx-auto mb-4 flex items-center justify-center">
                          <Focus className="w-8 h-8 text-purple-400" />
                        </div>
                        <div className="font-medium text-white text-lg mb-1">{lens.name}</div>
                        <div className="text-sm text-white/50">{lens.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Focal Length */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">mm</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">FOCAL LENGTH</h3>
                      <p className="text-sm text-white/40">Adjust field of view</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-white">{config.focalLength}</div>
                      <div className="text-sm text-white/40">mm</div>
                    </div>
                  </div>

                  <Slider.Root
                    value={[config.focalLength]}
                    onValueChange={([value]) => onConfigChange({ ...config, focalLength: value })}
                    min={8}
                    max={135}
                    step={1}
                    className="relative flex items-center w-full h-12"
                  >
                    <Slider.Track className="relative h-2 w-full rounded-full bg-white/10">
                      <Slider.Range className="absolute h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" />
                    </Slider.Track>
                    <Slider.Thumb className="block w-6 h-6 bg-white rounded-full shadow-lg hover:bg-cyan-100 focus:outline-none ring-4 ring-cyan-500/30" />
                  </Slider.Root>

                  <div className="flex justify-between text-xs text-white/40 mt-2">
                    <span>8mm Wide</span>
                    <span>24mm</span>
                    <span>50mm</span>
                    <span>85mm</span>
                    <span>135mm Tele</span>
                  </div>
                </div>

                {/* Aperture */}
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                      <Aperture className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">APERTURE</h3>
                      <p className="text-sm text-white/40">Control depth of field</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-white">f/{config.aperture}</div>
                      <div className="text-sm text-white/40">
                        {aperturePresets.find(p => p.value === config.aperture)?.desc || 'Custom'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-3">
                    {aperturePresets.map((preset) => (
                      <motion.button
                        key={preset.value}
                        onClick={() => onConfigChange({ ...config, aperture: preset.value })}
                        className={`
                          p-4 rounded-xl text-center transition-all
                          ${config.aperture === preset.value
                            ? 'bg-orange-500/30 border-2 border-orange-500'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                          }
                        `}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="text-lg font-bold text-white mb-1">{preset.label}</div>
                        <div className="text-xs text-white/50">{preset.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-white/10 flex items-center justify-between">
              <div className="text-sm text-white/50">
                Camera settings affect the final look and feel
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
