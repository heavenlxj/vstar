import { useState } from 'react';
import { Lightbulb, Sun, Sunset, Moon, Zap, Flame } from 'lucide-react';

const lightingOptions = [
  { id: 'window-soft', label: 'Window Soft', icon: Sun, color: 'from-amber-400 to-orange-400' },
  { id: 'backlight', label: 'Backlight', icon: Sunset, color: 'from-orange-500 to-pink-500' },
  { id: 'sunset-glow', label: 'Sunset Glow', icon: Sunset, color: 'from-orange-600 to-purple-500' },
  { id: 'overhead', label: 'Overhead Drama', icon: Lightbulb, color: 'from-blue-400 to-blue-600' },
  { id: 'neon', label: 'Neon Street', icon: Zap, color: 'from-purple-500 to-pink-500' },
  { id: 'horror', label: 'Horror Flicker', icon: Flame, color: 'from-red-600 to-orange-600' },
  { id: 'moonlight', label: 'Moonlight', icon: Moon, color: 'from-blue-300 to-indigo-400' },
];

export function LightingSelector() {
  const [selected, setSelected] = useState(lightingOptions[0]);

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 text-white/50" />
        <span className="text-sm text-white/70">Lighting</span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {lightingOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => setSelected(option)}
              className={`
                relative px-3 py-3 rounded-lg text-center transition-all group
                ${selected.id === option.id
                  ? 'bg-white/10 border border-white/20'
                  : 'bg-white/5 border border-white/5 hover:border-white/10'
                }
              `}
            >
              <div className={`
                w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center
                bg-gradient-to-br ${option.color}
                ${selected.id === option.id ? 'opacity-100' : 'opacity-60 group-hover:opacity-80'}
              `}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-xs text-white/80">{option.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
