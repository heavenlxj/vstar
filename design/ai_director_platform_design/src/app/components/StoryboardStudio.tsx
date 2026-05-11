import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Plus, Copy, Trash2, Wand2, Download, ChevronRight } from 'lucide-react';
import { ShotCard } from './storyboard/ShotCard';

interface Shot {
  id: string;
  number: number;
  description: string;
  genre: string;
  lighting: string;
  lens: string;
  motion: string;
  thumbnail?: string;
}

interface StoryboardStudioProps {
  onExportToTimeline?: () => void;
}

export function StoryboardStudio({ onExportToTimeline }: StoryboardStudioProps) {
  const [shots, setShots] = useState<Shot[]>([
    {
      id: '1',
      number: 1,
      description: 'Wide establishing shot of neon-lit Tokyo streets at night, rain reflecting colorful lights',
      genre: 'Noir',
      lighting: 'Neon Street',
      lens: 'Wide Cine',
      motion: 'Dolly In',
    },
    {
      id: '2',
      number: 2,
      description: 'Detective enters dark alley, silhouette against bright street behind',
      genre: 'Noir',
      lighting: 'Backlight',
      lens: 'Anamorphic',
      motion: 'Static',
    },
    {
      id: '3',
      number: 3,
      description: 'Close-up of detective\'s face, cigarette smoke rising, teal-orange grade',
      genre: 'Noir',
      lighting: 'Window Soft',
      lens: 'Portrait Prime',
      motion: 'Slow Push',
    },
    {
      id: '4',
      number: 4,
      description: 'Mysterious figure emerges from shadows, dramatic reveal',
      genre: 'Horror',
      lighting: 'Horror Flicker',
      lens: 'Vintage Haze',
      motion: 'Orbit',
    },
  ]);

  const [selectedShot, setSelectedShot] = useState<string | null>(shots[0].id);

  const handleDuplicate = (id: string) => {
    const shot = shots.find(s => s.id === id);
    if (!shot) return;

    const newShot = {
      ...shot,
      id: Date.now().toString(),
      number: shots.length + 1,
    };
    setShots([...shots, newShot]);
  };

  const handleDelete = (id: string) => {
    setShots(shots.filter(s => s.id !== id));
  };

  const handleAddShot = () => {
    const newShot: Shot = {
      id: Date.now().toString(),
      number: shots.length + 1,
      description: 'New shot description',
      genre: 'Action',
      lighting: 'Overhead',
      lens: 'Wide Cine',
      motion: 'Static',
    };
    setShots([...shots, newShot]);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-1">Storyboard Studio</h2>
          <p className="text-sm text-white/50">
            {shots.length} shots • Edit individual controls or export to timeline
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" />
            Export Storyboard
          </button>
          <button
            onClick={onExportToTimeline}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all flex items-center gap-2 font-medium"
          >
            <span>Open in Timeline Editor</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Shot List */}
        <div className="w-80 border-r border-white/5 overflow-y-auto p-4">
          <div className="space-y-2">
            {shots.map((shot) => (
              <motion.button
                key={shot.id}
                onClick={() => setSelectedShot(shot.id)}
                className={`
                  w-full p-4 rounded-xl text-left transition-all
                  ${selectedShot === shot.id
                    ? 'bg-blue-500/20 border-2 border-blue-500/50'
                    : 'bg-white/5 border-2 border-transparent hover:border-white/10'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-semibold">
                      {shot.number}
                    </div>
                    <div className="text-xs text-white/40">Shot</div>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10" />
                </div>
                <p className="text-sm text-white/80 line-clamp-2">{shot.description}</p>
                <div className="flex gap-1 mt-2">
                  <span className="text-xs px-2 py-1 rounded bg-white/10 text-white/60">{shot.lens}</span>
                  <span className="text-xs px-2 py-1 rounded bg-white/10 text-white/60">{shot.motion}</span>
                </div>
              </motion.button>
            ))}

            <button
              onClick={handleAddShot}
              className="w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 border-2 border-dashed border-white/20 hover:border-white/30 transition-all flex items-center justify-center gap-2 text-sm text-white/60 hover:text-white/90"
            >
              <Plus className="w-4 h-4" />
              Add Shot
            </button>
          </div>
        </div>

        {/* Preview & Controls */}
        <div className="flex-1 overflow-y-auto">
          {selectedShot && (
            <ShotCard
              shot={shots.find(s => s.id === selectedShot)!}
              onDuplicate={() => handleDuplicate(selectedShot)}
              onDelete={() => handleDelete(selectedShot)}
              onUpdate={(updated) => {
                setShots(shots.map(s => s.id === selectedShot ? { ...s, ...updated } : s));
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
