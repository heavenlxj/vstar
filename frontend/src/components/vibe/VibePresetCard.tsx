import { motion } from 'motion/react';
import type { VibeOption } from '@/data/vibe';

interface VibePresetCardProps {
  option: VibeOption;
  selected: boolean;
  onSelect: () => void;
}

export function VibePresetCard({ option, selected, onSelect }: VibePresetCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative w-full shrink-0 rounded-xl overflow-hidden text-left border transition-all ${
        selected
          ? 'border-violet-400/90 ring-2 ring-violet-500/50 ring-offset-2 ring-offset-[#08080c]'
          : 'border-white/10 hover:border-white/25'
      }`}
      style={{
        minHeight: 88,
        background: option.gradient,
        boxShadow: selected ? '0 0 24px rgba(139, 92, 246, 0.25)' : undefined,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
      <div className="relative z-10 p-2.5 flex flex-col gap-0.5">
        <span className="text-lg leading-none drop-shadow-md">{option.emoji}</span>
        <span className="text-xs font-semibold text-white/95 leading-tight">{option.label}</span>
        <span className="text-[10px] text-white/55 line-clamp-2 leading-snug">{option.description}</span>
      </div>
    </motion.button>
  );
}
