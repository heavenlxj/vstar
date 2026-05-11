import { useState } from 'react';
import { motion } from 'motion/react';
import { Palette } from 'lucide-react';

const palettes = [
  {
    id: 'teal-orange',
    label: 'Teal Orange',
    colors: ['#1a4d5e', '#2b6b7f', '#ff8c42', '#ff6b35'],
    description: 'Blockbuster cinematic'
  },
  {
    id: 'cold-steel',
    label: 'Cold Steel',
    colors: ['#1a2332', '#3d5a80', '#98c1d9', '#e0fbfc'],
    description: 'Dramatic thriller'
  },
  {
    id: 'hyper-neon',
    label: 'Hyper Neon',
    colors: ['#ff006e', '#8338ec', '#3a86ff', '#fb5607'],
    description: 'Cyberpunk vibes'
  },
  {
    id: 'warm-film',
    label: 'Warm Film',
    colors: ['#8b4513', '#d4a574', '#f4e4c1', '#fff8e7'],
    description: 'Nostalgic feel'
  },
  {
    id: 'bw',
    label: 'Classic B&W',
    colors: ['#000000', '#333333', '#999999', '#ffffff'],
    description: 'Timeless noir'
  },
  {
    id: 'bleach',
    label: 'Bleach Bypass',
    colors: ['#2d3142', '#bfc0c0', '#ffffff', '#e8e9f3'],
    description: 'War film look'
  },
];

export function ColorPaletteSelector() {
  const [selected, setSelected] = useState(palettes[0]);

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Palette className="w-4 h-4 text-white/50" />
        <span className="text-sm text-white/70">Color Palette</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {palettes.map((palette) => (
          <button
            key={palette.id}
            onClick={() => setSelected(palette)}
            className={`
              relative p-3 rounded-lg text-left transition-all
              ${selected.id === palette.id
                ? 'bg-white/10 border border-white/20 shadow-lg'
                : 'bg-white/5 border border-white/5 hover:border-white/10'
              }
            `}
          >
            <div className="flex gap-1 mb-2">
              {palette.colors.map((color, i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="text-xs font-medium text-white/90">{palette.label}</div>
            <div className="text-xs text-white/40 mt-0.5">{palette.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
