import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Scissors, Copy, Trash2, Download, Layers, Music, Type, Mic } from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';

interface TimelineClip {
  id: string;
  name: string;
  start: number;
  duration: number;
  track: number;
  type: 'video' | 'audio' | 'text';
}

export function TimelineEditor() {
  const [clips, setClips] = useState<TimelineClip[]>([
    { id: '1', name: 'Shot 1: Wide establishing', start: 0, duration: 5, track: 0, type: 'video' },
    { id: '2', name: 'Shot 2: Detective enters', start: 5, duration: 4, track: 0, type: 'video' },
    { id: '3', name: 'Shot 3: Close-up face', start: 9, duration: 6, track: 0, type: 'video' },
    { id: '4', name: 'Shot 4: Mystery figure', start: 15, duration: 5, track: 0, type: 'video' },
    { id: '5', name: 'Background Music', start: 0, duration: 20, track: 1, type: 'audio' },
  ]);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedClip, setSelectedClip] = useState<string | null>(null);
  const [zoom, setZoom] = useState([50]);

  const totalDuration = Math.max(...clips.map(c => c.start + c.duration));
  const pixelsPerSecond = zoom[0];

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="px-8 py-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">Timeline Editor</h2>
          <div className="text-sm text-white/50">
            {clips.filter(c => c.type === 'video').length} clips • {totalDuration.toFixed(1)}s
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 text-sm">
            <Music className="w-4 h-4" />
            Add Music
          </button>
          <button className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 text-sm">
            <Type className="w-4 h-4" />
            Add Text
          </button>
          <button className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all flex items-center gap-2 font-medium">
            <Download className="w-4 h-4" />
            Export Video
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Preview Panel */}
        <div className="flex-1 flex flex-col border-r border-white/5">
          {/* Video Preview */}
          <div className="flex-1 flex items-center justify-center bg-black p-8">
            <div className="aspect-video w-full max-w-4xl rounded-xl bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-white/10 overflow-hidden relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Play className="w-10 h-10 text-white/40" />
                  </div>
                  <p className="text-sm text-white/40">Video preview</p>
                </div>
              </div>

              {/* Time Indicator */}
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur-sm font-mono text-sm">
                {Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}.{String(Math.floor((currentTime % 1) * 100)).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="p-6 border-t border-white/5">
            <div className="max-w-4xl mx-auto">
              {/* Transport Controls */}
              <div className="flex items-center justify-center gap-4 mb-4">
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5" />
                  )}
                </button>
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-mono text-white/60 w-16">
                  {Math.floor(currentTime)}s
                </span>
                <Slider.Root
                  value={[currentTime]}
                  onValueChange={([value]) => setCurrentTime(value)}
                  min={0}
                  max={totalDuration}
                  step={0.1}
                  className="relative flex items-center flex-1 h-10"
                >
                  <Slider.Track className="relative h-1 w-full rounded-full bg-white/10">
                    <Slider.Range className="absolute h-full rounded-full bg-blue-500" />
                  </Slider.Track>
                  <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow-lg hover:bg-blue-100 focus:outline-none" />
                </Slider.Root>
                <span className="text-sm font-mono text-white/60 w-16 text-right">
                  {Math.floor(totalDuration)}s
                </span>
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Panel */}
        <div className="w-96 flex flex-col">
          {/* Zoom Control */}
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <span className="text-sm text-white/60">Zoom</span>
              <Slider.Root
                value={zoom}
                onValueChange={setZoom}
                min={20}
                max={100}
                step={10}
                className="relative flex items-center flex-1 h-5"
              >
                <Slider.Track className="relative h-1 w-full rounded-full bg-white/10">
                  <Slider.Range className="absolute h-full rounded-full bg-purple-500" />
                </Slider.Track>
                <Slider.Thumb className="block w-3 h-3 bg-white rounded-full shadow-lg hover:bg-purple-100 focus:outline-none" />
              </Slider.Root>
              <span className="text-sm font-mono text-white/60 w-12">{zoom[0]}%</span>
            </div>
          </div>

          {/* Timeline Tracks */}
          <div className="flex-1 overflow-auto p-4">
            <div className="space-y-3">
              {/* Video Track */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-white/70">Video Track</span>
                </div>
                <div
                  className="relative h-16 rounded-lg bg-white/5 border border-white/10"
                  style={{ width: `${totalDuration * pixelsPerSecond}px`, minWidth: '100%' }}
                >
                  {clips
                    .filter(c => c.track === 0)
                    .map((clip) => (
                      <motion.div
                        key={clip.id}
                        className={`
                          absolute h-full rounded-lg cursor-move flex items-center px-3
                          ${selectedClip === clip.id
                            ? 'bg-blue-500/40 border-2 border-blue-400'
                            : 'bg-blue-500/20 border border-blue-500/30 hover:border-blue-400/50'
                          }
                        `}
                        style={{
                          left: `${clip.start * pixelsPerSecond}px`,
                          width: `${clip.duration * pixelsPerSecond}px`,
                        }}
                        onClick={() => setSelectedClip(clip.id)}
                        whileHover={{ scale: 1.02 }}
                        drag="x"
                        dragElastic={0}
                        dragMomentum={false}
                      >
                        <span className="text-xs font-medium text-white truncate">
                          {clip.name}
                        </span>
                      </motion.div>
                    ))}

                  {/* Playhead */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                    style={{ left: `${currentTime * pixelsPerSecond}px` }}
                  >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full w-3 h-3 bg-red-500 rounded-sm" />
                  </div>
                </div>
              </div>

              {/* Audio Track */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Music className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-white/70">Audio Track</span>
                </div>
                <div
                  className="relative h-12 rounded-lg bg-white/5 border border-white/10"
                  style={{ width: `${totalDuration * pixelsPerSecond}px`, minWidth: '100%' }}
                >
                  {clips
                    .filter(c => c.track === 1)
                    .map((clip) => (
                      <motion.div
                        key={clip.id}
                        className={`
                          absolute h-full rounded-lg cursor-move flex items-center px-3
                          ${selectedClip === clip.id
                            ? 'bg-green-500/40 border-2 border-green-400'
                            : 'bg-green-500/20 border border-green-500/30 hover:border-green-400/50'
                          }
                        `}
                        style={{
                          left: `${clip.start * pixelsPerSecond}px`,
                          width: `${clip.duration * pixelsPerSecond}px`,
                        }}
                        onClick={() => setSelectedClip(clip.id)}
                        whileHover={{ scale: 1.02 }}
                      >
                        <span className="text-xs font-medium text-white truncate">
                          {clip.name}
                        </span>
                      </motion.div>
                    ))}
                </div>
              </div>

              {/* Text Track */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Type className="w-4 h-4 text-amber-400" />
                  <span className="text-sm text-white/70">Text Track</span>
                </div>
                <div
                  className="relative h-12 rounded-lg bg-white/5 border border-dashed border-white/10"
                  style={{ width: `${totalDuration * pixelsPerSecond}px`, minWidth: '100%' }}
                />
              </div>

              {/* Voiceover Track */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Mic className="w-4 h-4 text-pink-400" />
                  <span className="text-sm text-white/70">Voiceover</span>
                </div>
                <div
                  className="relative h-12 rounded-lg bg-white/5 border border-dashed border-white/10"
                  style={{ width: `${totalDuration * pixelsPerSecond}px`, minWidth: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* Clip Tools */}
          {selectedClip && (
            <div className="p-4 border-t border-white/5">
              <div className="text-xs text-white/50 mb-2">Selected Clip</div>
              <div className="text-sm text-white/90 mb-3 font-medium">
                {clips.find(c => c.id === selectedClip)?.name}
              </div>
              <div className="flex gap-2">
                <button className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm">
                  <Scissors className="w-4 h-4" />
                  Split
                </button>
                <button className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm">
                  <Copy className="w-4 h-4" />
                  Duplicate
                </button>
                <button
                  onClick={() => {
                    setClips(clips.filter(c => c.id !== selectedClip));
                    setSelectedClip(null);
                  }}
                  className="flex-1 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-all flex items-center justify-center gap-2 text-sm text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
