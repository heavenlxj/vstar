import { useState } from 'react';
import { Camera, Video } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';

const cameraStyles = [
  { id: 'classic', label: 'Classic Static', desc: 'Traditional composition' },
  { id: 'dreamy', label: 'Dreamy Flow', desc: 'Smooth floating camera' },
  { id: 'chaos', label: 'Raw Chaos', desc: 'Handheld energy' },
  { id: 'one-take', label: 'One Take', desc: 'Continuous oner' },
  { id: 'epic', label: 'Epic Scale', desc: 'Grand establishing' },
  { id: 'intimate', label: 'Intimate Observer', desc: 'Close documentary' },
];

const lensTypes = [
  { id: 'anamorphic', label: 'Anamorphic', desc: 'Cinematic flares' },
  { id: 'vintage', label: 'Vintage Haze', desc: 'Soft dreamy' },
  { id: 'macro', label: 'Macro', desc: 'Ultra close-up' },
  { id: 'warm', label: 'Warm Halation', desc: 'Film glow' },
  { id: 'portrait', label: 'Portrait Prime', desc: 'Sharp bokeh' },
  { id: 'wide', label: 'Wide Cine', desc: 'Expansive view' },
];

export function CameraSelector() {
  const [selectedStyle, setSelectedStyle] = useState(cameraStyles[0]);
  const [selectedLens, setSelectedLens] = useState(lensTypes[0]);
  const [focalLength, setFocalLength] = useState([35]);
  const [aperture, setAperture] = useState([2.8]);

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Camera className="w-4 h-4 text-white/50" />
        <span className="text-sm text-white/70">Camera & Lens</span>
      </div>

      <Tabs.Root defaultValue="style" className="w-full">
        <Tabs.List className="flex gap-1 mb-4 p-1 rounded-lg bg-white/5">
          <Tabs.Trigger
            value="style"
            className="flex-1 px-3 py-2 rounded text-xs text-white/60 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all"
          >
            Camera Style
          </Tabs.Trigger>
          <Tabs.Trigger
            value="lens"
            className="flex-1 px-3 py-2 rounded text-xs text-white/60 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all"
          >
            Lens
          </Tabs.Trigger>
          <Tabs.Trigger
            value="settings"
            className="flex-1 px-3 py-2 rounded text-xs text-white/60 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all"
          >
            Settings
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="style" className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {cameraStyles.map((style) => (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style)}
                className={`
                  p-3 rounded-lg text-left transition-all
                  ${selectedStyle.id === style.id
                    ? 'bg-blue-500/20 border border-blue-500/40'
                    : 'bg-white/5 border border-white/5 hover:border-white/10'
                  }
                `}
              >
                <div className="text-xs font-medium text-white/90 mb-1">{style.label}</div>
                <div className="text-xs text-white/40">{style.desc}</div>
              </button>
            ))}
          </div>
        </Tabs.Content>

        <Tabs.Content value="lens" className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {lensTypes.map((lens) => (
              <button
                key={lens.id}
                onClick={() => setSelectedLens(lens)}
                className={`
                  p-3 rounded-lg text-left transition-all
                  ${selectedLens.id === lens.id
                    ? 'bg-blue-500/20 border border-blue-500/40'
                    : 'bg-white/5 border border-white/5 hover:border-white/10'
                  }
                `}
              >
                <div className="text-xs font-medium text-white/90 mb-1">{lens.label}</div>
                <div className="text-xs text-white/40">{lens.desc}</div>
              </button>
            ))}
          </div>
        </Tabs.Content>

        <Tabs.Content value="settings" className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-white/60">Focal Length</span>
              <span className="text-xs text-white/90 font-mono">{focalLength[0]}mm</span>
            </div>
            <Slider.Root
              value={focalLength}
              onValueChange={setFocalLength}
              min={8}
              max={135}
              step={1}
              className="relative flex items-center w-full h-5"
            >
              <Slider.Track className="relative h-1 w-full rounded-full bg-white/10">
                <Slider.Range className="absolute h-full rounded-full bg-blue-500" />
              </Slider.Track>
              <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow-lg hover:bg-blue-100 focus:outline-none" />
            </Slider.Root>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-white/60">Aperture</span>
              <span className="text-xs text-white/90 font-mono">f/{aperture[0]}</span>
            </div>
            <Slider.Root
              value={aperture}
              onValueChange={setAperture}
              min={1.4}
              max={11}
              step={0.1}
              className="relative flex items-center w-full h-5"
            >
              <Slider.Track className="relative h-1 w-full rounded-full bg-white/10">
                <Slider.Range className="absolute h-full rounded-full bg-purple-500" />
              </Slider.Track>
              <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow-lg hover:bg-purple-100 focus:outline-none" />
            </Slider.Root>
            <div className="flex justify-between text-xs text-white/30 mt-1">
              <span>Cinematic blur</span>
              <span>Deep focus</span>
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
