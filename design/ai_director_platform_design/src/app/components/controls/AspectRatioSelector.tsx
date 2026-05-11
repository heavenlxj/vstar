import { useState } from 'react';
import { RectangleHorizontal, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';

const ratios = [
  { id: '16:9', label: '16:9', desc: 'Widescreen' },
  { id: '9:16', label: '9:16', desc: 'Vertical' },
  { id: '1:1', label: '1:1', desc: 'Square' },
  { id: '21:9', label: '21:9', desc: 'Cinematic' },
  { id: '4:5', label: '4:5', desc: 'Instagram' },
];

export function AspectRatioSelector() {
  const [selected, setSelected] = useState(ratios[0]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 min-w-[120px]">
          <RectangleHorizontal className="w-4 h-4 text-white/50" />
          <span className="text-sm text-white/90">{selected.label}</span>
          <ChevronDown className="w-4 h-4 text-white/40 ml-auto" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="w-48 rounded-xl border border-white/10 p-2 z-50"
          style={{
            background: 'rgba(15, 15, 20, 0.95)',
            backdropFilter: 'blur(40px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div className="space-y-1">
            {ratios.map((ratio) => (
              <button
                key={ratio.id}
                onClick={() => setSelected(ratio)}
                className={`
                  w-full px-3 py-2 rounded-lg text-left transition-all flex items-center justify-between
                  ${selected.id === ratio.id
                    ? 'bg-blue-500/20 border border-blue-500/40'
                    : 'hover:bg-white/5 border border-transparent'
                  }
                `}
              >
                <div>
                  <div className="text-sm text-white/90 font-medium">{ratio.label}</div>
                  <div className="text-xs text-white/40">{ratio.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
