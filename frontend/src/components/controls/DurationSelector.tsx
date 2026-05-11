import { useState } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { DURATIONS } from '@/data/cinematic';
import { useCinematicStore } from '@/stores/cinematicStore';

export function DurationSelector() {
  const [open, setOpen] = useState(false);
  const { duration, setDuration } = useCinematicStore();
  const selected = DURATIONS.find((d) => d.id === duration) || DURATIONS[0];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm">
          <Clock className="w-4 h-4 text-green-400" />
          <span className="text-white/80">{selected.label}</span>
          <ChevronDown className="w-3 h-3 text-white/40" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-50 w-48 rounded-xl border border-white/10 p-2 shadow-xl"
          style={{ background: 'rgba(10, 10, 15, 0.95)', backdropFilter: 'blur(20px)' }}
          sideOffset={8}
        >
          {DURATIONS.map((d) => (
            <button
              key={d.id}
              onClick={() => { setDuration(d.id); setOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                duration === d.id ? 'bg-green-500/20 text-green-300' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{d.label}</span>
              <span className="text-xs text-white/40">{d.desc}</span>
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
