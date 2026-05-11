import { useState } from 'react';
import { Film, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { GENRES } from '@/data/cinematic';
import { useCinematicStore } from '@/stores/cinematicStore';

export function GenreSelector() {
  const [open, setOpen] = useState(false);
  const { genre, setGenre } = useCinematicStore();
  const selected = GENRES.find((g) => g.id === genre) || GENRES[0];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm">
          <Film className="w-4 h-4 text-blue-400" />
          <span className="text-white/80">{selected.emoji} {selected.label}</span>
          <ChevronDown className="w-3 h-3 text-white/40" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-50 w-56 rounded-xl border border-white/10 p-2 shadow-xl max-h-80 overflow-y-auto"
          style={{ background: 'rgba(10, 10, 15, 0.95)', backdropFilter: 'blur(20px)' }}
          sideOffset={8}
        >
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => { setGenre(g.id); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                genre === g.id ? 'bg-blue-500/20 text-blue-300' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{g.emoji}</span>
              <span>{g.label}</span>
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
