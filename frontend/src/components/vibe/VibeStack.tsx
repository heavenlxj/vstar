import { VIBE_DIMENSIONS } from '@/data/vibe';
import type { VibeDimension } from '@/data/vibe';
import { useVibeStore } from '@/stores/vibeStore';
import { VibePresetCard } from './VibePresetCard';

export function VibeStack() {
  const selections = useVibeStore((s) => s.selections);
  const toggleSelection = useVibeStore((s) => s.toggleSelection);

  return (
    <div className="w-full max-w-[1400px] mx-auto">
      <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 px-1">
        {VIBE_DIMENSIONS.map((dim) => (
          <div
            key={dim.id}
            className="flex flex-col min-w-[112px] sm:min-w-[128px] flex-1 max-w-[200px] rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md"
            style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}
          >
            <div className="px-3 pt-3 pb-2 border-b border-white/5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-200/90">
                {dim.label}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5 leading-tight">{dim.hint}</div>
            </div>
            <div className="flex flex-col gap-2 p-2 max-h-[min(38vh,320px)] overflow-y-auto overscroll-contain">
              {dim.options.map((opt) => (
                <VibePresetCard
                  key={opt.id}
                  option={opt}
                  selected={selections[dim.id as VibeDimension] === opt.id}
                  onSelect={() => toggleSelection(dim.id, opt.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
