import { useState } from 'react';
import { motion } from 'motion/react';
import { Film, ChevronDown } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';

const genres = [
  { id: 'action', label: 'Action', emoji: '⚡' },
  { id: 'drama', label: 'Drama', emoji: '🎭' },
  { id: 'comedy', label: 'Comedy', emoji: '😄' },
  { id: 'horror', label: 'Horror', emoji: '👻' },
  { id: 'noir', label: 'Noir', emoji: '🕵️' },
  { id: 'epic', label: 'Epic', emoji: '⚔️' },
  { id: 'anime', label: 'Anime', emoji: '🎌' },
  { id: 'commercial', label: 'Commercial', emoji: '✨' },
  { id: 'scifi', label: 'Sci-Fi', emoji: '🚀' },
];

export function GenreSelector() {
  const [selected, setSelected] = useState(genres[0]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-3 min-w-[140px]">
          <Film className="w-4 h-4 text-white/50" />
          <div className="flex items-center gap-2 flex-1">
            <span className="text-lg">{selected.emoji}</span>
            <span className="text-sm text-white/90">{selected.label}</span>
          </div>
          <ChevronDown className="w-4 h-4 text-white/40" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="w-64 rounded-xl border border-white/10 p-2 z-50"
          style={{
            background: 'rgba(15, 15, 20, 0.95)',
            backdropFilter: 'blur(40px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div className="grid grid-cols-2 gap-1">
            {genres.map((genre) => (
              <button
                key={genre.id}
                onClick={() => setSelected(genre)}
                className={`
                  px-3 py-2.5 rounded-lg text-left transition-all
                  ${selected.id === genre.id
                    ? 'bg-blue-500/20 border border-blue-500/40'
                    : 'hover:bg-white/5 border border-transparent'
                  }
                `}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{genre.emoji}</span>
                  <span className="text-sm text-white/90">{genre.label}</span>
                </div>
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
