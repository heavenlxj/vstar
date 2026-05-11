import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Copy, Trash2, Wand2, RefreshCw } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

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

interface ShotCardProps {
  shot: Shot;
  onDuplicate: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<Shot>) => void;
}

export function ShotCard({ shot, onDuplicate, onDelete, onUpdate }: ShotCardProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Preview */}
      <div className="mb-8">
        <div className="aspect-video rounded-2xl bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-white/10 overflow-hidden mb-4 relative group">
          {/* Placeholder Preview */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Play className="w-8 h-8 text-white/40" />
              </div>
              <p className="text-sm text-white/40">Preview will appear here</p>
            </div>
          </div>

          {/* Hover Actions */}
          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="p-2 rounded-lg bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-all"
            >
              {isGenerating ? (
                <RefreshCw className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Wand2 className="w-5 h-5 text-white" />
              )}
            </button>
            <button
              onClick={onDuplicate}
              className="p-2 rounded-lg bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-all"
            >
              <Copy className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-lg bg-black/50 backdrop-blur-sm hover:bg-red-900/70 transition-all"
            >
              <Trash2 className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Shot Number Badge */}
          <div className="absolute top-4 left-4">
            <div className="px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm border border-white/20">
              <span className="text-sm font-semibold text-white">Shot {shot.number}</span>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <motion.button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 font-semibold"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              Generate Shot
            </>
          )}
        </motion.button>
      </div>

      {/* Controls */}
      <div className="space-y-6">
        {/* Description */}
        <div>
          <label className="block text-sm text-white/70 mb-2">Description</label>
          <Textarea
            value={shot.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            className="min-h-[100px] bg-white/5 border-white/10"
            placeholder="Describe this shot in detail..."
          />
        </div>

        {/* Cinematic Controls Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/70 mb-2">Genre</label>
            <Select value={shot.genre} onValueChange={(value) => onUpdate({ genre: value })}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Action">⚡ Action</SelectItem>
                <SelectItem value="Drama">🎭 Drama</SelectItem>
                <SelectItem value="Comedy">😄 Comedy</SelectItem>
                <SelectItem value="Horror">👻 Horror</SelectItem>
                <SelectItem value="Noir">🕵️ Noir</SelectItem>
                <SelectItem value="Epic">⚔️ Epic</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-2">Lighting</label>
            <Select value={shot.lighting} onValueChange={(value) => onUpdate({ lighting: value })}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Window Soft">Window Soft</SelectItem>
                <SelectItem value="Backlight">Backlight</SelectItem>
                <SelectItem value="Sunset Glow">Sunset Glow</SelectItem>
                <SelectItem value="Overhead">Overhead Drama</SelectItem>
                <SelectItem value="Neon Street">Neon Street</SelectItem>
                <SelectItem value="Horror Flicker">Horror Flicker</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-2">Lens</label>
            <Select value={shot.lens} onValueChange={(value) => onUpdate({ lens: value })}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Anamorphic">Anamorphic</SelectItem>
                <SelectItem value="Vintage Haze">Vintage Haze</SelectItem>
                <SelectItem value="Macro">Macro</SelectItem>
                <SelectItem value="Portrait Prime">Portrait Prime</SelectItem>
                <SelectItem value="Wide Cine">Wide Cine</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-2">Camera Motion</label>
            <Select value={shot.motion} onValueChange={(value) => onUpdate({ motion: value })}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Static">Static</SelectItem>
                <SelectItem value="Dolly In">Dolly In</SelectItem>
                <SelectItem value="Dolly Out">Dolly Out</SelectItem>
                <SelectItem value="Pan Left">Pan Left</SelectItem>
                <SelectItem value="Pan Right">Pan Right</SelectItem>
                <SelectItem value="Orbit">Orbit</SelectItem>
                <SelectItem value="Slow Push">Slow Push</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Variations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-white/70">Variations</label>
            <button className="text-sm text-blue-400 hover:text-blue-300">
              Generate 4 variations
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <button
                key={i}
                className="aspect-video rounded-lg bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
