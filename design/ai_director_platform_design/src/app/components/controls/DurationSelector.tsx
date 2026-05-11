import { useState } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';

const durations = [
  { id: '5s', label: '5 sec', desc: 'Quick shot' },
  { id: '10s', label: '10 sec', desc: 'Short scene' },
  { id: '30s', label: '30 sec', desc: 'Standard' },
  { id: '60s', label: '1 min', desc: 'Extended' },
  { id: '120s', label: '2 min', desc: 'Long form' },
];

export function DurationSelector() {
  const [selected, setSelected] = useState(durations[2]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 min-w-[120px]">
          <Clock className="w-4 h-4 text-white/50" />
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
            {durations.map((duration) => (
              <button
                key={duration.id}
                onClick={() => setSelected(duration)}
                className={`
                  w-full px-3 py-2 rounded-lg text-left transition-all
                  ${selected.id === duration.id
                    ? 'bg-blue-500/20 border border-blue-500/40'
                    : 'hover:bg-white/5 border border-transparent'
                  }
                `}
              >
                <div className="text-sm text-white/90 font-medium">{duration.label}</div>
                <div className="text-xs text-white/40">{duration.desc}</div>
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
